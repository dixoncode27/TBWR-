/**
 * stripeWebhook.ts — Stripe webhook handler
 * Registered at POST /api/stripe/webhook with raw body parsing.
 * Verifies signature, handles checkout.session.completed to mark payments as paid.
 */
import { Express, Request, Response } from "express";
import Stripe from "stripe";
import { eq } from "drizzle-orm";
import { getDb } from "./db";
import { payments } from "../drizzle/schema";

export function registerStripeWebhook(app: Express) {
  // MUST use express.raw before express.json for webhook signature verification
  app.post(
    "/api/stripe/webhook",
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (req: any, res: Response, next: any) => {
      // Buffer the raw body for signature verification
      let rawBody = "";
      req.setEncoding("utf8");
      req.on("data", (chunk: string) => { rawBody += chunk; });
      req.on("end", () => {
        req.rawBody = rawBody;
        next();
      });
    },
    async (req: Request & { rawBody?: string }, res: Response) => {
      const sig = req.headers["stripe-signature"];
      const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

      if (!webhookSecret) {
        console.error("[Webhook] STRIPE_WEBHOOK_SECRET not configured");
        return res.status(500).json({ error: "Webhook secret not configured" });
      }

      let event: Stripe.Event;

      try {
        const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
          apiVersion: "2026-04-22.dahlia",
        });
        event = stripe.webhooks.constructEvent(
          req.rawBody ?? "",
          sig as string,
          webhookSecret
        );
      } catch (err) {
        console.error("[Webhook] Signature verification failed:", err);
        return res.status(400).json({ error: "Webhook signature verification failed" });
      }

      // Handle test events
      if (event.id.startsWith("evt_test_")) {
        console.log("[Webhook] Test event detected, returning verification response");
        return res.json({ verified: true });
      }

      console.log(`[Webhook] Received event: ${event.type} (${event.id})`);

      if (event.type === "checkout.session.completed") {
        const session = event.data.object as Stripe.Checkout.Session;
        try {
          const db = await getDb();
          if (db) {
            await db
              .update(payments)
              .set({
                status: "paid",
                stripePaymentIntentId: typeof session.payment_intent === "string"
                  ? session.payment_intent
                  : null,
              })
              .where(eq(payments.stripeSessionId, session.id));
            console.log(`[Webhook] Payment marked as paid for session: ${session.id}`);
          }
        } catch (err) {
          console.error("[Webhook] Failed to update payment record:", err);
        }
      }

      return res.json({ received: true });
    }
  );
}
