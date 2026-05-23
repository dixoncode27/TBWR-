/**
 * email.ts — Resend email helper
 * Sends transactional emails via Resend API.
 * RESEND_API_KEY must be set in environment variables.
 */

import { Resend } from "resend";

// Lazy initialization — only create client when API key is available
function getResendClient(): Resend | null {
  if (!process.env.RESEND_API_KEY) return null;
  return new Resend(process.env.RESEND_API_KEY);
}

const FROM_ADDRESS = "The Best Wrestler Reno <noreply@tbwreno.com>";

export interface AssessmentConfirmationData {
  parentName: string;
  parentEmail: string;
  athleteName: string;
  placedGroup: string;
  scheduleDays: string;
  scheduleTime: string;
  monthlyPrice: string;
}

/**
 * Send an assessment confirmation email to the parent.
 */
export async function sendAssessmentConfirmation(
  data: AssessmentConfirmationData
): Promise<boolean> {
  if (!process.env.RESEND_API_KEY) {
    console.warn("[Email] RESEND_API_KEY not set — skipping email");
    return false;
  }

  try {
    const client = getResendClient();
    if (!client) return false;
    const { error } = await client.emails.send({
      from: FROM_ADDRESS,
      to: data.parentEmail,
      subject: `Assessment Received — ${data.athleteName} · The Best Wrestler Reno`,
      html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
</head>
<body style="margin:0;padding:0;background:#0a0a0a;font-family:'Barlow',Arial,sans-serif;color:#e0e0e0;">
  <table width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;padding:32px 16px;">
    <tr>
      <td>
        <!-- Header -->
        <div style="border-top:3px solid #c0a060;padding:24px 0 16px;">
          <p style="margin:0;font-size:11px;letter-spacing:0.15em;text-transform:uppercase;color:#888;font-weight:600;">The Best Wrestler Reno</p>
          <h1 style="margin:8px 0 0;font-family:Arial Black,Arial,sans-serif;font-size:2rem;color:#fff;text-transform:uppercase;line-height:1;">Assessment Received</h1>
        </div>

        <!-- Body -->
        <div style="padding:24px 0;">
          <p style="margin:0 0 16px;font-size:1rem;line-height:1.6;color:#ccc;">
            Hi ${data.parentName},
          </p>
          <p style="margin:0 0 24px;font-size:1rem;line-height:1.6;color:#ccc;">
            We received the assessment for <strong style="color:#fff;">${data.athleteName}</strong>. Coach Cody will review it and reach out shortly to confirm their starting group and first practice.
          </p>

          <!-- Placement card -->
          <div style="background:#111;border-left:3px solid #c0a060;padding:20px 24px;margin-bottom:24px;">
            <p style="margin:0 0 4px;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#888;font-weight:600;">Recommended Group</p>
            <p style="margin:0 0 12px;font-size:1.5rem;font-weight:700;color:#fff;text-transform:uppercase;">${data.placedGroup}</p>
            <p style="margin:0 0 4px;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#888;font-weight:600;">Schedule</p>
            <p style="margin:0 0 4px;font-size:0.95rem;color:#ccc;">${data.scheduleDays}</p>
            <p style="margin:0 0 12px;font-size:1.1rem;font-weight:700;color:#c0a060;">${data.scheduleTime}</p>
            <p style="margin:0 0 4px;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#888;font-weight:600;">Monthly Tuition</p>
            <p style="margin:0;font-size:1.1rem;font-weight:700;color:#c0a060;">${data.monthlyPrice}</p>
          </div>

          <!-- Next steps -->
          <p style="margin:0 0 12px;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#888;font-weight:600;">Next Steps</p>
          <ol style="margin:0 0 24px;padding-left:20px;color:#ccc;line-height:1.8;">
            <li>Come to your first practice — no gear required for the first visit</li>
            <li>Wear athletic clothes and bring a water bottle</li>
            <li>Coach Cody will evaluate your athlete's starting point and get them into the right drills</li>
            <li>When your athlete is ready to commit, sign up by paying tuition through the parent portal</li>
          </ol>

          <!-- CTA -->
          <div style="text-align:center;margin:32px 0;">
            <a href="https://tbwreno.com/portal" style="display:inline-block;background:#c0a060;color:#0a0a0a;text-decoration:none;padding:14px 32px;font-size:12px;letter-spacing:0.15em;text-transform:uppercase;font-weight:700;">View My Portal</a>
          </div>

          <p style="margin:0;font-size:0.875rem;color:#666;line-height:1.6;">
            Questions? Call or text Coach Cody at <a href="tel:+17752438187" style="color:#c0a060;text-decoration:none;">(775) 243-8187</a>
          </p>
        </div>

        <!-- Footer -->
        <div style="border-top:1px solid #222;padding-top:16px;">
          <p style="margin:0;font-size:11px;color:#444;letter-spacing:0.08em;">
            THE BEST WRESTLER RENO · 865 DEMING WAY, SPARKS NV 89431
          </p>
        </div>
      </td>
    </tr>
  </table>
</body>
</html>
      `,
    });

    if (error) {
      console.error("[Email] Resend error:", error);
      return false;
    }
    return true;
  } catch (err) {
    console.error("[Email] Failed to send assessment confirmation:", err);
    return false;
  }
}

/**
 * Send a password reset email to a parent.
 */
export async function sendPasswordResetEmail({
  to,
  userName,
  resetUrl,
}: {
  to: string;
  userName: string;
  resetUrl: string;
}): Promise<boolean> {
  if (!process.env.RESEND_API_KEY) {
    console.warn("[Email] RESEND_API_KEY not set — skipping reset email");
    return false;
  }

  try {
    const client = getResendClient();
    if (!client) return false;
    const { error } = await client.emails.send({
      from: FROM_ADDRESS,
      to,
      subject: `Reset your password — The Best Wrestler Reno`,
      html: `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /></head>
<body style="margin:0;padding:0;background:#0a0a0a;font-family:'Barlow',Arial,sans-serif;color:#e0e0e0;">
  <table width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;padding:32px 16px;">
    <tr>
      <td>
        <div style="border-top:3px solid #c0a060;padding:24px 0 16px;">
          <p style="margin:0;font-size:11px;letter-spacing:0.15em;text-transform:uppercase;color:#888;font-weight:600;">The Best Wrestler Reno</p>
          <h1 style="margin:8px 0 0;font-family:Arial Black,Arial,sans-serif;font-size:2rem;color:#fff;text-transform:uppercase;line-height:1;">Reset Password</h1>
        </div>
        <div style="padding:24px 0;">
          <p style="margin:0 0 16px;font-size:1rem;line-height:1.6;color:#ccc;">Hi ${userName},</p>
          <p style="margin:0 0 24px;font-size:1rem;line-height:1.6;color:#ccc;">
            We received a request to reset your parent portal password. Click the button below to choose a new password.
          </p>
          <div style="text-align:center;margin:32px 0;">
            <a href="${resetUrl}" style="display:inline-block;background:#c0a060;color:#0a0a0a;text-decoration:none;padding:14px 32px;font-size:12px;letter-spacing:0.15em;text-transform:uppercase;font-weight:700;">Reset My Password</a>
          </div>
          <p style="margin:0 0 12px;font-size:12px;color:#666;text-align:center;">This link expires in 24 hours. If you didn't request a reset, you can safely ignore this email.</p>
          <p style="margin:16px 0 0;font-size:11px;color:#444;text-align:center;word-break:break-all;">${resetUrl}</p>
          <p style="margin:24px 0 0;font-size:0.875rem;color:#666;line-height:1.6;">
            Questions? Call or text Coach Cody at <a href="tel:+17752438187" style="color:#c0a060;text-decoration:none;">(775) 243-8187</a>
          </p>
        </div>
        <div style="border-top:1px solid #222;padding-top:16px;">
          <p style="margin:0;font-size:11px;color:#444;letter-spacing:0.08em;">THE BEST WRESTLER RENO · 865 DEMING WAY, SPARKS NV 89431</p>
        </div>
      </td>
    </tr>
  </table>
</body>
</html>
      `,
    });

    if (error) {
      console.error("[Email] Resend error:", error);
      return false;
    }
    return true;
  } catch (err) {
    console.error("[Email] Failed to send password reset email:", err);
    return false;
  }
}

/**
 * Send a welcome email when an athlete is marked Active.
 */
export async function sendWelcomeEmail(data: {
  parentName: string;
  parentEmail: string;
  athleteName: string;
  placedGroup: string;
  scheduleDays: string;
  scheduleTime: string;
}): Promise<boolean> {
  if (!process.env.RESEND_API_KEY) {
    console.warn("[Email] RESEND_API_KEY not set — skipping email");
    return false;
  }

  try {
    const client = getResendClient();
    if (!client) return false;
    const { error } = await client.emails.send({
      from: FROM_ADDRESS,
      to: data.parentEmail,
      subject: `Welcome to The Best Wrestler Reno — ${data.athleteName} is officially on the team!`,
      html: `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /></head>
<body style="margin:0;padding:0;background:#0a0a0a;font-family:'Barlow',Arial,sans-serif;color:#e0e0e0;">
  <table width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;padding:32px 16px;">
    <tr>
      <td>
        <div style="border-top:3px solid #c0a060;padding:24px 0 16px;">
          <p style="margin:0;font-size:11px;letter-spacing:0.15em;text-transform:uppercase;color:#888;font-weight:600;">The Best Wrestler Reno</p>
          <h1 style="margin:8px 0 0;font-family:Arial Black,Arial,sans-serif;font-size:2rem;color:#fff;text-transform:uppercase;line-height:1;">Welcome to the Team</h1>
        </div>
        <div style="padding:24px 0;">
          <p style="margin:0 0 16px;font-size:1rem;line-height:1.6;color:#ccc;">Hi ${data.parentName},</p>
          <p style="margin:0 0 24px;font-size:1rem;line-height:1.6;color:#ccc;">
            <strong style="color:#fff;">${data.athleteName}</strong> is officially active on the <strong style="color:#c0a060;">${data.placedGroup}</strong> team. We're excited to have them on the mat.
          </p>
          <div style="background:#111;border-left:3px solid #c0a060;padding:20px 24px;margin-bottom:24px;">
            <p style="margin:0 0 4px;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#888;font-weight:600;">Practice Schedule</p>
            <p style="margin:0 0 4px;font-size:0.95rem;color:#ccc;">${data.scheduleDays}</p>
            <p style="margin:0;font-size:1.1rem;font-weight:700;color:#c0a060;">${data.scheduleTime}</p>
          </div>
          <p style="margin:0 0 12px;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#888;font-weight:600;">What to Bring</p>
          <ul style="margin:0 0 24px;padding-left:20px;color:#ccc;line-height:1.8;">
            <li>Athletic clothes (shorts, t-shirt, or wrestling singlet)</li>
            <li>Water bottle</li>
            <li>Wrestling shoes (optional at first — bare feet are fine)</li>
            <li>Headgear (recommended once committed)</li>
          </ul>
          <p style="margin:0 0 24px;font-size:0.95rem;color:#ccc;line-height:1.6;">
            Join the team communication channel on <strong style="color:#fff;">Band App</strong> to stay up to date on schedule changes, tournaments, and announcements.
          </p>
          <div style="text-align:center;margin:32px 0;">
            <a href="https://tbwreno.com/portal" style="display:inline-block;background:#c0a060;color:#0a0a0a;text-decoration:none;padding:14px 32px;font-size:12px;letter-spacing:0.15em;text-transform:uppercase;font-weight:700;">View My Portal</a>
          </div>
          <p style="margin:0;font-size:0.875rem;color:#666;line-height:1.6;">
            Questions? Call or text Coach Cody at <a href="tel:+17752438187" style="color:#c0a060;text-decoration:none;">(775) 243-8187</a>
          </p>
        </div>
        <div style="border-top:1px solid #222;padding-top:16px;">
          <p style="margin:0;font-size:11px;color:#444;letter-spacing:0.08em;">THE BEST WRESTLER RENO · 865 DEMING WAY, SPARKS NV 89431</p>
        </div>
      </td>
    </tr>
  </table>
</body>
</html>
      `,
    });

    if (error) {
      console.error("[Email] Resend error:", error);
      return false;
    }
    return true;
  } catch (err) {
    console.error("[Email] Failed to send welcome email:", err);
    return false;
  }
}
