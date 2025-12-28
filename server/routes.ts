import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import { api, errorSchemas } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Initialize Auth
  setupAuth(app);

  // === Trainings ===
  app.get(api.trainings.list.path, async (req, res) => {
    // Optional: Filter by status if query param provided
    const status = req.query.status as any;
    const trainings = await storage.getTrainings();
    if (status) {
      return res.json(trainings.filter(t => t.status === status));
    }
    res.json(trainings);
  });

  app.post(api.trainings.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    try {
      const input = api.trainings.create.input.parse(req.body);
      const training = await storage.createTraining({
        ...input,
        hostId: (req.user as any).id,
      });
      res.status(201).json(training);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.get(api.trainings.get.path, async (req, res) => {
    const training = await storage.getTraining(Number(req.params.id));
    if (!training) return res.status(404).json({ message: "Training not found" });
    res.json(training);
  });

  app.patch(api.trainings.update.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    const training = await storage.getTraining(Number(req.params.id));
    if (!training) return res.status(404).json({ message: "Training not found" });
    
    // In a real app, check if user is host or admin
    const updated = await storage.updateTraining(training.id, req.body);
    res.json(updated);
  });

  // === Attendance ===
  app.get(api.attendance.list.path, async (req, res) => {
    const list = await storage.getAttendance(Number(req.params.id));
    res.json(list);
  });

  app.post(api.attendance.record.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    try {
      const input = api.attendance.record.input.parse(req.body);
      const record = await storage.recordAttendance({
        ...input,
        trainingId: Number(req.params.id),
      });
      res.status(201).json(record);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error" });
      }
      throw err;
    }
  });

  // === Promotions ===
  app.get(api.promotions.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    const requests = await storage.getPromotionRequests();
    res.json(requests);
  });

  app.post(api.promotions.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    const input = api.promotions.create.input.parse(req.body);
    const request = await storage.createPromotionRequest({
      ...input,
      recommenderId: (req.user as any).id,
    });
    res.status(201).json(request);
  });

  app.patch(api.promotions.update.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    const updated = await storage.updatePromotionRequest(Number(req.params.id), req.body);
    res.json(updated);
  });

  // === API Keys ===
  app.get(api.apiKeys.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    const keys = await storage.getApiKeys();
    res.json(keys);
  });

  app.post(api.apiKeys.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    const input = api.apiKeys.create.input.parse(req.body);
    const key = await storage.createApiKey(input);
    res.status(201).json(key);
  });

  // === Game Server API (Protected by API Key) ===
  // Example endpoint for game server to check rank or log something
  app.get("/api/game/check-rank/:robloxId", async (req, res) => {
    const apiKey = req.headers['x-api-key'] as string;
    if (!apiKey || !(await storage.getApiKey(apiKey))) {
      return res.status(403).json({ message: "Invalid API Key" });
    }
    const user = await storage.getUserByRobloxId(req.params.robloxId);
    res.json({ rankId: user?.rankId || 0 });
  });

  // Seed Data
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const existingUsers = await storage.getUser(1);
  if (!existingUsers) {
    // Create a demo admin user for testing (since we can't easily login via Roblox without keys)
    // In production, this would be a real Roblox user
    const admin = await storage.createUser({
      robloxId: "123456789",
      username: "DemoAdmin",
      displayName: "Chief Administrator",
      avatarUrl: "https://tr.rbxcdn.com/30c5d423927429d788094943900f0250/150/150/AvatarHeadshot/Png",
      role: "admin",
      rankId: 255,
    });

    const trainer = await storage.createUser({
      robloxId: "987654321",
      username: "DemoTrainer",
      displayName: "Senior Trainer",
      role: "staff",
      rankId: 10,
    });

    await storage.createTraining({
      hostId: trainer.id,
      type: "Basic Training",
      startTime: new Date(Date.now() + 86400000), // Tomorrow
      status: "scheduled",
      notes: "Please arrive 10 minutes early.",
    });

    await storage.createApiKey({
      key: "secret-game-key-123",
      description: "Main Game Server",
      isActive: true,
    });
  }
}
