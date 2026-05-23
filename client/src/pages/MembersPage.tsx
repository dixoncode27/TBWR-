/**
 * MembersPage.tsx — The Best Wrestler Reno
 * Dedicated /members page: What to Bring, Parent Expectations, Communication
 */
import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { getLoginUrl } from "@/const";
import { toast } from "sonner";

// ─── Scroll Reveal ────────────────────────────────────────────────────────────
function Reveal({
  children,
  className = "",
  stagger = false,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  stagger?: boolean;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setTimeout(() => el.classList.add("visible"), delay);
          }
        });
      },
      { threshold: 0.12 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [delay]);
  return (
    <div
      ref={ref}
      className={`${stagger ? "stagger-children" : "reveal"} ${className}`}
    >
      {children}
    </div>
  );
}

// ─── Nav ──────────────────────────────────────────────────────────────────────
function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [, setLocation] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const logoutMutation = trpc.auth.logout.useMutation({
    onSuccess: () => {
      toast.success("Signed out successfully");
      window.location.href = "/";
    },
  });

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-[oklch(0.05_0_0)/95] backdrop-blur-sm border-b border-[oklch(0.15_0_0)]"
          : "bg-[oklch(0.05_0_0)]"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <button onClick={() => setLocation("/")} className="flex flex-col leading-none">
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
          </button>
          <div className="flex items-center gap-6">
            {[
              ["Programs", "/programs"],
              ["Schedule", "/programs#schedule"],
            ].map(([label, path]) => (
              <button
                key={label}
                onClick={() => setLocation(path)}
                className="hidden md:block text-[oklch(0.65_0_0)] hover:text-white text-xs tracking-widest uppercase transition-colors duration-200"
                style={{ fontFamily: "Barlow, sans-serif", fontWeight: 500 }}
              >
                {label}
              </button>
            ))}
            {isAuthenticated ? (
              <>
                <button
                  onClick={() => setLocation("/portal")}
                  className="hidden md:block text-[oklch(0.65_0_0)] hover:text-white text-xs tracking-widest uppercase transition-colors duration-200"
                  style={{ fontFamily: "Barlow, sans-serif", fontWeight: 500 }}
                >
                  My Portal
                </button>
                <button
                  onClick={() => logoutMutation.mutate()}
                  disabled={logoutMutation.isPending}
                  className="hidden md:block text-[oklch(0.45_0_0)] hover:text-white text-xs tracking-widest uppercase transition-colors duration-200"
                  style={{ fontFamily: "Barlow, sans-serif", fontWeight: 500 }}
                >
                  {logoutMutation.isPending ? "..." : "Sign Out"}
                </button>
              </>
            ) : (
              <button
                onClick={() => { window.location.href = getLoginUrl(); }}
                className="hidden md:block text-[oklch(0.65_0_0)] hover:text-white text-xs tracking-widest uppercase transition-colors duration-200"
                style={{ fontFamily: "Barlow, sans-serif", fontWeight: 500 }}
              >
                Sign In
              </button>
            )}
            <button
              onClick={() => setLocation("/assessment")}
              className="btn-primary text-xs px-5 py-2.5"
            >
              Start Your Athlete's Assessment
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

// ─── Hero ─────────────────────────────────────────────────────────────────────
function Hero() {
  return (
    <section
      className="pt-32 pb-16"
      style={{ background: "oklch(0.05 0 0)" }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <p className="section-label mb-4">Member Information</p>
          <h1
            className="text-white mb-4"
            style={{
              fontFamily: "Bebas Neue, sans-serif",
              fontSize: "clamp(3rem, 7vw, 5.5rem)",
              lineHeight: 1.0,
            }}
          >
            Before You
            <br />
            <span style={{ color: "var(--silver)" }}>Come In</span>
          </h1>
          <p
            className="text-[oklch(0.55_0_0)] max-w-md"
            style={{ fontFamily: "Barlow, sans-serif", lineHeight: 1.6, fontSize: "1.0625rem" }}
          >
            Read this before your first visit. It covers what to bring, what we expect from parents, and how we communicate.
          </p>
        </Reveal>
      </div>
    </section>
  );
}

// ─── Member Info Cards ────────────────────────────────────────────────────────
function MemberInfo() {
  return (
    <section className="py-16" style={{ background: "oklch(0.07 0 0)" }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal stagger>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-[oklch(0.13_0_0)]">
            {[
              {
                title: "What to Bring",
                items: [
                  "Athletic shorts or compression pants",
                  "Clean t-shirt or rash guard",
                  "Wrestling shoes — bare feet are fine for the first visit",
                  "Water bottle",
                  "Readiness to work. That is the only requirement.",
                ],
              },
              {
                title: "Parent Expectations",
                items: [
                  "Be on time. Practice starts when it starts.",
                  "Let us coach. Your job is to support from the sideline.",
                  "Trust the process. Results take time.",
                  "Communicate directly with Coach Cody — no middlemen.",
                  "This is a commitment. Treat it like one.",
                ],
              },
              {
                title: "Communication",
                items: [
                  "All team communication through the Band app",
                  "Schedule changes posted at least 24 hours ahead",
                  "Questions go directly to Coach Cody via text or Band",
                  "Emergency contact information required on file",
                  "Regular check-ins on athlete progress and development",
                ],
              },
            ].map((col) => (
              <div key={col.title} className="bg-[oklch(0.07_0_0)] p-8">
                <h3
                  className="text-white mb-6"
                  style={{
                    fontFamily: "Barlow, sans-serif",
                    fontWeight: 700,
                    fontSize: "1rem",
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                  }}
                >
                  {col.title}
                </h3>
                <ul className="space-y-3">
                  {col.items.map((item, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span
                        className="mt-2 flex-shrink-0 w-1 h-1 rounded-full"
                        style={{ background: "var(--silver)" }}
                      />
                      <span
                        className="text-[oklch(0.60_0_0)]"
                        style={{
                          fontFamily: "Barlow, sans-serif",
                          lineHeight: 1.6,
                          fontSize: "0.9375rem",
                        }}
                      >
                        {item}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

// ─── Band App CTA ─────────────────────────────────────────────────────────────
function BandCTA() {
  const [, setLocation] = useLocation();
  const { isAuthenticated } = useAuth();
  return (
    <section className="py-20" style={{ background: "oklch(0.05 0 0)" }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div
            className="p-10 md:p-14"
            style={{
              background: "oklch(0.08 0 0)",
              border: "1px solid oklch(0.13 0 0)",
              borderTop: "3px solid oklch(0.55 0.18 145)",
            }}
          >
            {/* Header row with Band logo */}
            <div className="flex items-center gap-4 mb-6">
              <img
                src="/manus-storage/band-logo_242bb45d.jpg"
                alt="Band app"
                className="w-12 h-12 rounded-xl flex-shrink-0"
                style={{ border: "1px solid oklch(0.18 0 0)" }}
              />
              <div>
                <p className="section-label">Stay Connected</p>
                <h2
                  className="text-white"
                  style={{
                    fontFamily: "Bebas Neue, sans-serif",
                    fontSize: "clamp(1.8rem, 3.5vw, 3rem)",
                    lineHeight: 1.0,
                  }}
                >
                  All Updates Go Through{" "}
                  <span style={{ color: "oklch(0.65 0.18 145)" }}>Band</span>
                </h2>
              </div>
            </div>

            {/* Two-column layout: explanation + QR code */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
              {/* Left: What is Band + feature list */}
              <div className="md:col-span-2 space-y-5">
                <p
                  className="text-[oklch(0.68_0_0)]"
                  style={{ fontFamily: "Barlow, sans-serif", lineHeight: 1.7, fontSize: "1rem" }}
                >
                  <strong className="text-white">Band is a free group communication app</strong> — think of it as a private team feed for TBWR families. It is where Coach Cody posts everything: schedule changes, practice reminders, tournament announcements, and team photos.
                </p>
                <p
                  className="text-[oklch(0.68_0_0)]"
                  style={{ fontFamily: "Barlow, sans-serif", lineHeight: 1.7, fontSize: "1rem" }}
                >
                  Download it on iOS or Android, then join the team group using the invite link below before your first practice. You will not miss a thing.
                </p>
                {/* Feature list */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {[
                    { icon: "📅", label: "Practice schedule updates" },
                    { icon: "🏆", label: "Tournament announcements" },
                    { icon: "📸", label: "Team photos and highlights" },
                    { icon: "💬", label: "Direct message Coach Cody" },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center gap-3 px-4 py-3"
                      style={{ background: "oklch(0.11 0 0)", border: "1px solid oklch(0.17 0 0)" }}
                    >
                      <span className="text-lg flex-shrink-0">{item.icon}</span>
                      <span
                        className="text-sm"
                        style={{ fontFamily: "Barlow, sans-serif", color: "oklch(0.65 0 0)" }}
                      >
                        {item.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: QR code */}
              <div className="flex flex-col items-center justify-start gap-3">
                <div
                  className="p-3"
                  style={{ background: "oklch(0.12 0 0)", border: "1px solid oklch(0.20 0 0)" }}
                >
                  <img
                    src="/manus-storage/band-qr_b968f1ce.png"
                    alt="Scan to join TBWR on Band"
                    className="w-32 h-32"
                    style={{ imageRendering: "pixelated" }}
                  />
                </div>
                <p
                  className="text-xs text-center tracking-widest uppercase"
                  style={{ fontFamily: "Barlow, sans-serif", color: "oklch(0.40 0 0)" }}
                >
                  Scan to join
                </p>
                <p
                  className="text-xs text-center"
                  style={{ fontFamily: "Barlow, sans-serif", color: "oklch(0.32 0 0)" }}
                >
                  or use the link below
                </p>
              </div>
            </div>

            {/* Auth-gated Band invite link */}
            {isAuthenticated ? (
              <div
                className="mb-8 p-5 inline-flex flex-col gap-2"
                style={{
                  background: "oklch(0.11 0 0)",
                  border: "1px solid oklch(0.55 0.18 145)",
                  borderLeft: "3px solid oklch(0.55 0.18 145)",
                }}
              >
                <p
                  className="text-xs tracking-widest uppercase"
                  style={{ fontFamily: "Barlow, sans-serif", color: "oklch(0.45 0 0)" }}
                >
                  Team Invite Link
                </p>
                <a
                  href="https://band.us/n/aca3b3m30cu1T"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold transition-colors duration-200 hover:opacity-80"
                  style={{
                    fontFamily: "Barlow, sans-serif",
                    color: "oklch(0.65 0.18 145)",
                    fontSize: "0.95rem",
                  }}
                >
                  Join The Best Wrestler — Nevada on Band →
                </a>
              </div>
            ) : (
              <div
                className="mb-8 p-5 inline-flex flex-col gap-2"
                style={{
                  background: "oklch(0.08 0 0)",
                  border: "1px solid oklch(0.15 0 0)",
                }}
              >
                <p
                  className="text-sm"
                  style={{ fontFamily: "Barlow, sans-serif", color: "oklch(0.65 0 0)" }}
                >
                  Sign in to your parent portal to access the private team invite link.
                </p>
                <a
                  href="/login"
                  className="font-semibold transition-colors duration-200 hover:opacity-80"
                  style={{ fontFamily: "Barlow, sans-serif", color: "var(--silver)", fontSize: "0.9rem" }}
                >
                  Sign in to view →
                </a>
              </div>
            )}
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={() => setLocation("/assessment")}
                className="btn-primary"
              >
                Start Your Athlete's Assessment
              </button>
              <button
                onClick={() => setLocation("/")}
                className="btn-outline"
              >
                Back to Home
              </button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

// ─── Footer ───────────────────────────────────────────────────────────────────
function Footer() {
  const [, setLocation] = useLocation();
  return (
    <footer
      className="py-10 border-t"
      style={{
        background: "oklch(0.04 0 0)",
        borderColor: "oklch(0.10 0 0)",
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <button onClick={() => setLocation("/")} className="flex flex-col items-start">
          <span
            className="text-white font-bold text-sm tracking-widest uppercase"
            style={{ fontFamily: "Barlow, sans-serif" }}
          >
            The Best Wrestler
          </span>
          <span
            className="text-xs tracking-[0.3em] uppercase"
            style={{ fontFamily: "Barlow, sans-serif", color: "var(--silver-dim)" }}
          >
            Reno
          </span>
        </button>
        <div className="flex flex-col items-center gap-1 text-center">
          <p
            className="text-xs tracking-widest uppercase"
            style={{ fontFamily: "Barlow, sans-serif", color: "oklch(0.30 0 0)" }}
          >
            Coach Cody ·{" "}
            <a href="tel:+19092439107" style={{ color: "oklch(0.35 0 0)" }}>
              (909) 243-9107
            </a>{" "}
            · Be The Best
          </p>
          <a
            href="https://maps.google.com/?q=865+Deming+Way+Sparks+NV+89431"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs tracking-widest uppercase transition-colors duration-200 hover:text-white"
            style={{ fontFamily: "Barlow, sans-serif", color: "oklch(0.25 0 0)", letterSpacing: "0.06em" }}
          >
            865 Deming Way · Sparks, NV 89431
          </a>
        </div>
      </div>
    </footer>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function MembersPage() {
  return (
    <div className="min-h-screen flex flex-col" style={{ background: "oklch(0.05 0 0)" }}>
      <Nav />
      <div className="flex-1">
        <Hero />
        <MemberInfo />
        <BandCTA />
      </div>
      <Footer />
    </div>
  );
}
