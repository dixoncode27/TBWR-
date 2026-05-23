/**
 * customAuth.ts — Custom email/password auth router for parents.
 *
 * Parents self-register from the assessment result screen.
 * Coach Cody's admin login remains on Manus OAuth (unchanged).
 *
 * Session cookie: "tbwr_parent_session"
 * Format: "{userId}:{nanoid(32)}"
 */

import { TRPCError } from "@trpc/server";
import bcrypt from "bcryptjs";
import { parse as parseCookieHeader } from "cookie";
import { and, eq, gt } from "drizzle-orm";
import { nanoid } from "nanoid";
import { z } from "zod";
import { parentUsers, athleteProfiles } from "../../drizzle/schema";
import { getDb } from "../db";
import { publicProcedure, router } from "../_core/trpc";
import { sendPasswordResetEmail } from "../_core/email";

export const PARENT_SESSION_COOKIE = "tbwr_parent_session";
const RESET_EXPIRY_HOURS = 24;

function getSessionCookie(req: any): string | undefined {
  const raw = req.headers?.cookie as string | undefined;
  if (!raw) return undefined;
  return parseCookieHeader(raw)[PARENT_SESSION_COOKIE];
}

function makeSessionToken(userId: number): string {
  return `${userId}:${nanoid(32)}`;
}

function parseSessionToken(token: string): { userId: number; raw: string } | null {
  const colonIdx = token.indexOf(":");
  if (colonIdx < 1) return null;
  const id = parseInt(token.slice(0, colonIdx));
  if (isNaN(id)) return null;
  return { userId: id, raw: token };
}

function getCookieOptions(req: any) {
  const isSecure =
    req.headers["x-forwarded-proto"] === "https" || req.protocol === "https";
  return {
    httpOnly: true,
    secure: isSecure,
    sameSite: (isSecure ? "none" : "lax") as "none" | "lax",
    maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
    path: "/",
  };
}

export const customAuthRouter = router({
  // ─── Public: self-register ────────────────────────────────────────────────────
  // Parents register after completing the assessment.
  // If an athleteProfile with the same email already exists, it is linked automatically.
  register: publicProcedure
    .input(
      z.object({
        email: z.string().email(),
        password: z.string().min(8, "Password must be at least 8 characters"),
        firstName: z.string().min(1).max(64),
        lastName: z.string().min(1).max(64),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      // Check for duplicate email
      const [existing] = await db
        .select({ id: parentUsers.id })
        .from(parentUsers)
        .where(eq(parentUsers.email, input.email.toLowerCase()))
        .limit(1);

      if (existing) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "An account with this email already exists. Please sign in.",
        });
      }

      const passwordHash = await bcrypt.hash(input.password, 12);
      const sessionToken = makeSessionToken(0); // placeholder — updated after insert

      // Auto-link: find athleteProfile with matching email (from assessment)
      const [matchedProfile] = await db
        .select({ id: athleteProfiles.id })
        .from(athleteProfiles)
        .where(eq(athleteProfiles.email, input.email.toLowerCase()))
        .limit(1);

      const athleteProfileId = matchedProfile?.id ?? null;

      // Insert parent user
      await db.insert(parentUsers).values({
        email: input.email.toLowerCase(),
        passwordHash,
        firstName: input.firstName,
        lastName: input.lastName,
        athleteProfileId,
        sessionToken: null, // set after we know the ID
      });

      // Fetch the newly created row to get the auto-incremented ID
      const [newUser] = await db
        .select({ id: parentUsers.id })
        .from(parentUsers)
        .where(eq(parentUsers.email, input.email.toLowerCase()))
        .limit(1);

      if (!newUser) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const finalToken = makeSessionToken(newUser.id);
      await db
        .update(parentUsers)
        .set({ sessionToken: finalToken })
        .where(eq(parentUsers.id, newUser.id));

      ctx.res.cookie(PARENT_SESSION_COOKIE, finalToken, getCookieOptions(ctx.req));
      return { success: true, userId: newUser.id };
    }),

  // ─── Public: login ─────────────────────────────────────────────────────────────
  login: publicProcedure
    .input(z.object({ email: z.string().email(), password: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const [row] = await db
        .select()
        .from(parentUsers)
        .where(eq(parentUsers.email, input.email.toLowerCase()))
        .limit(1);

      if (!row || !row.passwordHash) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Invalid email or password.",
        });
      }

      const valid = await bcrypt.compare(input.password, row.passwordHash);
      if (!valid) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Invalid email or password.",
        });
      }

      const sessionToken = makeSessionToken(row.id);
      await db
        .update(parentUsers)
        .set({ sessionToken })
        .where(eq(parentUsers.id, row.id));

      ctx.res.cookie(PARENT_SESSION_COOKIE, sessionToken, getCookieOptions(ctx.req));
      return { success: true, userId: row.id };
    }),

  // ─── Public: get current parent session ───────────────────────────────────────
  me: publicProcedure.query(async ({ ctx }) => {
    const cookie = getSessionCookie(ctx.req);
    if (!cookie) return null;

    const parsed = parseSessionToken(cookie);
    if (!parsed) return null;

    const db = await getDb();
    if (!db) return null;

    const [row] = await db
      .select({
        id: parentUsers.id,
        firstName: parentUsers.firstName,
        lastName: parentUsers.lastName,
        email: parentUsers.email,
        avatarUrl: parentUsers.avatarUrl,
        sessionToken: parentUsers.sessionToken,
        athleteProfileId: parentUsers.athleteProfileId,
      })
      .from(parentUsers)
      .where(eq(parentUsers.id, parsed.userId))
      .limit(1);

    if (!row || row.sessionToken !== parsed.raw) return null;

    return {
      id: row.id,
      firstName: row.firstName,
      lastName: row.lastName,
      email: row.email,
      avatarUrl: row.avatarUrl,
      athleteProfileId: row.athleteProfileId,
    };
  }),

  // ─── Public: logout ────────────────────────────────────────────────────────────
  logout: publicProcedure.mutation(async ({ ctx }) => {
    const cookie = getSessionCookie(ctx.req);
    if (cookie) {
      const parsed = parseSessionToken(cookie);
      if (parsed) {
        const db = await getDb();
        if (db) {
          await db
            .update(parentUsers)
            .set({ sessionToken: null })
            .where(eq(parentUsers.id, parsed.userId));
        }
      }
    }
    ctx.res.clearCookie(PARENT_SESSION_COOKIE, { path: "/" });
    return { success: true };
  }),

  // ─── Public: request password reset ───────────────────────────────────────────
  requestReset: publicProcedure
    .input(z.object({ email: z.string().email(), origin: z.string().optional() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const [row] = await db
        .select({ id: parentUsers.id, firstName: parentUsers.firstName })
        .from(parentUsers)
        .where(eq(parentUsers.email, input.email.toLowerCase()))
        .limit(1);

      // Always return success — prevents email enumeration
      if (!row) return { success: true, emailSent: false };

      const token = nanoid(48);
      const expiry = new Date(Date.now() + RESET_EXPIRY_HOURS * 60 * 60 * 1000);
      await db
        .update(parentUsers)
        .set({ resetToken: token, resetTokenExpiry: expiry })
        .where(eq(parentUsers.id, row.id));

      const origin = input.origin ?? "https://tbwreno.com";
      const resetUrl = `${origin}/reset-password?token=${token}`;

      const emailSent = await sendPasswordResetEmail({
        to: input.email,
        userName: row.firstName ?? "Parent",
        resetUrl,
      });

      // Note: token is NOT returned in the public response to prevent enumeration.
      // The fallback copy-link is shown only when emailSent=false, using the resetUrl built above.
      // For security, we only return emailSent status.
      return { success: true, emailSent };
    }),

  // ─── Public: reset password ────────────────────────────────────────────────────
  resetPassword: publicProcedure
    .input(z.object({ token: z.string(), password: z.string().min(8) }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const [row] = await db
        .select()
        .from(parentUsers)
        .where(
          and(
            eq(parentUsers.resetToken, input.token),
            gt(parentUsers.resetTokenExpiry, new Date())
          )
        )
        .limit(1);

      if (!row) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Reset link is invalid or has expired.",
        });
      }

      const passwordHash = await bcrypt.hash(input.password, 12);
      const sessionToken = makeSessionToken(row.id);

      await db
        .update(parentUsers)
        .set({ passwordHash, resetToken: null, resetTokenExpiry: null, sessionToken })
        .where(eq(parentUsers.id, row.id));

      ctx.res.cookie(PARENT_SESSION_COOKIE, sessionToken, getCookieOptions(ctx.req));
      return { success: true };
    }),
});
