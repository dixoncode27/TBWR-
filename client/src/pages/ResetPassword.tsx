/**
 * ResetPassword.tsx — Password reset page.
 * Token is read from URL query param ?token=...
 * On success, the user is logged in and redirected to /portal.
 * Full TBWR brand: dark bg, Bebas Neue headlines, gold accent.
 */
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";

export default function ResetPassword() {
  const [, navigate] = useLocation();

  const params = new URLSearchParams(window.location.search);
  const token = params.get("token") ?? "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const utils = trpc.useUtils();

  const resetMutation = trpc.customAuth.resetPassword.useMutation({
    onSuccess: () => {
      utils.customAuth.me.invalidate();
      setSuccess(true);
      setTimeout(() => navigate("/portal"), 2000);
    },
    onError: (err) => setError(err.message),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (!token) {
      setError("Invalid reset link. Please request a new one.");
      return;
    }
    resetMutation.mutate({ token, password });
  };

  const inputCls = "w-full px-4 py-3 text-white text-sm rounded-sm outline-none transition-colors";
  const inputBase: React.CSSProperties = {
    background: "oklch(0.09 0 0)",
    border: "1px solid oklch(0.20 0 0)",
    fontFamily: "Barlow, sans-serif",
  };

  return (
    <div
      className="min-h-screen flex flex-col justify-center items-center px-6 py-12"
      style={{ background: "oklch(0.05 0 0)" }}
    >
      {/* Wordmark */}
      <div className="mb-10 text-center">
        <Link href="/">
          <div className="flex flex-col leading-none cursor-pointer items-center">
            <span
              className="text-white font-bold text-sm tracking-widest uppercase"
              style={{ fontFamily: "Barlow, sans-serif" }}
            >
              The Best Wrestler
            </span>
            <span
              className="text-xs tracking-[0.3em] uppercase"
              style={{ fontFamily: "Barlow, sans-serif", color: "var(--silver)" }}
            >
              Reno
            </span>
          </div>
        </Link>
      </div>

      <div className="w-full max-w-sm">
        <div className="mb-8">
          <h1
            className="text-white mb-2"
            style={{ fontFamily: "Bebas Neue, sans-serif", fontSize: "2.8rem", lineHeight: 1.0 }}
          >
            Set New Password
          </h1>
          <p className="text-[oklch(0.55_0_0)] text-sm" style={{ fontFamily: "Barlow, sans-serif" }}>
            Choose a new password for your parent portal account
          </p>
        </div>

        {success ? (
          <div className="text-center py-8">
            <div
              className="w-14 h-14 mx-auto mb-5 flex items-center justify-center rounded-sm"
              style={{ background: "oklch(0.12 0 0)", border: "1px solid oklch(0.20 0 0)" }}
            >
              <svg width="22" height="18" viewBox="0 0 22 18" fill="none">
                <path d="M1 9L7 15L21 1" stroke="var(--silver)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <p className="text-white text-sm mb-1" style={{ fontFamily: "Barlow, sans-serif", fontWeight: 600 }}>
              Password updated!
            </p>
            <p className="text-[oklch(0.45_0_0)] text-xs" style={{ fontFamily: "Barlow, sans-serif" }}>
              Redirecting you to your portal...
            </p>
          </div>
        ) : !token ? (
          <div
            className="rounded-sm p-4 mb-4"
            style={{ background: "oklch(0.10 0.02 20)", border: "1px solid oklch(0.25 0.05 20)" }}
          >
            <p className="text-red-400 text-sm mb-3" style={{ fontFamily: "Barlow, sans-serif" }}>
              Invalid or missing reset token.
            </p>
            <Link
              href="/login"
              className="text-xs tracking-widest uppercase transition-colors"
              style={{ color: "var(--silver)", fontFamily: "Barlow, sans-serif" }}
            >
              Request a new reset link →
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                className="text-[oklch(0.65_0_0)] text-xs tracking-widest uppercase"
                style={{ fontFamily: "Barlow, sans-serif" }}
              >
                New Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="new-password"
                placeholder="At least 8 characters"
                className={inputCls}
                style={inputBase}
                onFocus={(e) => (e.target.style.borderColor = "var(--silver)")}
                onBlur={(e) => (e.target.style.borderColor = "oklch(0.20 0 0)")}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                className="text-[oklch(0.65_0_0)] text-xs tracking-widest uppercase"
                style={{ fontFamily: "Barlow, sans-serif" }}
              >
                Confirm Password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                autoComplete="new-password"
                placeholder="••••••••"
                className={inputCls}
                style={inputBase}
                onFocus={(e) => (e.target.style.borderColor = "var(--silver)")}
                onBlur={(e) => (e.target.style.borderColor = "oklch(0.20 0 0)")}
              />
            </div>

            {error && (
              <p className="text-red-400 text-sm" style={{ fontFamily: "Barlow, sans-serif" }}>
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={resetMutation.isPending}
              className="btn-primary w-full mt-2"
              style={{ opacity: resetMutation.isPending ? 0.6 : 1 }}
            >
              {resetMutation.isPending ? "Updating..." : "Set New Password"}
            </button>
          </form>
        )}

        <div className="mt-8 pt-6 text-center flex flex-col gap-3" style={{ borderTop: "1px solid oklch(0.12 0 0)" }}>
          <Link
            href="/login"
            className="text-xs tracking-widest uppercase transition-colors"
            style={{ color: "oklch(0.45 0 0)", fontFamily: "Barlow, sans-serif" }}
          >
            ← Back to Sign In
          </Link>
          <Link
            href="/"
            className="text-xs tracking-widest uppercase transition-colors"
            style={{ color: "oklch(0.30 0 0)", fontFamily: "Barlow, sans-serif" }}
          >
            ← Back to tbwreno.com
          </Link>
        </div>
      </div>
    </div>
  );
}
