import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  name: z.string().min(1).max(200),
  role: z.enum(["PRAYER_PARTNER", "MISSIONARY", "STAFF"]),
  region: z.string().max(100).optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const prayerRequestSchema = z.object({
  title: z.string().min(1).max(200),
  content: z.string().min(1).max(10000),
  region: z.string().min(1).max(100),
  category: z.enum([
    "HEALTH",
    "FAMILY",
    "MINISTRY",
    "FINANCIAL",
    "PERSECUTION",
    "TRAVEL",
    "WISDOM",
    "OTHER",
  ]),
  urgency: z.enum(["LOW", "NORMAL", "HIGH", "CRITICAL"]),
  isConfidential: z.boolean().optional().default(false),
});

export const prayerRequestUpdateSchema = prayerRequestSchema.partial();

export const prayerUpdateSchema = z.object({
  content: z.string().min(1).max(5000),
  isAnswered: z.boolean().optional().default(false),
});

export const staffActionSchema = z.object({
  status: z.enum(["APPROVED", "REJECTED", "ARCHIVED"]).optional(),
  isPublished: z.boolean().optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type PrayerRequestInput = z.infer<typeof prayerRequestSchema>;
export type PrayerUpdateInput = z.infer<typeof prayerUpdateSchema>;
export type StaffActionInput = z.infer<typeof staffActionSchema>;
