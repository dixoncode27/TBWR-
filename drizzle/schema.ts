import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Athlete profiles — created automatically when a parent completes the assessment.
 * One user (parent) can have MULTIPLE athlete profiles — one per child.
 * userId is a foreign key referencing users.id.
 */
export const athleteProfiles = mysqlTable("athlete_profiles", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").references(() => users.id),

  // Athlete info
  athleteName: varchar("athleteName", { length: 128 }).notNull(),
  athleteAge: int("athleteAge").notNull(),

  // Parent info
  parentName: varchar("parentName", { length: 128 }).notNull(),
  phone: varchar("phone", { length: 32 }).notNull(),
  email: varchar("email", { length: 320 }).notNull().default(""),

  // Assessment data
  experience: varchar("experience", { length: 64 }).notNull(),
  goals: varchar("goals", { length: 128 }).notNull(),
  preferredDays: varchar("preferredDays", { length: 128 }).notNull(),

  // Placement result
  placedGroup: varchar("placedGroup", { length: 64 }).notNull(),
  placedGroupTag: varchar("placedGroupTag", { length: 32 }).notNull(),
  placedScheduleDays: varchar("placedScheduleDays", { length: 64 }).notNull(),
  placedScheduleTime: varchar("placedScheduleTime", { length: 64 }).notNull(),

  // Status
  status: mysqlEnum("status", ["pending", "active", "inactive"])
    .default("pending")
    .notNull(),

  // Coach notes (editable by admin only)
  coachNotes: text("coachNotes"),

  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type AthleteProfile = typeof athleteProfiles.$inferSelect;
export type InsertAthleteProfile = typeof athleteProfiles.$inferInsert;

/**
 * Payments — tracks Stripe Checkout sessions per athlete.
 * Minimal schema: only Stripe IDs + business-specific fields.
 */
export const payments = mysqlTable("payments", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").references(() => users.id),
  athleteProfileId: int("athleteProfileId").references(() => athleteProfiles.id),
  stripeSessionId: varchar("stripeSessionId", { length: 256 }).notNull().unique(),
  stripePaymentIntentId: varchar("stripePaymentIntentId", { length: 256 }),
  amountCents: int("amountCents").notNull(),
  currency: varchar("currency", { length: 8 }).notNull().default("usd"),
  status: mysqlEnum("status", ["pending", "paid", "failed", "refunded"]).default("pending").notNull(),
  description: varchar("description", { length: 256 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type Payment = typeof payments.$inferSelect;
export type InsertPayment = typeof payments.$inferInsert;

/**
 * Waivers — digital liability waiver signed by the parent per athlete.
 * One waiver per athlete profile. Signed at the time the parent first commits.
 */
export const waivers = mysqlTable("waivers", {
  id: int("id").autoincrement().primaryKey(),
  athleteProfileId: int("athleteProfileId").notNull().references(() => athleteProfiles.id).unique(),
  userId: int("userId").references(() => users.id),
  parentName: varchar("parentName", { length: 128 }).notNull(),
  agreedToTerms: int("agreedToTerms").notNull().default(0), // 1 = agreed
  ipAddress: varchar("ipAddress", { length: 64 }),
  signedAt: timestamp("signedAt").defaultNow().notNull(),
});
export type Waiver = typeof waivers.$inferSelect;
export type InsertWaiver = typeof waivers.$inferInsert;

/**
 * Emergency contacts & medical info — one record per athlete profile.
 * Collected in the portal after the waiver is signed.
 */
export const emergencyContacts = mysqlTable("emergency_contacts", {
  id: int("id").autoincrement().primaryKey(),
  athleteProfileId: int("athleteProfileId").notNull().references(() => athleteProfiles.id).unique(),
  userId: int("userId").references(() => users.id),

  // Emergency contact
  contactName: varchar("contactName", { length: 128 }).notNull(),
  contactPhone: varchar("contactPhone", { length: 32 }).notNull(),
  contactRelationship: varchar("contactRelationship", { length: 64 }).notNull(),

  // Medical info
  medicalConditions: text("medicalConditions"), // null = none
  allergies: text("allergies"), // null = none
  medications: text("medications"), // null = none

  // Physician
  physicianName: varchar("physicianName", { length: 128 }),
  physicianPhone: varchar("physicianPhone", { length: 32 }),

  // Media release
  mediaRelease: int("mediaRelease").notNull().default(0), // 1 = approved

  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type EmergencyContact = typeof emergencyContacts.$inferSelect;
export type InsertEmergencyContact = typeof emergencyContacts.$inferInsert;

/**
 * Parent users — custom email/password accounts for parents.
 * These are separate from Manus OAuth users (coaches/admin).
 * athleteProfileId is set automatically when the parent registers with the same
 * email address used in the assessment submission.
 */
export const parentUsers = mysqlTable("parent_users", {
  id: int("id").autoincrement().primaryKey(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  passwordHash: varchar("passwordHash", { length: 256 }).notNull(),
  sessionToken: varchar("sessionToken", { length: 256 }),
  resetToken: varchar("resetToken", { length: 256 }),
  resetTokenExpiry: timestamp("resetTokenExpiry"),
  athleteProfileId: int("athleteProfileId").references(() => athleteProfiles.id),
  firstName: varchar("firstName", { length: 64 }).notNull(),
  lastName: varchar("lastName", { length: 64 }).notNull(),
  avatarUrl: text("avatarUrl"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type ParentUser = typeof parentUsers.$inferSelect;
export type InsertParentUser = typeof parentUsers.$inferInsert;
