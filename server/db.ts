import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, athleteProfiles, InsertAthleteProfile, payments, waivers, emergencyContacts, InsertEmergencyContact } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ─── Athlete Profile helpers ──────────────────────────────────────────────────

export async function createAthleteProfile(data: InsertAthleteProfile) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(athleteProfiles).values(data);
}

export async function getAthleteProfileByUserId(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select()
    .from(athleteProfiles)
    .where(eq(athleteProfiles.userId, userId))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

/** Returns ALL athlete profiles for a given parent user, ordered oldest first. */
export async function getAthleteProfilesByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(athleteProfiles)
    .where(eq(athleteProfiles.userId, userId))
    .orderBy(athleteProfiles.createdAt);
}

export async function getAllAthleteProfiles() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(athleteProfiles).orderBy(athleteProfiles.createdAt);
}

export async function getAllAthleteProfilesWithPaperwork() {
  const db = await getDb();
  if (!db) return [];
  const profiles = await db.select().from(athleteProfiles).orderBy(athleteProfiles.createdAt);
  const waiverRows = await db.select({ athleteProfileId: waivers.athleteProfileId }).from(waivers);
  const ecRows = await db.select({ athleteProfileId: emergencyContacts.athleteProfileId }).from(emergencyContacts);
  const waiverSet = new Set(waiverRows.map((r) => r.athleteProfileId));
  const ecSet = new Set(ecRows.map((r) => r.athleteProfileId));
  return profiles.map((p) => ({
    ...p,
    waiverSigned: waiverSet.has(p.id),
    emergencyContactFiled: ecSet.has(p.id),
  }));
}

export async function updateAthleteStatus(
  id: number,
  status: "pending" | "active" | "inactive"
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db
    .update(athleteProfiles)
    .set({ status })
    .where(eq(athleteProfiles.id, id));
}

export async function updateAthleteNotes(id: number, coachNotes: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db
    .update(athleteProfiles)
    .set({ coachNotes })
    .where(eq(athleteProfiles.id, id));
}

/** Returns all payments ordered by most recent first, joined with user and athlete info. */
export async function getAllPayments() {
  const db = await getDb();
  if (!db) return [];
  return db
    .select({
      id: payments.id,
      userId: payments.userId,
      athleteProfileId: payments.athleteProfileId,
      stripeSessionId: payments.stripeSessionId,
      stripePaymentIntentId: payments.stripePaymentIntentId,
      amountCents: payments.amountCents,
      currency: payments.currency,
      status: payments.status,
      description: payments.description,
      createdAt: payments.createdAt,
      userName: users.name,
      userEmail: users.email,
      athleteName: athleteProfiles.athleteName,
      placedGroup: athleteProfiles.placedGroup,
    })
    .from(payments)
    .leftJoin(users, eq(payments.userId, users.id))
    .leftJoin(athleteProfiles, eq(payments.athleteProfileId, athleteProfiles.id))
    .orderBy(payments.createdAt);
}

// ─── Waiver helpers ───────────────────────────────────────────────────────────

export async function getWaiverByAthleteProfileId(athleteProfileId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select()
    .from(waivers)
    .where(eq(waivers.athleteProfileId, athleteProfileId))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function signWaiver(data: {
  athleteProfileId: number;
  userId: number | null;
  parentName: string;
  ipAddress?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(waivers).values({
    athleteProfileId: data.athleteProfileId,
    userId: data.userId,
    parentName: data.parentName,
    agreedToTerms: 1,
    ipAddress: data.ipAddress ?? null,
    signedAt: new Date(),
  });
}

// ─── Emergency Contact helpers ───────────────────────────────────────────────────────────────────

export async function getEmergencyContactByAthleteProfileId(athleteProfileId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select()
    .from(emergencyContacts)
    .where(eq(emergencyContacts.athleteProfileId, athleteProfileId))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function saveEmergencyContact(data: InsertEmergencyContact) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  // Upsert: insert or update if already exists
  await db
    .insert(emergencyContacts)
    .values(data)
    .onDuplicateKeyUpdate({
      set: {
        contactName: data.contactName,
        contactPhone: data.contactPhone,
        contactRelationship: data.contactRelationship,
        medicalConditions: data.medicalConditions ?? null,
        allergies: data.allergies ?? null,
        medications: data.medications ?? null,
        physicianName: data.physicianName ?? null,
        physicianPhone: data.physicianPhone ?? null,
        mediaRelease: data.mediaRelease ?? 0,
      },
    });
}
