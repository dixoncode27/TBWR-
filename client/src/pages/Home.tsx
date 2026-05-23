/**
 * Home.tsx — The Best Wrestler Reno
 * Design: High-Performance Athletic Brand
 * Black bg | White text | Silver accents | Bebas Neue display | Barlow body
 * Sections: Nav, Hero, EmotionalHook, Differentiation, WhatWeBuild,
 *           HowItWorks, Authority, FinalCTA, Footer
 *
 * Full schedule + program details live on /programs page.
 */

import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import Assessment from "@/components/Assessment";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

// ─── Scroll Reveal Wrapper ───────────────────────────────────────────────────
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

// ─── Nav ─────────────────────────────────────────────────────────────────────
function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [, setLocation] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const logoutMutation = trpc.auth.logout.useMutation({
    onSuccess: () => {
      toast.success("Signed out successfully");
      window.location.href = "/";
    },
  });
  useEffect(() => {
    const handler = () => {
      setScrolled(window.scrollY > 40);
      if (window.scrollY > 80 && menuOpen) setMenuOpen(false);
    };
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, [menuOpen]);

  const scrollTo = (id: string) => {
    setMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-[oklch(0.05_0_0)/95] backdrop-blur-sm border-b border-[oklch(0.15_0_0)]"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex flex-col leading-none">
            <span
              className="text-white font-bold text-sm tracking-widest uppercase"
              style={{ fontFamily: "Barlow, sans-serif" }}
            >
              The Best Wrestler
            </span>
            <span
              className="text-silver text-xs tracking-[0.3em] uppercase"
              style={{ fontFamily: "Barlow, sans-serif", color: "var(--silver)" }}
            >
              Reno
            </span>
          </div>

          {/* Desktop nav */}
          <div className="hidden lg:flex items-center gap-5">
            {[
              ["Programs", "/programs"],
              ["Schedule", "/programs#schedule"],
              ["How It Works", "how-it-works"],
              ["Members", "/members"],
              ["FAQ", "/faq"],
            ].map(([label, target]) => {
              const isAnchor = !target.startsWith("/");
              return (
                <button
                  key={label}
                  onClick={() => {
                    if (isAnchor) scrollTo(target);
                    else setLocation(target);
                  }}
                  className="text-[oklch(0.65_0_0)] hover:text-white text-xs tracking-widest uppercase transition-colors duration-200"
                  style={{ fontFamily: "Barlow, sans-serif", fontWeight: 500 }}
                >
                  {label}
                </button>
              );
            })}
            {isAuthenticated ? (
              <>
                <button
                  onClick={() => setLocation("/portal")}
                  className="text-[oklch(0.65_0_0)] hover:text-white text-xs tracking-widest uppercase transition-colors duration-200"
                  style={{ fontFamily: "Barlow, sans-serif", fontWeight: 500 }}
                >
                  My Portal
                </button>
                <button
                  onClick={() => logoutMutation.mutate()}
                  disabled={logoutMutation.isPending}
                  className="text-[oklch(0.45_0_0)] hover:text-white text-xs tracking-widest uppercase transition-colors duration-200"
                  style={{ fontFamily: "Barlow, sans-serif", fontWeight: 500 }}
                >
                  {logoutMutation.isPending ? "..." : "Sign Out"}
                </button>
              </>
            ) : (
              <button
                onClick={() => setLocation('/login')}
                className="text-[oklch(0.65_0_0)] hover:text-white text-xs tracking-widest uppercase transition-colors duration-200"
                style={{ fontFamily: "Barlow, sans-serif", fontWeight: 500 }}
              >
                Sign In
              </button>
            )}
            <button onClick={() => setLocation("/assessment")} className="btn-primary text-xs px-5 py-2.5">
              Start Your Athlete's Assessment
            </button>
          </div>

          {/* Mobile hamburger */}
          <button
            className="lg:hidden text-white p-2"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            <div className="w-6 flex flex-col gap-1.5">
              <span
                className={`block h-px bg-white transition-all duration-200 ${menuOpen ? "rotate-45 translate-y-2.5" : ""}`}
              />
              <span
                className={`block h-px bg-white transition-all duration-200 ${menuOpen ? "opacity-0" : ""}`}
              />
              <span
                className={`block h-px bg-white transition-all duration-200 ${menuOpen ? "-rotate-45 -translate-y-2.5" : ""}`}
              />
            </div>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="lg:hidden bg-[oklch(0.07_0_0)] border-t border-[oklch(0.15_0_0)] px-4 py-6 flex flex-col gap-4">
          {[
            ["Programs", "/programs"],
            ["Schedule", "/programs#schedule"],
            ["How It Works", "how-it-works"],
            ["Members", "/members"],
            ["FAQ", "/faq"],
          ].map(([label, target]) => {
            const isAnchor = !target.startsWith("/");
            return (
              <button
                key={label}
                onClick={() => {
                  setMenuOpen(false);
                  if (isAnchor) scrollTo(target);
                  else setLocation(target);
                }}
                className="text-left text-[oklch(0.65_0_0)] hover:text-white text-sm tracking-widest uppercase transition-colors"
                style={{ fontFamily: "Barlow, sans-serif", fontWeight: 500 }}
              >
                {label}
              </button>
            );
          })}
          {isAuthenticated ? (
            <>
              <button
                onClick={() => { setMenuOpen(false); setLocation("/portal"); }}
                className="text-left text-[oklch(0.65_0_0)] hover:text-white text-sm tracking-widest uppercase transition-colors"
                style={{ fontFamily: "Barlow, sans-serif", fontWeight: 500 }}
              >
                My Portal
              </button>
              <button
                onClick={() => { setMenuOpen(false); logoutMutation.mutate(); }}
                className="text-left text-[oklch(0.45_0_0)] hover:text-white text-sm tracking-widest uppercase transition-colors"
                style={{ fontFamily: "Barlow, sans-serif", fontWeight: 500 }}
              >
                Sign Out
              </button>
            </>
          ) : (
            <button
              onClick={() => { setMenuOpen(false); setLocation('/login'); }}
              className="text-left text-[oklch(0.65_0_0)] hover:text-white text-sm tracking-widest uppercase transition-colors"
              style={{ fontFamily: "Barlow, sans-serif", fontWeight: 500 }}
            >
              Sign In
            </button>
          )}
          <button
            onClick={() => { setMenuOpen(false); setLocation("/assessment"); }}
            className="btn-primary text-sm mt-2"
          >
            Start Your Athlete's Assessment
          </button>
        </div>
      )}
    </nav>
  );
}

// ─── Hero ─────────────────────────────────────────────────────────────────────
function Hero() {
  const [, setLocation] = useLocation();

  return (
    <section
      className="relative min-h-screen flex items-end pb-20 overflow-hidden"
      style={{
        backgroundImage:
          "url(/manus-storage/team-photo-v2_d131bae5.jpg)",
        backgroundSize: "cover",
        backgroundPosition: "center 30%",
      }}
    >
      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-[oklch(0.03_0_0)] via-[oklch(0.04_0_0)/80] to-[oklch(0.05_0_0)/30]" />
      {/* Left vignette */}
      <div className="absolute inset-0 bg-gradient-to-r from-[oklch(0.03_0_0)] via-[oklch(0.03_0_0)/75] to-transparent" style={{ backgroundImage: "linear-gradient(to right, oklch(0.03 0 0) 0%, oklch(0.03 0 0 / 0.82) 35%, oklch(0.03 0 0 / 0.45) 60%, transparent 100%)" }} />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="max-w-3xl">
          {/* Label */}
          <p className="section-label mb-6 animate-fade-in">
            Youth Wrestling · Reno, NV · Ages 4–18
          </p>

          {/* Main headline */}
          <h1
            className="text-white mb-6"
            style={{
              fontFamily: "Bebas Neue, sans-serif",
              fontSize: "clamp(3.5rem, 10vw, 8rem)",
              lineHeight: 0.95,
              letterSpacing: "0.02em",
            }}
          >
            Build a disciplined,
            <br />
            <span style={{ color: "var(--silver)" }}>confident athlete.</span>
          </h1>

          {/* Sub-headline */}
          <p
            className="text-[oklch(0.75_0_0)] mb-4 max-w-xl"
            style={{
              fontFamily: "Barlow, sans-serif",
              fontSize: "1.125rem",
              fontWeight: 400,
              lineHeight: 1.6,
            }}
          >
            Structured wrestling training for ages 4–18 in Reno.
          </p>
          <p
            className="text-[oklch(0.60_0_0)] mb-10 max-w-xl"
            style={{
              fontFamily: "Barlow, sans-serif",
              fontSize: "1rem",
              fontWeight: 400,
              lineHeight: 1.6,
            }}
          >
            This is where kids develop real skills, strong habits, and the mindset to grow.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-4">
            <button onClick={() => setLocation("/assessment")} className="btn-primary">
              Start Your Athlete's Assessment
            </button>
            <button
              onClick={() => setLocation("/programs")}
              className="btn-outline"
            >
              <span>View Schedule</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom diagonal cut */}
      <div
        className="absolute bottom-0 left-0 right-0 h-16"
        style={{
          background: "oklch(0.05 0 0)",
          clipPath: "polygon(0 100%, 100% 0, 100% 100%)",
        }}
      />
    </section>
  );
}

// ─── Emotional Hook ───────────────────────────────────────────────────────────
function EmotionalHook() {
  return (
    <section
      className="py-24"
      style={{ background: "oklch(0.05 0 0)" }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Left: Image */}
          <Reveal>
            <div className="relative">
              <img
                src="/manus-storage/two-kids-faceoff-v2_de0f112c.jpg"
                alt="Two young wrestlers facing off on the mat"
                className="w-full object-cover"
                style={{ aspectRatio: "3/4", objectPosition: "center top", maxHeight: "520px" }}
              />
              <div
                className="absolute top-0 left-0 w-12 h-12"
                style={{
                  borderTop: "2px solid var(--silver)",
                  borderLeft: "2px solid var(--silver)",
                }}
              />
              <div
                className="absolute bottom-0 right-0 w-12 h-12"
                style={{
                  borderBottom: "2px solid var(--silver)",
                  borderRight: "2px solid var(--silver)",
                }}
              />
            </div>
          </Reveal>

          {/* Right: Copy */}
          <Reveal delay={150}>
            <p className="section-label mb-4">Why This Matters</p>
            <h2
              className="text-white mb-8"
              style={{
                fontFamily: "Bebas Neue, sans-serif",
                fontSize: "clamp(2.5rem, 5vw, 4rem)",
                lineHeight: 1.0,
              }}
            >
              Most kids don't need
              <br />
              <span style={{ color: "var(--silver)" }}>more activities.</span>
              <br />
              They need direction.
            </h2>

            <div className="space-y-5">
              {[
                "Confidence isn't built by staying comfortable.",
                "It's built through challenge, structure, and learning how to push through hard things.",
                "That's what we focus on every day.",
                "Not just keeping kids busy. Helping them grow.",
              ].map((line, i) => (
                <div key={i} className="flex items-start gap-4">
                  <div
                    className="mt-2 w-4 h-px flex-shrink-0"
                    style={{ background: "var(--silver)" }}
                  />
                  <p
                    className="text-[oklch(0.70_0_0)]"
                    style={{
                      fontFamily: "Barlow, sans-serif",
                      lineHeight: 1.7,
                      fontSize: "1rem",
                    }}
                  >
                    {line}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

// ─── Differentiation ─────────────────────────────────────────────────────────
function Differentiation() {
  return (
    <section
      className="py-16 border-y"
      style={{
        background: "oklch(0.03 0 0)",
        borderColor: "oklch(0.12 0 0)",
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <h2
                className="text-white"
                style={{
                  fontFamily: "Bebas Neue, sans-serif",
                  fontSize: "clamp(2.5rem, 5vw, 4rem)",
                  lineHeight: 1.0,
                  letterSpacing: "0.02em",
                }}
              >
                This is not a
                <br />
                <span style={{ color: "var(--silver)" }}>recreational program.</span>
              </h2>
            </div>
            <div className="space-y-5">
              {[
                "We don't run random practices.",
                "Everything is structured.",
                "Every athlete is coached with purpose.",
                "Every session builds toward something.",
                "If you're looking for a casual activity, this isn't it.",
                "If you want your athlete to develop discipline, confidence, and real ability, you're in the right place.",
              ].map((line, i) => (
                <div key={i} className="flex items-start gap-4">
                  <div
                    className="mt-2 w-4 h-px flex-shrink-0"
                    style={{ background: "var(--silver)" }}
                  />
                  <p
                    className="text-[oklch(0.70_0_0)]"
                    style={{
                      fontFamily: "Barlow, sans-serif",
                      lineHeight: 1.6,
                      fontSize: "0.9375rem",
                    }}
                  >
                    {line}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

// ─── Testimonials ───────────────────────────────────────────────────────────
function Testimonials() {
  const testimonials = [
    {
      quote: "We love watching this kid work hard and do the things he loves. Thanks to Cody Dixon at The Best Wrestler for being a great coach to these kids!",
      name: "Julia Dreyer-Beck",
      role: "Wrestling Parent",
    },
    {
      quote: "So thankful that my son has Cody as a coach.",
      name: "Nikki",
      role: "Wrestling Parent",
    },
    {
      quote: "Love this team! Couldn't ask for a better club for Jenoah. So thankful.",
      name: "Nancy",
      role: "Wrestling Parent",
    },
  ];
  return (
    <section
      className="py-20"
      style={{ background: "oklch(0.07 0 0)", borderTop: "1px solid oklch(0.12 0 0)", borderBottom: "1px solid oklch(0.12 0 0)" }}
    >
      <div className="container max-w-5xl mx-auto px-6">
        <Reveal>
          <p
            className="text-xs tracking-widest uppercase mb-12 text-center"
            style={{ fontFamily: "Barlow, sans-serif", fontWeight: 600, color: "oklch(0.52 0 0)" }}
          >
            What Parents Are Saying
          </p>
        </Reveal>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((t, i) => (
            <Reveal key={i}>
              <div
                className="p-8 flex flex-col h-full"
                style={{
                  background: "oklch(0.09 0 0)",
                  border: "1px solid oklch(0.14 0 0)",
                  borderTop: "3px solid var(--silver)",
                }}
              >
                <p
                  className="flex-1 mb-6"
                  style={{
                    fontFamily: "Barlow, sans-serif",
                    fontSize: "1rem",
                    lineHeight: 1.75,
                    color: "oklch(0.72 0 0)",
                    fontStyle: "italic",
                  }}
                >
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div>
                  <p
                    style={{
                      fontFamily: "Barlow, sans-serif",
                      fontWeight: 700,
                      fontSize: "0.875rem",
                      color: "var(--silver)",
                      letterSpacing: "0.04em",
                    }}
                  >
                    {t.name}
                  </p>
                  <p
                    style={{
                      fontFamily: "Barlow, sans-serif",
                      fontSize: "0.75rem",
                      color: "oklch(0.52 0 0)",
                      letterSpacing: "0.06em",
                      textTransform: "uppercase",
                    }}
                  >
                    {t.role}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
// ─── What We Build ────────────────────────────────────────────────────────────
function WhatWeBuild() {
  const pillars = [
    {
      title: "Discipline and Consistency",
      body: "Athletes learn to show up, do the work, and hold a standard — every session, without exception.",
    },
    {
      title: "Confidence Under Pressure",
      body: "Real confidence comes from real challenge. Athletes here learn to perform when it matters.",
    },
    {
      title: "Real Wrestling Skill",
      body: "Technique taught correctly from day one. Takedowns, escapes, positioning — built right, not patched later.",
    },
    {
      title: "Habits That Carry Outside the Room",
      body: "What athletes build on the mat follows them into school, relationships, and life.",
    },
  ];

  return (
    <section
      className="py-24"
      style={{ background: "oklch(0.07 0 0)" }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <p className="section-label mb-4">The Development</p>
          <h2
            className="text-white mb-16"
            style={{
              fontFamily: "Bebas Neue, sans-serif",
              fontSize: "clamp(2.5rem, 5vw, 4rem)",
              lineHeight: 1.0,
            }}
          >
            What your athlete
            <br />
            <span style={{ color: "var(--silver)" }}>develops here</span>
          </h2>
        </Reveal>

        <Reveal stagger>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-[oklch(0.15_0_0)]">
            {pillars.map((p) => (
              <div
                key={p.title}
                className="bg-[oklch(0.07_0_0)] p-8"
                style={{ borderTop: "2px solid var(--silver)" }}
              >
                <h3
                  className="text-white mb-3"
                  style={{
                    fontFamily: "Barlow, sans-serif",
                    fontWeight: 700,
                    fontSize: "1rem",
                    letterSpacing: "0.05em",
                    textTransform: "uppercase",
                  }}
                >
                  {p.title}
                </h3>
                <p
                  className="text-[oklch(0.60_0_0)]"
                  style={{
                    fontFamily: "Barlow, sans-serif",
                    lineHeight: 1.7,
                    fontSize: "0.9375rem",
                  }}
                >
                  {p.body}
                </p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

// ─── Mat Photo Break ────────────────────────────────────────────────────────
// ─── How It Works ─────────────────────────────────────────────────────────────
function HowItWorks() {
  const [, setLocation] = useLocation();
  const steps = [
    {
      num: "1",
      title: "Take the assessment",
      body: "We learn about your athlete and where they're at. Age, experience, goals — five short questions.",
    },
    {
      num: "2",
      title: "Get placed in the right group",
      body: "No guessing. We guide you to the right starting point with an instant placement result.",
    },
    {
      num: "3",
      title: "Come to practice",
      body: "Show up and get to work. No gear required for the first visit. One practice is all it takes.",
    },
  ];

  return (
    <section
      id="how-it-works"
      className="relative py-28 overflow-hidden"
    >
      {/* Open mat background photo */}
      <img
        src="/manus-storage/open-mat_91ed747f.jpg"
        alt="The Best Wrestler Reno training facility"
        className="absolute inset-0 w-full h-full object-cover"
        style={{ objectPosition: "center 40%", filter: "brightness(0.25) contrast(1.1)" }}
      />
      {/* Dark overlay for readability */}
      <div className="absolute inset-0" style={{ background: "oklch(0 0 0 / 0.55)" }} />
      {/* Top fade from previous section */}
      <div className="absolute top-0 left-0 right-0 h-20" style={{ backgroundImage: "linear-gradient(to bottom, oklch(0.05 0 0), transparent)" }} />
      {/* Bottom fade into next section */}
      <div className="absolute bottom-0 left-0 right-0 h-20" style={{ backgroundImage: "linear-gradient(to bottom, transparent, oklch(0.05 0 0))" }} />
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <p className="section-label mb-4">Getting Started</p>
          <h2
            className="text-white mb-4"
            style={{
              fontFamily: "Bebas Neue, sans-serif",
              fontSize: "clamp(2.5rem, 5vw, 4rem)",
              lineHeight: 1.0,
            }}
          >
            How to get started
          </h2>
          <p
            className="text-[oklch(0.70_0_0)] mb-16 max-w-md"
            style={{ fontFamily: "Barlow, sans-serif", lineHeight: 1.6 }}
          >
            No long enrollment process. No guessing which group fits. We guide you from the first question to the first practice.
          </p>
        </Reveal>

        <Reveal stagger>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {steps.map((step) => (
              <div key={step.num} className="relative">
                <div
                  className="mb-6"
                  style={{
                    fontFamily: "Bebas Neue, sans-serif",
                    fontSize: "5rem",
                    lineHeight: 1,
                    color: "oklch(0.35 0 0)",
                  }}
                >
                  {step.num}
                </div>
                <div
                  className="mb-6 w-12 h-px"
                  style={{ background: "var(--silver)" }}
                />
                <h3
                  className="text-white mb-3"
                  style={{
                    fontFamily: "Barlow, sans-serif",
                    fontWeight: 700,
                    fontSize: "1.125rem",
                    letterSpacing: "0.03em",
                    textTransform: "uppercase",
                  }}
                >
                  {step.title}
                </h3>
                <p
                  className="text-[oklch(0.72_0_0)]"
                  style={{ fontFamily: "Barlow, sans-serif", lineHeight: 1.7 }}
                >
                  {step.body}
                </p>
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal delay={200}>
          <div className="mt-14">
            <button onClick={() => setLocation("/assessment")} className="btn-primary">
              Start Your Athlete's Assessment
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

// ─── Authority / Trust ────────────────────────────────────────────────────────
function Authority() {
  const credentials = [
    { label: "2010 Southern Section Masters Champion", sub: "California State Qualifier — Round of 12" },
    { label: "Division I Scholarship Athlete", sub: "Boise State University — 4-year starter, team captain" },
    { label: "Multiple IBJJF National Titles", sub: "ADCC Trials competitor · 1,000+ career matches" },
    { label: "Coached State & National Champions", sub: "Athletes who have gone on to wrestle in college" },
    { label: "Partner: Olympian Georgi Ivanov", sub: "The Best Wrestler program — Reno, NV" },
  ];
  return (
    <section
      className="py-24"
      style={{ background: "oklch(0.04 0 0)", borderTop: "1px solid oklch(0.12 0 0)" }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
          {/* Left — bio */}
          <Reveal>
            <div>
              <p className="section-label mb-4">Your Coach</p>
              <h2
                className="text-white mb-6"
                style={{
                  fontFamily: "Bebas Neue, sans-serif",
                  fontSize: "clamp(2.5rem, 5vw, 4rem)",
                  lineHeight: 1.0,
                }}
              >
                Coach Cody
                <br />
                <span style={{ color: "var(--gold)" }}>Dixon</span>
              </h2>
              <p
                className="mb-5"
                style={{
                  fontFamily: "Barlow, sans-serif",
                  fontSize: "1rem",
                  lineHeight: 1.75,
                  color: "oklch(0.65 0 0)",
                }}
              >
                Cody didn't start wrestling until his freshman year of high school. His first season
                was rough — he barely won a match. But he was hooked. Every summer he wrestled
                100-plus matches at any tournament he could find. By his senior year he won the
                Southern Section Masters title and competed at the California State Championships.
              </p>
              <p
                className="mb-5"
                style={{
                  fontFamily: "Barlow, sans-serif",
                  fontSize: "1rem",
                  lineHeight: 1.75,
                  color: "oklch(0.65 0 0)",
                }}
              >
                At 17, he walked on to the #2 nationally ranked Boise State wrestling team,
                earned a scholarship, became a four-year starter and team captain, and graduated
                with his degree. After college he competed in over 1,000 matches across wrestling
                and Brazilian Jiu-Jitsu, winning multiple IBJJF national titles and competing in
                ADCC trials and professional grappling events.
              </p>
              <p
                style={{
                  fontFamily: "Barlow, sans-serif",
                  fontSize: "1rem",
                  lineHeight: 1.75,
                  color: "oklch(0.65 0 0)",
                }}
              >
                Now, alongside Olympian Georgi Ivanov, he brings The Best Wrestler program to Reno.
                His mission: help athletes become their best — in wrestling and in life.
              </p>
              <blockquote
                className="mt-8 pl-5"
                style={{
                  borderLeft: "3px solid var(--gold)",
                  fontFamily: "Barlow Condensed, sans-serif",
                  fontStyle: "italic",
                  fontSize: "1.2rem",
                  color: "oklch(0.80 0 0)",
                  lineHeight: 1.5,
                }}
              >
                "It's not where you start — it's how far you're willing to go."
              </blockquote>
            </div>
          </Reveal>
          {/* Right — credential cards */}
          <Reveal>
            <div className="space-y-3">
              {credentials.map((c, i) => (
                <div
                  key={i}
                  className="flex items-start gap-4 p-4"
                  style={{
                    background: "oklch(0.07 0 0)",
                    border: "1px solid oklch(0.12 0 0)",
                  }}
                >
                  <div
                    className="mt-1 flex-shrink-0 w-2 h-2 rounded-full"
                    style={{ background: "var(--gold)" }}
                  />
                  <div>
                    <p
                      style={{
                        fontFamily: "Barlow Condensed, sans-serif",
                        fontWeight: 700,
                        fontSize: "0.95rem",
                        textTransform: "uppercase",
                        letterSpacing: "0.04em",
                        color: "white",
                        margin: 0,
                      }}
                    >
                      {c.label}
                    </p>
                    <p
                      style={{
                        fontFamily: "Barlow, sans-serif",
                        fontSize: "0.8rem",
                        color: "oklch(0.62 0 0)",
                        margin: "2px 0 0 0",
                      }}
                    >
                      {c.sub}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

// ─── Member Info ──────────────────────────────────────────────────────────────
// ─── Final CTA ────────────────────────────────────────────────────────────────
function FinalCTA() {
  const [, setLocation] = useLocation();

  return (
    <section
      className="relative py-32 overflow-hidden"
      style={{ background: "oklch(0.05 0 0)" }}
    >
      {/* Background image with heavy overlay */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "url(/manus-storage/team-photo-v2_d131bae5.jpg)",
          backgroundSize: "cover",
          backgroundPosition: "center",
          opacity: 0.12,
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[oklch(0.05_0_0)] via-transparent to-[oklch(0.05_0_0)]" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <Reveal>
          <p className="section-label mb-6">Limited Spots Available</p>
          <h2
            className="text-white mb-6"
            style={{
              fontFamily: "Bebas Neue, sans-serif",
              fontSize: "clamp(3rem, 8vw, 7rem)",
              lineHeight: 0.95,
              letterSpacing: "0.02em",
            }}
          >
            Spots are limited.
          </h2>
          <p
            className="text-[oklch(0.60_0_0)] mb-3 max-w-lg mx-auto"
            style={{ fontFamily: "Barlow, sans-serif", lineHeight: 1.7, fontSize: "1.125rem" }}
          >
            If you're serious about your athlete's development, start here.
          </p>
          <p
            className="text-[oklch(0.65_0_0)] mb-10 max-w-md mx-auto"
            style={{ fontFamily: "Barlow, sans-serif", fontSize: "0.9375rem", lineHeight: 1.6 }}
          >
            We'll guide you to the right group and get you into the room.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button onClick={() => setLocation("/assessment")} className="btn-primary">
              Start Your Athlete's Assessment
            </button>
            <button
              onClick={() => setLocation("/programs")}
              className="btn-outline"
            >
              <span>View Schedule</span>
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

// ─── Footer ───────────────────────────────────────────────────────────────────
function Footer() {
  return (
    <footer
      className="py-12 border-t"
      style={{
        background: "oklch(0.04 0 0)",
        borderColor: "oklch(0.12 0 0)",
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <p
              className="text-white font-bold text-sm tracking-widest uppercase"
              style={{ fontFamily: "Barlow, sans-serif" }}
            >
              The Best Wrestler Reno
            </p>
            <p
              className="text-xs tracking-widest uppercase mt-1"
              style={{ fontFamily: "Barlow, sans-serif", color: "var(--silver-dim)" }}
            >
              Coach Cody
            </p>
            <p
              className="text-xs tracking-widest uppercase mt-1"
              style={{ fontFamily: "Barlow, sans-serif", color: "oklch(0.35 0 0)" }}
            >
              Be The Best
            </p>
            <a
              href="tel:+19092439107"
              className="text-xs tracking-widest uppercase mt-2 inline-block transition-colors duration-200"
              style={{ fontFamily: "Barlow, sans-serif", color: "var(--silver-dim)", letterSpacing: "0.06em" }}
            >
              (909) 243-9107
            </a>
            <a
              href="https://maps.google.com/?q=865+Deming+Way+Sparks+NV+89431"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs tracking-widest uppercase mt-1 inline-block transition-colors duration-200 hover:text-white"
              style={{ fontFamily: "Barlow, sans-serif", color: "oklch(0.35 0 0)", letterSpacing: "0.06em", display: "block" }}
            >
              865 Deming Way · Sparks, NV 89431
            </a>
          </div>
          <div className="flex items-center gap-6">
            <p
              className="text-[oklch(0.35_0_0)] text-xs"
              style={{ fontFamily: "Barlow, sans-serif" }}
            >
              © {new Date().getFullYear()} The Best Wrestler Reno. All rights reserved.
            </p>
            <a
              href="/faq"
              className="text-[oklch(0.35_0_0)] hover:text-white text-xs tracking-widest uppercase transition-colors duration-200"
              style={{ fontFamily: "Barlow, sans-serif", fontWeight: 500 }}
            >
              FAQ
            </a>
            <a
              href="/admin"
              className="text-[oklch(0.40_0_0)] hover:text-[oklch(0.60_0_0)] text-xs tracking-widest uppercase transition-colors duration-200"
              style={{ fontFamily: "Barlow, sans-serif", fontWeight: 500 }}
            >
              Coach Login
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

// ─── Main Home ────────────────────────────────────────────────────────────────
export default function Home() {
  // Auto-open assessment if:
  //   1. There is a pending saved state from before login redirect, OR
  //   2. The URL has ?assessment=open (used by the portal "Add Another Athlete" button)
  const hasPending = typeof window !== "undefined" && !!localStorage.getItem("tbwr_pending_assessment");
  const hasQueryOpen = typeof window !== "undefined" && new URLSearchParams(window.location.search).get("assessment") === "open";
  const [showAssessment, setShowAssessment] = useState(hasPending || hasQueryOpen);

  const openAssessment = () => {
    setShowAssessment(true);
    setTimeout(() => {
      document.getElementById("assessment")?.scrollIntoView({ behavior: "smooth" });
    }, 50);
  };

  const closeAssessment = () => setShowAssessment(false);

  useEffect(() => {
    if (hasPending || hasQueryOpen) {
      setTimeout(() => {
        document.getElementById("assessment")?.scrollIntoView({ behavior: "smooth" });
      }, 150);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen" style={{ background: "oklch(0.05 0 0)" }}>
      <Nav />
      <Hero />
      <HowItWorks />
      <EmotionalHook />
      <Differentiation />
      <Testimonials />
      <WhatWeBuild />
      <Authority />

      {/* Assessment section — shown inline when triggered */}
      {showAssessment && (
        <div id="assessment">
          <Assessment onClose={closeAssessment} />
        </div>
      )}

      <FinalCTA />
      <Footer />
    </div>
  );
}
