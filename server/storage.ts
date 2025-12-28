import { users, trainings, attendance, promotionRequests, apiKeys } from "@shared/schema";
import type { User, InsertUser, Training, InsertTraining, Attendance, InsertAttendance, PromotionRequest, InsertPromotionRequest, ApiKey, InsertApiKey } from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByRobloxId(robloxId: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, updates: Partial<User>): Promise<User>;

  // Trainings
  createTraining(training: InsertTraining): Promise<Training>;
  getTrainings(): Promise<Training[]>;
  getTraining(id: number): Promise<Training | undefined>;
  updateTraining(id: number, updates: Partial<Training>): Promise<Training>;

  // Attendance
  recordAttendance(attendance: InsertAttendance): Promise<Attendance>;
  getAttendance(trainingId: number): Promise<Attendance[]>;

  // Promotions
  createPromotionRequest(request: InsertPromotionRequest): Promise<PromotionRequest>;
  getPromotionRequests(): Promise<PromotionRequest[]>;
  updatePromotionRequest(id: number, updates: Partial<PromotionRequest>): Promise<PromotionRequest>;

  // API Keys
  createApiKey(apiKey: InsertApiKey): Promise<ApiKey>;
  getApiKeys(): Promise<ApiKey[]>;
  getApiKey(key: string): Promise<ApiKey | undefined>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByRobloxId(robloxId: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.robloxId, robloxId));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: number, updates: Partial<User>): Promise<User> {
    const [user] = await db.update(users).set(updates).where(eq(users.id, id)).returning();
    return user;
  }

  async createTraining(insertTraining: InsertTraining): Promise<Training> {
    const [training] = await db.insert(trainings).values(insertTraining).returning();
    return training;
  }

  async getTrainings(): Promise<Training[]> {
    return db.select().from(trainings).orderBy(desc(trainings.startTime));
  }

  async getTraining(id: number): Promise<Training | undefined> {
    const [training] = await db.select().from(trainings).where(eq(trainings.id, id));
    return training;
  }

  async updateTraining(id: number, updates: Partial<Training>): Promise<Training> {
    const [training] = await db.update(trainings).set(updates).where(eq(trainings.id, id)).returning();
    return training;
  }

  async recordAttendance(insertAttendance: InsertAttendance): Promise<Attendance> {
    const [record] = await db.insert(attendance).values(insertAttendance).returning();
    return record;
  }

  async getAttendance(trainingId: number): Promise<Attendance[]> {
    return db.select().from(attendance).where(eq(attendance.trainingId, trainingId));
  }

  async createPromotionRequest(insertRequest: InsertPromotionRequest): Promise<PromotionRequest> {
    const [request] = await db.insert(promotionRequests).values(insertRequest).returning();
    return request;
  }

  async getPromotionRequests(): Promise<PromotionRequest[]> {
    return db.select().from(promotionRequests).orderBy(desc(promotionRequests.createdAt));
  }

  async updatePromotionRequest(id: number, updates: Partial<PromotionRequest>): Promise<PromotionRequest> {
    const [request] = await db.update(promotionRequests).set(updates).where(eq(promotionRequests.id, id)).returning();
    return request;
  }

  async createApiKey(insertApiKey: InsertApiKey): Promise<ApiKey> {
    const [key] = await db.insert(apiKeys).values(insertApiKey).returning();
    return key;
  }

  async getApiKeys(): Promise<ApiKey[]> {
    return db.select().from(apiKeys).orderBy(desc(apiKeys.createdAt));
  }

  async getApiKey(key: string): Promise<ApiKey | undefined> {
    const [apiKey] = await db.select().from(apiKeys).where(eq(apiKeys.key, key));
    return apiKey;
  }
}

export const storage = new DatabaseStorage();
