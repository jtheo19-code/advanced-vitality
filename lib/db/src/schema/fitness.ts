import { boolean, jsonb, numeric, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const workoutsTable = pgTable("workouts", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  program: jsonb("program").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const foodLogsTable = pgTable("food_logs", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  date: text("date").notNull(),
  mealType: text("meal_type").notNull(),
  item: jsonb("item").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const progressPhotosTable = pgTable("progress_photos", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  date: text("date").notNull(),
  photoUri: text("photo_uri").notNull(),
  weightLbs: numeric("weight_lbs"),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const labResultsTable = pgTable("lab_results", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  date: text("date").notNull(),
  labType: text("lab_type").notNull(),
  analysis: jsonb("analysis").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const communityPostsTable = pgTable("community_posts", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  username: text("username").notNull(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  category: text("category").notNull().default("general"),
  repliesCount: numeric("replies_count").notNull().default("0"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const communityRepliesTable = pgTable("community_replies", {
  id: serial("id").primaryKey(),
  postId: numeric("post_id").notNull(),
  userId: text("user_id").notNull(),
  username: text("username").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const weeklyCheckInsTable = pgTable("weekly_check_ins", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  date: text("date").notNull(),
  mealAdherence: numeric("meal_adherence").notNull(),
  cardioAdherence: numeric("cardio_adherence").notNull(),
  trainingAdherence: numeric("training_adherence").notNull(),
  stepsAdherence: numeric("steps_adherence").notNull(),
  clothesFit: text("clothes_fit"),
  lookLeaner: boolean("look_leaner"),
  waistTrend: text("waist_trend"),
  hunger: text("hunger"),
  energy: text("energy"),
  sleepQuality: text("sleep_quality"),
  stress: text("stress"),
  digestion: text("digestion"),
  bloating: boolean("bloating"),
  waterRetention: boolean("water_retention"),
  trainingPerformance: text("training_performance"),
  symptomsReported: boolean("symptoms_reported"),
  action: text("action"),
  reason: text("reason"),
  recommendation: text("recommendation"),
  coachReviewNeeded: boolean("coach_review_needed"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertWeeklyCheckInSchema = createInsertSchema(weeklyCheckInsTable).omit({ id: true, createdAt: true });
export type InsertWeeklyCheckIn = z.infer<typeof insertWeeklyCheckInSchema>;
export type WeeklyCheckIn = typeof weeklyCheckInsTable.$inferSelect;

export const insertWorkoutSchema = createInsertSchema(workoutsTable).omit({ id: true, createdAt: true });
export const insertFoodLogSchema = createInsertSchema(foodLogsTable).omit({ id: true, createdAt: true });
export const insertProgressPhotoSchema = createInsertSchema(progressPhotosTable).omit({ id: true, createdAt: true });
export const insertLabResultSchema = createInsertSchema(labResultsTable).omit({ id: true, createdAt: true });
export const insertCommunityPostSchema = createInsertSchema(communityPostsTable).omit({ id: true, repliesCount: true, createdAt: true });
export const insertCommunityReplySchema = createInsertSchema(communityRepliesTable).omit({ id: true, createdAt: true });

export type InsertWorkout = z.infer<typeof insertWorkoutSchema>;
export type Workout = typeof workoutsTable.$inferSelect;
export type InsertFoodLog = z.infer<typeof insertFoodLogSchema>;
export type FoodLog = typeof foodLogsTable.$inferSelect;
export type InsertProgressPhoto = z.infer<typeof insertProgressPhotoSchema>;
export type ProgressPhoto = typeof progressPhotosTable.$inferSelect;
export type InsertLabResult = z.infer<typeof insertLabResultSchema>;
export type LabResult = typeof labResultsTable.$inferSelect;
export type InsertCommunityPost = z.infer<typeof insertCommunityPostSchema>;
export type CommunityPost = typeof communityPostsTable.$inferSelect;
export type InsertCommunityReply = z.infer<typeof insertCommunityReplySchema>;
export type CommunityReply = typeof communityRepliesTable.$inferSelect;
