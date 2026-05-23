import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import { parse as parseCookieHeader } from "cookie";
import { eq } from "drizzle-orm";
import type { User } from "../../drizzle/schema";
import { parentUsers } from "../../drizzle/schema";
import { getDb } from "../db";
import { sdk } from "./sdk";

// Session cookie name — must match the name used in customAuth.ts
const PARENT_SESSION_COOKIE = "tbwr_parent_session";

export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  user: User | null;
  /** Set when the request is authenticated via custom parent session (not Manus OAuth) */
  customUserId?: number;
};

function getParentSessionCookie(req: any): string | undefined {
  const raw = req.headers?.cookie as string | undefined;
  if (!raw) return undefined;
  return parseCookieHeader(raw)[PARENT_SESSION_COOKIE];
}

function parseParentSessionToken(
  token: string
): { userId: number; raw: string } | null {
  const colonIdx = token.indexOf(":");
  if (colonIdx < 1) return null;
  const id = parseInt(token.slice(0, colonIdx));
  if (isNaN(id)) return null;
  return { userId: id, raw: token };
}

export async function createContext(
  opts: CreateExpressContextOptions
): Promise<TrpcContext> {
  let user: User | null = null;

  // 1. Try Manus OAuth session first (coach/admin)
  try {
    user = await sdk.authenticateRequest(opts.req);
  } catch {
    user = null;
  }

  // 2. If no Manus session, try custom parent session cookie
  if (!user) {
    const cookie = getParentSessionCookie(opts.req);
    if (cookie) {
      const parsed = parseParentSessionToken(cookie);
      if (parsed) {
        try {
          const db = await getDb();
          if (db) {
            const [row] = await db
              .select({
                id: parentUsers.id,
                sessionToken: parentUsers.sessionToken,
                firstName: parentUsers.firstName,
                lastName: parentUsers.lastName,
                email: parentUsers.email,
                avatarUrl: parentUsers.avatarUrl,
              })
              .from(parentUsers)
              .where(eq(parentUsers.id, parsed.userId))
              .limit(1);

            // Validate the FULL token against the stored value (prevents cookie forgery)
            if (row && row.sessionToken === parsed.raw) {
              // Synthesize a User-compatible object so protectedProcedure passes
              // Custom users get role:'user' — adminProcedure still rejects them
              user = {
                id: -parsed.userId, // negative to avoid collision with real users table IDs
                openId: `custom:${parsed.userId}`,
                name: `${row.firstName} ${row.lastName}`,
                email: row.email ?? null,
                loginMethod: "custom_session",
                role: "user",
                avatarUrl: row.avatarUrl ?? null,
                createdAt: new Date(),
                updatedAt: new Date(),
                lastSignedIn: new Date(),
              } as User;

              return {
                req: opts.req,
                res: opts.res,
                user,
                customUserId: parsed.userId,
              };
            }
          }
        } catch {
          // Session validation failed — continue as unauthenticated
        }
      }
    }
  }

  return { req: opts.req, res: opts.res, user };
}
