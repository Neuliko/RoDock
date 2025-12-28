import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS ===

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  robloxId: text("roblox_id").unique().notNull(),
  username: text("username").notNull(),
  displayName: text("display_name"),
  avatarUrl: text("avatar_url"),
  role: text("role", { enum: ["guest", "staff", "admin"] }).default("guest").notNull(),
  rankId: integer("rank_id").default(0), // Roblox Group Rank ID
  createdAt: timestamp("created_at").defaultNow(),
});

export const trainings = pgTable("trainings", {
  id: serial("id").primaryKey(),
  hostId: integer("host_id").references(() => users.id).notNull(),
  type: text("type").notNull(), // e.g., "Basic Training", "Shift"
  status: text("status", { enum: ["scheduled", "active", "completed", "cancelled"] }).default("scheduled").notNull(),
  startTime: timestamp("start_time").notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const attendance = pgTable("attendance", {
  id: serial("id").primaryKey(),
  trainingId: integer("training_id").references(() => trainings.id).notNull(),
  attendeeRobloxId: text("attendee_roblox_id").notNull(),
  attendeeUsername: text("attendee_username").notNull(),
  status: text("status", { enum: ["present", "passed", "failed"] }).default("present").notNull(),
  notes: text("notes"),
});

export const promotionRequests = pgTable("promotion_requests", {
  id: serial("id").primaryKey(),
  recommenderId: integer("recommender_id").references(() => users.id).notNull(),
  targetRobloxId: text("target_roblox_id").notNull(),
  targetUsername: text("target_username").notNull(),
  newRankId: integer("new_rank_id").notNull(),
  reason: text("reason").notNull(),
  status: text("status", { enum: ["pending", "approved", "rejected"] }).default("pending").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const apiKeys = pgTable("api_keys", {
  id: serial("id").primaryKey(),
  key: text("key").unique().notNull(), // In a real app, hash this. For this demo, we might keep it simple or hash.
  description: text("description").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// === RELATIONS ===

export const usersRelations = relations(users, ({ many }) => ({
  hostedTrainings: many(trainings),
  promotionRequests: many(promotionRequests),
}));

export const trainingsRelations = relations(trainings, ({ one, many }) => ({
  host: one(users, {
    fields: [trainings.hostId],
    references: [users.id],
  }),
  attendance: many(attendance),
}));

export const attendanceRelations = relations(attendance, ({ one }) => ({
  training: one(trainings, {
    fields: [attendance.trainingId],
    references: [trainings.id],
  }),
}));

export const promotionRequestsRelations = relations(promotionRequests, ({ one }) => ({
  recommender: one(users, {
    fields: [promotionRequests.recommenderId],
    references: [users.id],
  }),
}));

// === SCHEMAS ===

export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export const insertTrainingSchema = createInsertSchema(trainings).omit({ id: true, createdAt: true });
export const insertAttendanceSchema = createInsertSchema(attendance).omit({ id: true });
export const insertPromotionRequestSchema = createInsertSchema(promotionRequests).omit({ id: true, createdAt: true });
export const insertApiKeySchema = createInsertSchema(apiKeys).omit({ id: true, createdAt: true });

// === EXPLICIT TYPES ===

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Training = typeof trainings.$inferSelect;
export type InsertTraining = z.infer<typeof insertTrainingSchema>;

export type Attendance = typeof attendance.$inferSelect;
export type InsertAttendance = z.infer<typeof insertAttendanceSchema>;

export type PromotionRequest = typeof promotionRequests.$inferSelect;
export type InsertPromotionRequest = z.infer<typeof insertPromotionRequestSchema>;

export type ApiKey = typeof apiKeys.$inferSelect;
export type InsertApiKey = z.infer<typeof insertApiKeySchema>;
