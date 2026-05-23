/**
 * Login.tsx — Parent portal sign-in page.
 * Uses custom email/password auth (not Manus OAuth).
 * Full TBWR brand: dark bg, Bebas Neue headlines, gold accent, split-panel layout.
 */
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";

export default function Login() {
  const [, navigate] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [resetResult, setResetResult] = useState<{ emailSent: boolean } | null>(null);

  const utils = trpc.useUtils();

  const loginMutation = trpc.customAuth.login.useMutation({
    onSuccess: () => {
      utils.customAuth.me.invalidate();
      navigate("/portal");
    },
    onError: (err) => setError(err.message),
  });

  const resetMutation = trpc.customAuth.requestReset.useMutation({
    onSuccess: (data) => setResetResult({ emailSent: data.emailSent }),
    onError: (err) => setError(err.message),
  });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    loginMutation.mutate({ email, password });
  };

  const handleForgot = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    resetMutation.mutate({ email: forgotEmail, origin: window.location.origin });
  };

  return (
    <div className="min-h-screen flex" style={{ background: "oklch(0.05 0 0)" }}>
      {/* ── Left panel: image + brand ── */}
      <div
        className="hidden lg:flex flex-col justify-between w-1/2 relative overflow-hidden"
        style={{
          backgroundImage: "url(/manus-storage/gym-interior_7edd679c.jpg)",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        {/* Dark overlay */}
        <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, oklch(0.03 0 0 / 0.7) 0%, oklch(0.03 0 0 / 0.5) 50%, oklch(0.03 0 0 / 0.85) 100%)" }} />

        {/* Top: wordmark */}
        <div className="relative z-10 p-10">
          <Link href="/">
            <div className="flex flex-col leading-none cursor-pointer">
              <span className="text-white font-bold text-sm tracking-widest uppercase" style={{ fontFamily: "Barlow, sans-serif" }}>
                The Best Wrestler
              </span>
              <span className="text-xs tracking-[0.3em] uppercase" style={{ fontFamily: "Barlow, sans-serif", color: "var(--silver)" }}>
                Reno
              </span>
            </div>
          </Link>
        </div>

        {/* Bottom: tagline */}
        <div className="relative z-10 p-10">
          <h2
            className="text-white mb-2"
            style={{ fontFamily: "Bebas Neue, sans-serif", fontSize: "3rem", lineHeight: 1.0 }}
          >
            Your Athlete's<br />
            <span style={{ color: "var(--silver)" }}>Journey Starts Here</span>
          </h2>
          <p className="text-[oklch(0.65_0_0)] text-sm" style={{ fontFamily: "Barlow, sans-serif" }}>
            Track progress, sign paperwork, and manage tuition — all in one place.
          </p>
        </div>
      </div>

      {/* ── Right panel: form ── */}
      <div className="flex-1 flex flex-col justify-center items-center px-6 py-12">
        {/* Mobile wordmark */}
        <div className="lg:hidden mb-8 text-center">
          <Link href="/">
            <div className="flex flex-col leading-none cursor-pointer items-center">
              <span className="text-white font-bold text-sm tracking-widest uppercase" style={{ fontFamily: "Barlow, sans-serif" }}>
                The Best Wrestler
              </span>
              <span className="text-xs tracking-[0.3em] uppercase" style={{ fontFamily: "Barlow, sans-serif", color: "var(--silver)" }}>
                Reno
              </span>
            </div>
          </Link>
        </div>

        <div className="w-full max-w-sm">
          {!showForgot ? (
            <>
              <div className="mb-8">
                <h1
                  className="text-white mb-2"
                  style={{ fontFamily: "Bebas Neue, sans-serif", fontSize: "2.8rem", lineHeight: 1.0 }}
                >
                  Parent Sign In
                </h1>
                <p className="text-[oklch(0.55_0_0)] text-sm" style={{ fontFamily: "Barlow, sans-serif" }}>
                  Access your athlete's portal
                </p>
              </div>

              <form onSubmit={handleLogin} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[oklch(0.65_0_0)] text-xs tracking-widest uppercase" style={{ fontFamily: "Barlow, sans-serif" }}>
                    Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="parent@email.com"
                    className="w-full px-4 py-3 text-white text-sm rounded-sm outline-none transition-colors"
                    style={{
                      background: "oklch(0.09 0 0)",
                      border: "1px solid oklch(0.20 0 0)",
                      fontFamily: "Barlow, sans-serif",
                    }}
                    onFocus={(e) => (e.target.style.borderColor = "var(--silver)")}
                    onBlur={(e) => (e.target.style.borderColor = "oklch(0.20 0 0)")}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-[oklch(0.65_0_0)] text-xs tracking-widest uppercase" style={{ fontFamily: "Barlow, sans-serif" }}>
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => { setShowForgot(true); setError(""); setForgotEmail(email); }}
                      className="text-xs transition-colors"
                      style={{ color: "var(--silver)", fontFamily: "Barlow, sans-serif" }}
                    >
                      Forgot password?
                    </button>
                  </div>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="••••••••"
                    className="w-full px-4 py-3 text-white text-sm rounded-sm outline-none transition-colors"
                    style={{
                      background: "oklch(0.09 0 0)",
                      border: "1px solid oklch(0.20 0 0)",
                      fontFamily: "Barlow, sans-serif",
                    }}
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
                  disabled={loginMutation.isPending}
                  className="btn-primary w-full mt-2"
                  style={{ opacity: loginMutation.isPending ? 0.6 : 1 }}
                >
                  {loginMutation.isPending ? "Signing In..." : "Sign In"}
                </button>
              </form>

              <div className="mt-6 text-center">
                <p className="text-[oklch(0.45_0_0)] text-sm" style={{ fontFamily: "Barlow, sans-serif" }}>
                  Don't have an account?{" "}
                  <Link href="/register" className="transition-colors" style={{ color: "var(--silver)" }}>
                    Create one
                  </Link>
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="mb-8">
                <h1
                  className="text-white mb-2"
                  style={{ fontFamily: "Bebas Neue, sans-serif", fontSize: "2.8rem", lineHeight: 1.0 }}
                >
                  Reset Password
                </h1>
                <p className="text-[oklch(0.55_0_0)] text-sm" style={{ fontFamily: "Barlow, sans-serif" }}>
                  We'll send a reset link to your email
                </p>
              </div>

              {resetResult ? (
                <div className="text-center">
                  <div
                    className="w-14 h-14 mx-auto mb-5 flex items-center justify-center rounded-sm"
                    style={{ background: "oklch(0.12 0 0)", border: "1px solid oklch(0.20 0 0)" }}
                  >
                    <svg width="22" height="18" viewBox="0 0 22 18" fill="none">
                      <path d="M1 9L7 15L21 1" stroke="var(--silver)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <p className="text-white text-sm mb-1" style={{ fontFamily: "Barlow, sans-serif", fontWeight: 600 }}>
                    {resetResult.emailSent ? "Check your inbox" : "If that email exists, a link is on its way"}
                  </p>
                  <p className="text-[oklch(0.45_0_0)] text-xs mb-6" style={{ fontFamily: "Barlow, sans-serif" }}>
                    Follow the link in the email to set a new password.
                  </p>
                  <button
                    onClick={() => { setShowForgot(false); setResetResult(null); setError(""); }}
                    className="text-xs tracking-widest uppercase transition-colors"
                    style={{ color: "var(--silver)", fontFamily: "Barlow, sans-serif" }}
                  >
                    ← Back to Sign In
                  </button>
                </div>
              ) : (
                <form onSubmit={handleForgot} className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[oklch(0.65_0_0)] text-xs tracking-widest uppercase" style={{ fontFamily: "Barlow, sans-serif" }}>
                      Email
                    </label>
                    <input
                      type="email"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      required
                      placeholder="parent@email.com"
                      className="w-full px-4 py-3 text-white text-sm rounded-sm outline-none transition-colors"
                      style={{
                        background: "oklch(0.09 0 0)",
                        border: "1px solid oklch(0.20 0 0)",
                        fontFamily: "Barlow, sans-serif",
                      }}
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
                    {resetMutation.isPending ? "Sending..." : "Send Reset Link"}
                  </button>

                  <button
                    type="button"
                    onClick={() => { setShowForgot(false); setError(""); }}
                    className="text-xs tracking-widest uppercase transition-colors text-center mt-1"
                    style={{ color: "oklch(0.45 0 0)", fontFamily: "Barlow, sans-serif" }}
                  >
                    ← Back to Sign In
                  </button>
                </form>
              )}
            </>
          )}

          {/* Back to site */}
          <div className="mt-10 pt-6 text-center" style={{ borderTop: "1px solid oklch(0.12 0 0)" }}>
            <Link
              href="/"
              className="text-xs tracking-widest uppercase transition-colors"
              style={{ color: "oklch(0.35 0 0)", fontFamily: "Barlow, sans-serif" }}
            >
              ← Back to tbwreno.com
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
