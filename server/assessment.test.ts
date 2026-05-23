import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// ─── Sample profile used in mock returns ─────────────────────────────────────
const SAMPLE_PROFILE = {
  id: 1,
  userId: 1,
  athleteName: "Jake Brewer",
  athleteAge: 10,
  parentName: "John Brewer",
  phone: "775-555-0100",
  email: "john@example.com",
  experience: "Beginner",
  goals: "Learn the basics",
  preferredDays: "Mon-Thu",
  placedGroup: "World Team",
  placedGroupTag: "World",
  placedScheduleDays: "Monday – Thursday",
  placedScheduleTime: "6:15 – 7:45 PM",
  status: "pending",
  createdAt: new Date(),
  updatedAt: new Date(),
};

const SAMPLE_PROFILE_2 = {
  id: 2,
  userId: 1,
  athleteName: "Lily Brewer",
  athleteAge: 6,
  parentName: "John Brewer",
  phone: "775-555-0100",
  email: "john@example.com",
  experience: "None",
  goals: "Have fun and learn",
  preferredDays: "Mon-Wed",
  placedGroup: "Little Champs",
  placedGroupTag: "Foundation",
  placedScheduleDays: "Monday & Wednesday",
  placedScheduleTime: "5:30 – 6:15 PM",
  status: "pending",
  createdAt: new Date(),
  updatedAt: new Date(),
};

// ─── Mock DB helpers — no real database needed ────────────────────────────────
// NOTE: vi.mock is hoisted to top of file, so we cannot reference top-level
// variables inside the factory. Inline the mock data here.
vi.mock("./db", () => ({
  createAthleteProfile: vi.fn().mockResolvedValue(undefined),
  getAthleteProfileByUserId: vi.fn().mockResolvedValue({
    id: 1,
    userId: 1,
    athleteName: "Jake Brewer",
    athleteAge: 10,
    parentName: "John Brewer",
    phone: "775-555-0100",
    email: "john@example.com",
    experience: "Beginner",
    goals: "Learn the basics",
    preferredDays: "Mon-Thu",
    placedGroup: "World Team",
    placedGroupTag: "World",
    placedScheduleDays: "Monday \u2013 Thursday",
    placedScheduleTime: "6:15 \u2013 7:45 PM",
    status: "pending",
    createdAt: new Date(),
    updatedAt: new Date(),
  }),
  getAthleteProfilesByUserId: vi.fn().mockResolvedValue([
    {
      id: 1,
      userId: 1,
      athleteName: "Jake Brewer",
      athleteAge: 10,
      parentName: "John Brewer",
      phone: "775-555-0100",
      email: "john@example.com",
      experience: "Beginner",
      goals: "Learn the basics",
      preferredDays: "Mon-Thu",
      placedGroup: "World Team",
      placedGroupTag: "World",
      placedScheduleDays: "Monday \u2013 Thursday",
      placedScheduleTime: "6:15 \u2013 7:45 PM",
      status: "pending",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: 2,
      userId: 1,
      athleteName: "Lily Brewer",
      athleteAge: 6,
      parentName: "John Brewer",
      phone: "775-555-0100",
      email: "john@example.com",
      experience: "None",
      goals: "Have fun and learn",
      preferredDays: "Mon-Wed",
      placedGroup: "Little Champs",
      placedGroupTag: "Foundation",
      placedScheduleDays: "Monday & Wednesday",
      placedScheduleTime: "5:30 \u2013 6:15 PM",
      status: "pending",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ]),
  getAllAthleteProfiles: vi.fn().mockResolvedValue([
    {
      id: 1,
      userId: 1,
      athleteName: "Jake Brewer",
      athleteAge: 10,
      parentName: "John Brewer",
      phone: "775-555-0100",
      email: "john@example.com",
      experience: "Beginner",
      goals: "Learn the basics",
      preferredDays: "Mon-Thu",
      placedGroup: "World Team",
      placedGroupTag: "World",
      placedScheduleDays: "Monday \u2013 Thursday",
      placedScheduleTime: "6:15 \u2013 7:45 PM",
      status: "pending",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: 2,
      userId: 1,
      athleteName: "Lily Brewer",
      athleteAge: 6,
      parentName: "John Brewer",
      phone: "775-555-0100",
      email: "john@example.com",
      experience: "None",
      goals: "Have fun and learn",
      preferredDays: "Mon-Wed",
      placedGroup: "Little Champs",
      placedGroupTag: "Foundation",
      placedScheduleDays: "Monday & Wednesday",
      placedScheduleTime: "5:30 \u2013 6:15 PM",
      status: "pending",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ]),
  getAllAthleteProfilesWithPaperwork: vi.fn().mockResolvedValue([
    {
      id: 1,
      userId: 1,
      athleteName: "Jake Brewer",
      athleteAge: 10,
      parentName: "John Brewer",
      phone: "775-555-0100",
      email: "john@example.com",
      experience: "Beginner",
      goals: "Learn the basics",
      preferredDays: "Mon-Thu",
      placedGroup: "World Team",
      placedGroupTag: "World",
      placedScheduleDays: "Monday \u2013 Thursday",
      placedScheduleTime: "6:15 \u2013 7:45 PM",
      status: "pending",
      createdAt: new Date(),
      updatedAt: new Date(),
      waiverSigned: false,
      emergencyContactFiled: false,
    },
  ]),
  updateAthleteStatus: vi.fn().mockResolvedValue(undefined),
  updateAthleteNotes: vi.fn().mockResolvedValue(undefined),
  getAllPayments: vi.fn().mockResolvedValue([]),
  getWaiverByAthleteProfileId: vi.fn().mockResolvedValue(null),
  signWaiver: vi.fn().mockResolvedValue(undefined),
  getEmergencyContactByAthleteProfileId: vi.fn().mockResolvedValue(null),
  saveEmergencyContact: vi.fn().mockResolvedValue(undefined),
  upsertUser: vi.fn().mockResolvedValue(undefined),
  getUserByOpenId: vi.fn().mockResolvedValue(undefined),
}));

// ─── Mock notification helper ─────────────────────────────────────────────────
vi.mock("./_core/notification", () => ({
  notifyOwner: vi.fn().mockResolvedValue(true),
}));

// ─── Mock email helper ────────────────────────────────────────────────────────
vi.mock("./_core/email", () => ({
  sendAssessmentConfirmation: vi.fn().mockResolvedValue(true),
  sendWelcomeEmail: vi.fn().mockResolvedValue(true),
}));

// ─── Context factory ──────────────────────────────────────────────────────────
function makeCtx(role: "user" | "admin" = "user"): TrpcContext {
  return {
    user: {
      id: 1,
      openId: "test-open-id",
      name: "John Brewer",
      email: "john@example.com",
      loginMethod: "manus",
      role,
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

// ─── Sample submission payload ────────────────────────────────────────────────
const SAMPLE_SUBMISSION = {
  athleteName: "Jake Brewer",
  athleteAge: 10,
  parentName: "John Brewer",
  phone: "775-555-0100",
  email: "john@example.com",
  experience: "Beginner",
  goals: "Learn the basics",
  preferredDays: "Mon-Thu",
  placedGroup: "World Team",
  placedGroupTag: "World",
  placedScheduleDays: "Monday – Thursday",
  placedScheduleTime: "6:15 – 7:45 PM",
};

// ─── Tests ────────────────────────────────────────────────────────────────────

describe("assessment.submit", () => {
  it("returns success when authenticated user submits", async () => {
    const caller = appRouter.createCaller(makeCtx("user"));
    const result = await caller.assessment.submit(SAMPLE_SUBMISSION);
    expect(result).toEqual({ success: true });
  });
});

describe("assessment.myProfile (single — legacy)", () => {
  it("returns the athlete profile for the current user", async () => {
    const caller = appRouter.createCaller(makeCtx("user"));
    const profile = await caller.assessment.myProfile();
    expect(profile).toBeDefined();
    expect(profile?.athleteName).toBe("Jake Brewer");
    expect(profile?.placedGroup).toBe("World Team");
  });
});

describe("assessment.myProfiles (plural — multi-athlete)", () => {
  it("returns all athlete profiles for the current user", async () => {
    const caller = appRouter.createCaller(makeCtx("user"));
    const profiles = await caller.assessment.myProfiles();
    expect(Array.isArray(profiles)).toBe(true);
    expect(profiles.length).toBe(2);
  });

  it("includes all expected fields on each profile", async () => {
    const caller = appRouter.createCaller(makeCtx("user"));
    const profiles = await caller.assessment.myProfiles();
    const first = profiles[0];
    expect(first.athleteName).toBe("Jake Brewer");
    expect(first.placedGroup).toBe("World Team");
    expect(first.status).toBe("pending");
  });

  it("returns profiles for multiple athletes under same parent", async () => {
    const caller = appRouter.createCaller(makeCtx("user"));
    const profiles = await caller.assessment.myProfiles();
    const names = profiles.map((p) => p.athleteName);
    expect(names).toContain("Jake Brewer");
    expect(names).toContain("Lily Brewer");
  });
});

describe("admin.updateStatus", () => {
  it("allows admin to update status", async () => {
    const caller = appRouter.createCaller(makeCtx("admin"));
    const result = await caller.admin.updateStatus({ id: 1, status: "active" });
    expect(result).toEqual({ success: true });
  });

  it("throws for non-admin users", async () => {
    const caller = appRouter.createCaller(makeCtx("user"));
    await expect(
      caller.admin.updateStatus({ id: 1, status: "active" })
    ).rejects.toThrow("Forbidden");
  });
});

describe("admin.allProfiles", () => {
  it("allows admin to fetch all profiles", async () => {
    const caller = appRouter.createCaller(makeCtx("admin"));
    const profiles = await caller.admin.allProfiles();
    expect(Array.isArray(profiles)).toBe(true);
  });

  it("returns profiles with expected shape", async () => {
    const caller = appRouter.createCaller(makeCtx("admin"));
    const profiles = await caller.admin.allProfiles();
    expect(profiles.length).toBeGreaterThan(0);
    expect(profiles[0]).toHaveProperty("athleteName");
    expect(profiles[0]).toHaveProperty("status");
  });

  it("throws for non-admin users", async () => {
    const caller = appRouter.createCaller(makeCtx("user"));
    await expect(caller.admin.allProfiles()).rejects.toThrow("Forbidden");
  });
});
