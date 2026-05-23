import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import {
  createAthleteProfile,
  getAthleteProfileByUserId,
  getAthleteProfilesByUserId,
  getAllAthleteProfiles,
  getAllAthleteProfilesWithPaperwork,
  updateAthleteStatus,
  updateAthleteNotes,
  getAllPayments,
  getWaiverByAthleteProfileId,
  signWaiver,
  getEmergencyContactByAthleteProfileId,
  saveEmergencyContact,
} from "./db";
import { notifyOwner } from "./_core/notification";
import { eq } from "drizzle-orm";
import { getDb } from "./db";
import { athleteProfiles, parentUsers } from "../drizzle/schema";
import type { TrpcContext } from "./_core/context";
import type { AthleteProfile } from "../drizzle/schema";
import { sendAssessmentConfirmation, sendWelcomeEmail } from "./_core/email";
import { billingRouter } from "./routers/billing";
import { customAuthRouter } from "./routers/customAuth";

// ─── Auth-aware profile lookup ────────────────────────────────────────────────
async function getProfilesForCtx(ctx: TrpcContext): Promise<AthleteProfile[]> {
  if (ctx.customUserId) {
    const db = await getDb();
    if (!db) return [];
    const [parentRow] = await db
      .select({ athleteProfileId: parentUsers.athleteProfileId })
      .from(parentUsers)
      .where(eq(parentUsers.id, ctx.customUserId!))
      .limit(1);
    if (!parentRow?.athleteProfileId) return [];
    return db
      .select()
      .from(athleteProfiles)
      .where(eq(athleteProfiles.id, parentRow.athleteProfileId));
  }
  return getAthleteProfilesByUserId(ctx.user!.id);
}

export const appRouter = router({
  system: systemRouter,
  billing: billingRouter,
  customAuth: customAuthRouter,

  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // ─── Assessment ─────────────────────────────────────────────────────────────────
  assessment: router({
    // Public procedure — parents submit the assessment without needing to be logged in.
    // The athleteProfile is linked to their parent account by email when they register.
    submit: publicProcedure
      .input(
        z.object({
          athleteName: z.string().min(1),
          athleteAge: z.number().int().min(4).max(18),
          parentName: z.string().min(1),
          phone: z.string().min(7),
          email: z.string().email(),
          experience: z.string().min(1),
          goals: z.string().min(1),
          preferredDays: z.string().min(1),
          placedGroup: z.string().min(1),
          placedGroupTag: z.string().min(1),
          placedScheduleDays: z.string().min(1),
          placedScheduleTime: z.string().min(1),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // userId is nullable — will be linked when the parent registers/logs in
        const userId = ctx.user?.id ?? null;
        await createAthleteProfile({
          userId,
          ...input,
          status: "pending",
        });
        await notifyOwner({
          title: `New Assessment: ${input.athleteName}`,
          content: `Parent: ${input.parentName} | Phone: ${input.phone} | Email: ${input.email}\nAge: ${input.athleteAge} | Group: ${input.placedGroup}\nExperience: ${input.experience} | Goals: ${input.goals}`,
        });
        // Send confirmation email to parent (non-blocking)
        sendAssessmentConfirmation({
          parentName: input.parentName,
          parentEmail: input.email,
          athleteName: input.athleteName,
          placedGroup: input.placedGroup,
          scheduleDays: input.placedScheduleDays,
          scheduleTime: input.placedScheduleTime,
          monthlyPrice: input.placedGroup === "Little Champs" ? "$120 / month" : input.placedGroup === "World Team" ? "$160 / month" : "$249 / month",
        }).catch(() => {/* non-blocking */});
        return { success: true };
      }),

    myProfile: protectedProcedure.query(async ({ ctx }) => {
      return getAthleteProfileByUserId(ctx.user.id);
    }),

    /** Returns all athlete profiles for the logged-in parent (multi-athlete support). */
    myProfiles: protectedProcedure.query(async ({ ctx }) => {
      return getAthleteProfilesByUserId(ctx.user.id);
    }),
  }),
  // ─── Portal (custom auth parents) ────────────────────────────────────────────────────────
  portal: router({
    /** Get the athlete profile linked to the logged-in parent (via parentUsers.athleteProfileId). */
    getMyProfile: protectedProcedure.query(async ({ ctx }) => {
      const db = await (await import("./db")).getDb();
      if (!db) return null;
      const { parentUsers: pu, athleteProfiles: ap } = await import("../drizzle/schema");
      const { eq } = await import("drizzle-orm");

      if (ctx.customUserId) {
        // Custom auth parent — look up via parentUsers.athleteProfileId
        const [parentRow] = await db
          .select({ athleteProfileId: pu.athleteProfileId })
          .from(pu)
          .where(eq(pu.id, ctx.customUserId))
          .limit(1);
        if (!parentRow?.athleteProfileId) return null;
        const [profile] = await db
          .select()
          .from(ap)
          .where(eq(ap.id, parentRow.athleteProfileId))
          .limit(1);
        return profile ?? null;
      }

      // Manus OAuth user (legacy path) — look up by userId
      return getAthleteProfileByUserId(ctx.user.id);
    }),

    /** Get all athlete profiles linked to the logged-in parent. */
    getMyProfiles: protectedProcedure.query(async ({ ctx }) => {
      const db = await (await import("./db")).getDb();
      if (!db) return [];
      const { parentUsers: pu, athleteProfiles: ap } = await import("../drizzle/schema");
      const { eq } = await import("drizzle-orm");

      if (ctx.customUserId) {
        // Custom auth parent — look up via parentUsers.athleteProfileId
        const [parentRow] = await db
          .select({ athleteProfileId: pu.athleteProfileId })
          .from(pu)
          .where(eq(pu.id, ctx.customUserId))
          .limit(1);
        if (!parentRow?.athleteProfileId) return [];
        const profiles = await db
          .select()
          .from(ap)
          .where(eq(ap.id, parentRow.athleteProfileId));
        return profiles;
      }

      // Manus OAuth user (legacy path) — look up by userId
      return getAthleteProfilesByUserId(ctx.user.id);
    }),
  }),

  // ─── Admin ──────────────────────────────────────────────────────────────────────────
  admin: router({
    allProfiles: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "admin") throw new Error("Forbidden");
      return getAllAthleteProfilesWithPaperwork();
    }),

    updateStatus: protectedProcedure
      .input(
        z.object({
          id: z.number().int(),
          status: z.enum(["pending", "active", "inactive"]),
        })
      )
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") throw new Error("Forbidden");
        await updateAthleteStatus(input.id, input.status);
        // If marking active, send welcome email
        if (input.status === "active") {
          const profiles = await getAllAthleteProfiles();
          const profile = profiles.find((p) => p.id === input.id);
          if (profile && profile.email) {
            sendWelcomeEmail({
              parentName: profile.parentName,
              parentEmail: profile.email,
              athleteName: profile.athleteName,
              placedGroup: profile.placedGroup,
              scheduleDays: profile.placedScheduleDays,
              scheduleTime: profile.placedScheduleTime,
            }).catch(() => {/* non-blocking */});
          }
        }
        return { success: true };
      }),

    allPayments: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "admin") throw new Error("Forbidden");
      return getAllPayments();
    }),
    updateNotes: protectedProcedure
      .input(
        z.object({
          id: z.number().int(),
          coachNotes: z.string().max(2000),
        })
      )
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") throw new Error("Forbidden");
        await updateAthleteNotes(input.id, input.coachNotes);
        return { success: true };
      }),
  }),

  // ─── Emergency Contact ────────────────────────────────────────────────────────────
  emergencyContact: router({
    /** Get emergency contact for a specific athlete profile */
    get: protectedProcedure
      .input(z.object({ athleteProfileId: z.number().int() }))
      .query(async ({ ctx, input }) => {
        const profiles = await getProfilesForCtx(ctx);
        const profile = profiles.find((p) => p.id === input.athleteProfileId);
        if (!profile) throw new Error("Athlete profile not found");
        return getEmergencyContactByAthleteProfileId(input.athleteProfileId);
      }),

    /** Save (upsert) emergency contact for a specific athlete profile */
    save: protectedProcedure
      .input(
        z.object({
          athleteProfileId: z.number().int(),
          contactName: z.string().min(1).max(128),
          contactPhone: z.string().min(7).max(32),
          contactRelationship: z.string().min(1).max(64),
          medicalConditions: z.string().max(1000).optional(),
          allergies: z.string().max(500).optional(),
          medications: z.string().max(500).optional(),
          physicianName: z.string().max(128).optional(),
          physicianPhone: z.string().max(32).optional(),
          mediaRelease: z.boolean(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const profiles = await getProfilesForCtx(ctx);
        const profile = profiles.find((p) => p.id === input.athleteProfileId);
        if (!profile) throw new Error("Athlete profile not found");
        await saveEmergencyContact({
          athleteProfileId: input.athleteProfileId,
          userId: ctx.customUserId ? null : ctx.user!.id,
          contactName: input.contactName,
          contactPhone: input.contactPhone,
          contactRelationship: input.contactRelationship,
          medicalConditions: input.medicalConditions ?? null,
          allergies: input.allergies ?? null,
          medications: input.medications ?? null,
          physicianName: input.physicianName ?? null,
          physicianPhone: input.physicianPhone ?? null,
          mediaRelease: input.mediaRelease ? 1 : 0,
        });
        // Notify Coach Cody that a parent completed the emergency contact form
        const athleteProfile = profile;
        await notifyOwner({
          title: `Emergency Contact Filed: ${athleteProfile.athleteName}`,
          content: `Parent: ${ctx.user.name ?? "Unknown"} has completed the emergency contact form for ${athleteProfile.athleteName}.\nEmergency Contact: ${input.contactName} (${input.contactRelationship}) — ${input.contactPhone}\nMedia Release: ${input.mediaRelease ? "Yes" : "No"}${input.medicalConditions ? `\nMedical Notes: ${input.medicalConditions}` : ""}`,
        }).catch(() => {/* non-blocking */});
        return { success: true };
      }),
  }),

  // ─── Waiver ─────────────────────────────────────────────────────────────────────
  waiver: router({
    /** Get the waiver status for a specific athlete profile */
    getWaiver: protectedProcedure
      .input(z.object({ athleteProfileId: z.number().int() }))
      .query(async ({ ctx, input }) => {
        const profiles = await getProfilesForCtx(ctx);
        const profile = profiles.find((p) => p.id === input.athleteProfileId);
        if (!profile) throw new Error("Athlete profile not found");
        const waiver = await getWaiverByAthleteProfileId(input.athleteProfileId);
        return { signed: !!waiver, signedAt: waiver?.signedAt ?? null };
      }),

    /** Sign the waiver for a specific athlete profile */
    signWaiver: protectedProcedure
      .input(
        z.object({
          athleteProfileId: z.number().int(),
          parentName: z.string().min(1).max(128),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const profiles = await getProfilesForCtx(ctx);
        const profile = profiles.find((p) => p.id === input.athleteProfileId);
        if (!profile) throw new Error("Athlete profile not found");
        const existing = await getWaiverByAthleteProfileId(input.athleteProfileId);
        if (existing) return { success: true, alreadySigned: true };
        await signWaiver({
          athleteProfileId: input.athleteProfileId,
          userId: ctx.customUserId ? null : ctx.user!.id,
          parentName: input.parentName,
        });
        return { success: true, alreadySigned: false };
      }),
  }),
});

export type AppRouter = typeof appRouter;
