/**
 * Register.tsx — Parent self-registration page.
 * Reached from the assessment result screen after completing the assessment.
 * Pre-fills email from URL query param ?email=... if available.
 * Full TBWR brand: dark bg, Bebas Neue headlines, gold accent, split-panel layout.
 */
import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";

export default function Register() {
  const [, navigate] = useLocation();

  const params = new URLSearchParams(window.location.search);
  const prefillEmail = params.get("email") ?? "";

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState(prefillEmail);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (prefillEmail) setEmail(prefillEmail);
  }, [prefillEmail]);

  const utils = trpc.useUtils();

  const registerMutation = trpc.customAuth.register.useMutation({
    onSuccess: () => {
      utils.customAuth.me.invalidate();
      navigate("/portal");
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
    registerMutation.mutate({ email, password, firstName, lastName });
  };

  const inputCls = "w-full px-4 py-3 text-white text-sm rounded-sm outline-none transition-colors";
  const inputBase: React.CSSProperties = {
    background: "oklch(0.09 0 0)",
    border: "1px solid oklch(0.20 0 0)",
    fontFamily: "Barlow, sans-serif",
  };

  return (
    <div className="min-h-screen flex" style={{ background: "oklch(0.05 0 0)" }}>
      {/* ── Left panel: image + brand ── */}
      <div
        className="hidden lg:flex flex-col justify-between w-1/2 relative overflow-hidden"
        style={{
          backgroundImage: "url(/manus-storage/coach-fistbump_8e2dd8ce.jpg)",
          backgroundSize: "cover",
          backgroundPosition: "center top",
        }}
      >
        <div
          className="absolute inset-0"
          style={{ background: "linear-gradient(to bottom, oklch(0.03 0 0 / 0.65) 0%, oklch(0.03 0 0 / 0.45) 50%, oklch(0.03 0 0 / 0.88) 100%)" }}
        />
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
        <div className="relative z-10 p-10">
          <h2
            className="text-white mb-2"
            style={{ fontFamily: "Bebas Neue, sans-serif", fontSize: "3rem", lineHeight: 1.0 }}
          >
            One Account.<br />
            <span style={{ color: "var(--silver)" }}>Everything You Need.</span>
          </h2>
          <p className="text-[oklch(0.65_0_0)] text-sm" style={{ fontFamily: "Barlow, sans-serif" }}>
            Sign the waiver, add emergency contacts, and pay tuition — all from your parent portal.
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
          <div className="mb-8">
            <h1
              className="text-white mb-2"
              style={{ fontFamily: "Bebas Neue, sans-serif", fontSize: "2.8rem", lineHeight: 1.0 }}
            >
              Create Your Account
            </h1>
            <p className="text-[oklch(0.55_0_0)] text-sm" style={{ fontFamily: "Barlow, sans-serif" }}>
              Set up your parent portal access
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-[oklch(0.65_0_0)] text-xs tracking-widest uppercase" style={{ fontFamily: "Barlow, sans-serif" }}>
                  First Name
                </label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                  autoComplete="given-name"
                  placeholder="Jane"
                  className={inputCls}
                  style={inputBase}
                  onFocus={(e) => (e.target.style.borderColor = "var(--silver)")}
                  onBlur={(e) => (e.target.style.borderColor = "oklch(0.20 0 0)")}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[oklch(0.65_0_0)] text-xs tracking-widest uppercase" style={{ fontFamily: "Barlow, sans-serif" }}>
                  Last Name
                </label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required
                  autoComplete="family-name"
                  placeholder="Smith"
                  className={inputCls}
                  style={inputBase}
                  onFocus={(e) => (e.target.style.borderColor = "var(--silver)")}
                  onBlur={(e) => (e.target.style.borderColor = "oklch(0.20 0 0)")}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[oklch(0.65_0_0)] text-xs tracking-widest uppercase" style={{ fontFamily: "Barlow, sans-serif" }}>
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                placeholder="parent@email.com"
                className={inputCls}
                style={inputBase}
                onFocus={(e) => (e.target.style.borderColor = "var(--silver)")}
                onBlur={(e) => (e.target.style.borderColor = "oklch(0.20 0 0)")}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[oklch(0.65_0_0)] text-xs tracking-widest uppercase" style={{ fontFamily: "Barlow, sans-serif" }}>
                Password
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
              <label className="text-[oklch(0.65_0_0)] text-xs tracking-widest uppercase" style={{ fontFamily: "Barlow, sans-serif" }}>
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
              disabled={registerMutation.isPending}
              className="btn-primary w-full mt-2"
              style={{ opacity: registerMutation.isPending ? 0.6 : 1 }}
            >
              {registerMutation.isPending ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-[oklch(0.45_0_0)] text-sm" style={{ fontFamily: "Barlow, sans-serif" }}>
              Already have an account?{" "}
              <Link href="/login" className="transition-colors" style={{ color: "var(--silver)" }}>
                Sign in
              </Link>
            </p>
          </div>

          <div className="mt-8 pt-6 text-center" style={{ borderTop: "1px solid oklch(0.12 0 0)" }}>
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
