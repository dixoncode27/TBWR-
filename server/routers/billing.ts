/**
 * billing.ts — Stripe billing procedures
 * - createCheckout: creates a Stripe Checkout session for the correct product
 * - paymentHistory: returns the logged-in user's payment records
 */
import Stripe from "stripe";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { protectedProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { payments, athleteProfiles } from "../../drizzle/schema";

// ─── Product catalog ──────────────────────────────────────────────────────────
export const PRODUCTS = {
  // Monthly memberships — price per group
  "Little Champs": {
    amountCents: 12000,
    label: "Little Champs Monthly Tuition",
    description: "Up to 3x/week · Mon & Thu 5:30–6:15 PM + Fri Open Mat",
    mode: "payment" as const,
  },
  "World Team": {
    amountCents: 16000,
    label: "World Team Monthly Tuition",
    description: "Up to 4x/week · Mon–Thu 6:15–7:45 PM + Fri Open Mat",
    mode: "payment" as const,
  },
  "Future Olympians": {
    amountCents: 24900,
    label: "Future Olympians Monthly Tuition",
    description: "Up to 5x/week · Mon–Thu 6:15–7:45 PM + Fri Open Mat",
    mode: "payment" as const,
  },
  "Competition Team": {
    amountCents: 5000,
    label: "Competition Team Add-On",
    description: "Monthly competition team add-on",
    mode: "payment" as const,
  },
  // One-time purchases
  "Premium Assessment": {
    amountCents: 12500,
    label: "Premium 1:1 Assessment with Coach Cody",
    description: "Private 1:1 assessment session with Coach Cody",
    mode: "payment" as const,
  },
  "Drop-In": {
    amountCents: 2000,
    label: "Drop-In Practice (Non-Member)",
    description: "Single practice session for non-members",
    mode: "payment" as const,
  },
  "Private Training": {
    amountCents: 10000,
    label: "1:1 Private Training (45–60 min)",
    description: "Private training session with Coach Cody",
    mode: "payment" as const,
  },
} as const;

export type ProductKey = keyof typeof PRODUCTS;

function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY is not configured.");
  return new Stripe(key, { apiVersion: "2026-04-22.dahlia" });
}

export const billingRouter = router({
  /**
   * Creates a Stripe Checkout session for the requested product.
   * Defaults to the athlete's group tuition if no productKey is specified.
   */
  createCheckout: protectedProcedure
    .input(
      z.object({
        athleteProfileId: z.number().int().optional(),
        productKey: z.string().optional(), // if omitted, uses athlete's group
      })
    )
    .mutation(async ({ ctx, input }) => {
      const stripe = getStripe();
      const origin =
        ctx.req.headers.origin ??
        ctx.req.headers.referer ??
        "https://tbwreno.com";

      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Resolve athlete name and group
      let athleteName = "Athlete";
      let athleteGroup = "World Team";
      if (input.athleteProfileId) {
        const [profile] = await db
          .select({
            athleteName: athleteProfiles.athleteName,
            placedGroup: athleteProfiles.placedGroup,
          })
          .from(athleteProfiles)
          .where(eq(athleteProfiles.id, input.athleteProfileId))
          .limit(1);
        if (profile) {
          athleteName = profile.athleteName;
          if (profile.placedGroup) athleteGroup = profile.placedGroup;
        }
      }

      // Determine product
      const productKey = (input.productKey ?? athleteGroup) as ProductKey;
      const product = PRODUCTS[productKey] ?? PRODUCTS["World Team"];

      const session = await stripe.checkout.sessions.create({
        mode: product.mode,
        payment_method_types: ["card"],
        line_items: [
          {
            price_data: {
              currency: "usd",
              unit_amount: product.amountCents,
              product_data: {
                name: product.label,
                description:
                  productKey === athleteGroup
                    ? `${product.description} — ${athleteName}`
                    : product.description,
              },
            },
            quantity: 1,
          },
        ],
        customer_email: ctx.user.email ?? undefined,
        client_reference_id: ctx.user.id.toString(),
        metadata: {
          user_id: ctx.user.id.toString(),
          athlete_profile_id: input.athleteProfileId?.toString() ?? "",
          product_key: productKey,
          customer_email: ctx.user.email ?? "",
          customer_name: ctx.user.name ?? "",
        },
        allow_promotion_codes: true,
        success_url: `${origin}/portal?payment=success`,
        cancel_url: `${origin}/portal?payment=cancelled`,
      });

      // Record the pending payment
      // For custom auth parents (ctx.customUserId set), userId is null (no FK to users table)
      const paymentUserId = ctx.customUserId ? null : ctx.user.id;
      await db.insert(payments).values({
        userId: paymentUserId,
        athleteProfileId: input.athleteProfileId ?? null,
        stripeSessionId: session.id,
        amountCents: product.amountCents,
        currency: "usd",
        status: "pending",
        description: `${product.label}${athleteName !== "Athlete" ? ` — ${athleteName}` : ""}`,
      });

      return { url: session.url! };
    }),

  /**
   * Returns the logged-in user's payment history.
   */
  paymentHistory: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return [];
    if (ctx.customUserId) {
      const { parentUsers: pu } = await import("../../drizzle/schema");
      const [parentRow] = await db
        .select({ athleteProfileId: pu.athleteProfileId })
        .from(pu)
        .where(eq(pu.id, ctx.customUserId))
        .limit(1);
      if (!(parentRow && parentRow.athleteProfileId)) return [];
      return db
        .select()
        .from(payments)
        .where(eq(payments.athleteProfileId, parentRow.athleteProfileId))
        .orderBy(payments.createdAt);
    }
    return db
      .select()
      .from(payments)
      .where(eq(payments.userId, ctx.user.id))
      .orderBy(payments.createdAt);
  }),
});
