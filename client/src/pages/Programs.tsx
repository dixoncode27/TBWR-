/**
 * Programs.tsx — The Best Wrestler Reno
 * Dedicated Programs + Schedule page
 * Contains: hero, 4 program cards, full schedule table, CTA
 * Linked from homepage nav "Programs" and "View Schedule" buttons
 */

import { useEffect, useRef } from "react";
import { useLocation } from "wouter";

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
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [delay]);

  return (
    <div ref={ref} className={`${stagger ? "stagger-children" : "reveal"} ${className}`}>
      {children}
    </div>
  );
}

// ─── Programs data ────────────────────────────────────────────────────────────
const PROGRAMS = [
  {
    num: "01",
    name: "Little Champs",
    ages: "Ages 4–8",
    tag: "Foundation",
    accent: "oklch(0.70 0.12 85)",   // gold
    focus: ["Coordination", "Basic wrestling movements", "Listening and discipline"],
    expect:
      "Short, structured sessions that build confidence and body awareness in a positive environment.",
    schedule: "Mon & Thu · 5:30 – 6:15 PM",
    openMat: "Fri Open Mat 6:00 – 7:30 PM",
  },
  {
    num: "02",
    name: "World Team",
    ages: "Ages 9–13",
    tag: "Development",
    accent: "var(--silver)",
    focus: ["Skill development", "Live training", "Building confidence under pressure"],
    expect:
      "Athletes begin to understand wrestling deeper while developing discipline and consistency.",
    schedule: "Mon – Thu · 6:15 – 7:45 PM",
    openMat: "Fri Open Mat 6:00 – 7:30 PM",
  },
  {
    num: "03",
    name: "Future Olympians",
    ages: "Ages 14+",
    tag: "Elite",
    accent: "oklch(0.65 0.15 145)",  // green
    focus: ["Advanced technique", "Conditioning", "Competition preparation"],
    expect:
      "High-level training for athletes serious about improving and competing.",
    schedule: "Mon – Thu · 6:15 – 7:45 PM",
    openMat: "Fri Open Mat 6:00 – 7:30 PM",
  },
  {
    num: "04",
    name: "Competition Team",
    ages: "Add-On",
    tag: "Competition",
    accent: "oklch(0.60 0.18 30)",   // red/orange
    focus: ["Tournament preparation", "Strategy and mindset", "Coaching at events"],
    expect:
      "For athletes who want to compete and take their training further.",
    schedule: "See Coach Cody for competition schedule",
    openMat: "",
  },
];

// ─── Schedule data ────────────────────────────────────────────────────────────
const SESSIONS = [
  { group: "Little Champs", ages: "Ages 4–8", days: "Mon & Thu", time: "5:30 – 6:15 PM" },
  { group: "World Team", ages: "Ages 9–13", days: "Mon – Thu", time: "6:15 – 7:45 PM" },
  { group: "Future Olympians", ages: "Ages 14+", days: "Mon – Thu", time: "6:15 – 7:45 PM" },
  { group: "Friday Open Mat", ages: "All Levels", days: "Friday", time: "6:00 – 7:30 PM" },
];

// ─── Programs Page ────────────────────────────────────────────────────────────
export default function Programs() {
  const [, setLocation] = useLocation();

  // If URL has #schedule hash, scroll to it after mount
  useEffect(() => {
    if (window.location.hash === "#schedule") {
      setTimeout(() => {
        document.getElementById("schedule")?.scrollIntoView({ behavior: "smooth" });
      }, 200);
    }
  }, []);

  const goHome = () => setLocation("/");
  const openAssessment = () => {
    window.location.href = "/?assessment=open";
  };

  return (
    <div className="min-h-screen" style={{ background: "oklch(0.05 0 0)" }}>

      {/* ── Minimal nav ── */}
      <nav
        className="sticky top-0 z-40 border-b"
        style={{
          background: "oklch(0.05 0 0 / 0.95)",
          backdropFilter: "blur(8px)",
          borderColor: "oklch(0.13 0 0)",
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <button
            onClick={goHome}
            className="flex items-center gap-3 group"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              className="text-[oklch(0.40_0_0)] group-hover:text-white transition-colors"
            >
              <path
                d="M10 3L5 8L10 13"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div className="flex flex-col leading-none">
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
          </button>
          <button
            onClick={openAssessment}
            className="btn-primary text-xs px-5 py-2.5"
          >
            Start Your Athlete's Assessment
          </button>
        </div>
      </nav>

      {/* ── Page hero ── */}
      <section
        className="pt-20 pb-16 border-b"
        style={{ borderColor: "oklch(0.12 0 0)" }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <p
              className="text-xs tracking-widest uppercase mb-4"
              style={{ fontFamily: "Barlow, sans-serif", fontWeight: 600, color: "var(--silver)" }}
            >
              Programs + Schedule
            </p>
            <h1
              className="text-white mb-4"
              style={{
                fontFamily: "Bebas Neue, sans-serif",
                fontSize: "clamp(3rem, 8vw, 6rem)",
                lineHeight: 0.95,
                letterSpacing: "0.02em",
              }}
            >
              Find the right starting point
              <br />
              <span style={{ color: "var(--silver)" }}>for your athlete.</span>
            </h1>
            <p
              className="text-[oklch(0.60_0_0)] max-w-xl"
              style={{ fontFamily: "Barlow, sans-serif", fontSize: "1.0625rem", lineHeight: 1.6 }}
            >
              Structured training based on age, experience, and development level.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ── Program cards ── */}
      <section className="py-24" style={{ background: "oklch(0.05 0 0)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <p
              className="text-xs tracking-widest uppercase mb-12"
              style={{ fontFamily: "Barlow, sans-serif", fontWeight: 600, color: "oklch(0.40 0 0)" }}
            >
              Training Programs
            </p>
          </Reveal>

          <Reveal stagger>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-[oklch(0.13_0_0)]">
              {PROGRAMS.map((prog) => (
                <div
                  key={prog.num}
                  className="bg-[oklch(0.05_0_0)] p-8 flex flex-col group hover:bg-[oklch(0.07_0_0)] transition-colors duration-200"
                  style={{ borderTop: `3px solid ${prog.accent}` }}
                >
                  {/* Number + age badge row */}
                  <div className="flex items-center justify-between mb-5">
                    <span
                      style={{
                        fontFamily: "Bebas Neue, sans-serif",
                        fontSize: "2.5rem",
                        lineHeight: 1,
                        color: "oklch(0.18 0 0)",
                      }}
                    >
                      {prog.num}
                    </span>
                    {/* Age badge — prominent pill */}
                    <span
                      className="px-3 py-1 text-xs tracking-widest uppercase font-bold"
                      style={{
                        fontFamily: "Barlow, sans-serif",
                        fontWeight: 800,
                        color: prog.accent,
                        border: `1px solid ${prog.accent}`,
                        background: "oklch(0.08 0 0)",
                        letterSpacing: "0.08em",
                      }}
                    >
                      {prog.ages}
                    </span>
                  </div>
                  {/* Name + tag */}
                  <h2
                    className="text-white mb-1"
                    style={{
                      fontFamily: "Bebas Neue, sans-serif",
                      fontSize: "2.25rem",
                      lineHeight: 1,
                      letterSpacing: "0.04em",
                    }}
                  >
                    {prog.name}
                  </h2>
                  <p
                    className="mb-6 text-xs tracking-widest uppercase"
                    style={{
                      fontFamily: "Barlow, sans-serif",
                      fontWeight: 600,
                      color: "oklch(0.38 0 0)",
                      letterSpacing: "0.08em",
                    }}
                  >
                    {prog.tag}
                  </p>

                  {/* Focus */}
                  <div className="mb-6">
                    <p
                      className="text-xs tracking-widest uppercase mb-3"
                      style={{ fontFamily: "Barlow, sans-serif", fontWeight: 600, color: "oklch(0.38 0 0)" }}
                    >
                      Focus
                    </p>
                    <ul className="space-y-2">
                      {prog.focus.map((item) => (
                        <li key={item} className="flex items-start gap-3">
                          <span
                            className="mt-2 flex-shrink-0 w-1 h-1 rounded-full"
                            style={{ background: "var(--silver)" }}
                          />
                          <span
                            className="text-[oklch(0.65_0_0)]"
                            style={{ fontFamily: "Barlow, sans-serif", fontSize: "0.9375rem", lineHeight: 1.5 }}
                          >
                            {item}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* What to expect */}
                  <div
                    className="flex-1 p-4 mb-6"
                    style={{
                      background: "oklch(0.03 0 0)",
                      border: "1px solid oklch(0.12 0 0)",
                      borderLeft: "3px solid var(--silver)",
                    }}
                  >
                    <p
                      className="text-xs tracking-widest uppercase mb-2"
                      style={{ fontFamily: "Barlow, sans-serif", fontWeight: 600, color: "oklch(0.38 0 0)" }}
                    >
                      What to expect
                    </p>
                    <p
                      className="text-[oklch(0.65_0_0)]"
                      style={{ fontFamily: "Barlow, sans-serif", lineHeight: 1.6, fontSize: "0.9375rem" }}
                    >
                      {prog.expect}
                    </p>
                  </div>

                  {/* Schedule */}
                  <div
                    className="border-t pt-4"
                    style={{ borderColor: "oklch(0.15 0 0)" }}
                  >
                    <p
                      className="text-xs tracking-widest uppercase mb-2"
                      style={{ fontFamily: "Barlow, sans-serif", fontWeight: 600, color: "oklch(0.38 0 0)" }}
                    >
                      Schedule
                    </p>
                    <p
                      style={{
                        fontFamily: "Bebas Neue, sans-serif",
                        fontSize: "1.05rem",
                        color: prog.accent,
                        letterSpacing: "0.04em",
                      }}
                    >
                      {prog.schedule}
                    </p>
                    {prog.openMat && (
                      <p
                        className="mt-1"
                        style={{
                          fontFamily: "Barlow, sans-serif",
                          fontSize: "0.8rem",
                          color: "oklch(0.42 0 0)",
                          letterSpacing: "0.02em",
                        }}
                      >
                        + {prog.openMat}
                      </p>
                    )}
                  </div>

                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── Full Schedule ── */}
      <section
        id="schedule"
        className="py-24 border-t"
        style={{ background: "oklch(0.04 0 0)", borderColor: "oklch(0.12 0 0)" }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <p
              className="text-xs tracking-widest uppercase mb-4"
              style={{ fontFamily: "Barlow, sans-serif", fontWeight: 600, color: "var(--silver)" }}
            >
              Weekly Schedule
            </p>
            <h2
              className="text-white mb-4"
              style={{
                fontFamily: "Bebas Neue, sans-serif",
                fontSize: "clamp(2.5rem, 5vw, 4rem)",
                lineHeight: 1.0,
              }}
            >
              Training
              <br />
              <span style={{ color: "var(--silver)" }}>Schedule</span>
            </h2>
            <p
              className="text-[oklch(0.55_0_0)] mb-16 max-w-md"
              style={{ fontFamily: "Barlow, sans-serif", lineHeight: 1.6 }}
            >
              We train year-round. Spots are limited. Find your group and come see the program before committing.
            </p>
          </Reveal>

          <Reveal stagger>
            <div className="space-y-px">
              {SESSIONS.map((s, i) => (
                <div
                  key={i}
                  className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-0 bg-[oklch(0.07_0_0)] hover:bg-[oklch(0.09_0_0)] transition-colors duration-200 p-6 sm:p-0"
                >
                  <div className="sm:p-6 sm:border-r sm:border-[oklch(0.13_0_0)]">
                    <p
                      className="text-white"
                      style={{ fontFamily: "Barlow, sans-serif", fontWeight: 700, fontSize: "1rem" }}
                    >
                      {s.group}
                    </p>
                    <p
                      className="text-xs tracking-widest uppercase mt-1"
                      style={{ fontFamily: "Barlow, sans-serif", color: "var(--silver-dim)" }}
                    >
                      {s.ages}
                    </p>
                  </div>
                  <div className="sm:p-6 sm:border-r sm:border-[oklch(0.13_0_0)]">
                    <p
                      className="text-[oklch(0.75_0_0)]"
                      style={{ fontFamily: "Barlow, sans-serif", fontWeight: 500, fontSize: "0.9375rem" }}
                    >
                      {s.days}
                    </p>
                  </div>
                  <div className="sm:p-6">
                    <p
                      style={{
                        fontFamily: "Bebas Neue, sans-serif",
                        fontSize: "1.5rem",
                        color: "var(--silver)",
                        letterSpacing: "0.04em",
                      }}
                    >
                      {s.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── CTA ── */}
      <section
        className="py-24 border-t"
        style={{ background: "oklch(0.05 0 0)", borderColor: "oklch(0.12 0 0)" }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Reveal>
            <p
              className="text-xs tracking-widest uppercase mb-4"
              style={{ fontFamily: "Barlow, sans-serif", fontWeight: 600, color: "var(--silver)" }}
            >
              Not sure where to start?
            </p>
            <h2
              className="text-white mb-4"
              style={{
                fontFamily: "Bebas Neue, sans-serif",
                fontSize: "clamp(2.5rem, 5vw, 4rem)",
                lineHeight: 1.0,
              }}
            >
              Take the assessment
              <br />
              <span style={{ color: "var(--silver)" }}>and we'll guide you.</span>
            </h2>
            <p
              className="text-[oklch(0.55_0_0)] mb-10 max-w-sm mx-auto"
              style={{ fontFamily: "Barlow, sans-serif", lineHeight: 1.6 }}
            >
              Five questions. Instant placement. No guessing.
            </p>
            <button onClick={openAssessment} className="btn-primary">
              Start Your Athlete's Assessment
            </button>
          </Reveal>
        </div>
      </section>

      {/* ── Program Progression ── */}
      <section
        className="py-20"
        style={{ background: "oklch(0.06 0 0)", borderTop: "1px solid oklch(0.12 0 0)" }}
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <p
              className="text-xs tracking-widest uppercase mb-3 text-center"
              style={{ fontFamily: "Barlow, sans-serif", fontWeight: 600, color: "var(--silver)" }}
            >
              The Athlete's Path
            </p>
            <h2
              className="text-center mb-4"
              style={{
                fontFamily: "Bebas Neue, sans-serif",
                fontSize: "clamp(2rem, 5vw, 3.5rem)",
                color: "white",
                lineHeight: 1.0,
              }}
            >
              How Athletes Progress
            </h2>
            <p
              className="text-center mb-14 max-w-xl mx-auto"
              style={{ fontFamily: "Barlow, sans-serif", fontSize: "1rem", color: "oklch(0.55 0 0)", lineHeight: 1.7 }}
            >
              Athletes are not locked into a group forever. As they grow, develop consistency, and show readiness, Coach Cody moves them up. There is no fixed timeline — it is based on the individual athlete.
            </p>
          </Reveal>
          {/* Progression steps */}
          <div className="relative">
            {/* Vertical connector line */}
            <div
              className="absolute left-6 top-10 bottom-10 w-px hidden md:block"
              style={{ background: "oklch(0.18 0 0)" }}
            />
            <div className="space-y-8">
              {/* Step 1 */}
              <Reveal>
                <div className="flex gap-6 items-start">
                  <div
                    className="flex-shrink-0 w-12 h-12 flex items-center justify-center text-sm font-bold z-10"
                    style={{
                      background: "oklch(0.09 0 0)",
                      border: "2px solid oklch(0.22 0 0)",
                      fontFamily: "Bebas Neue, sans-serif",
                      fontSize: "1.25rem",
                      color: "var(--silver)",
                      letterSpacing: "0.04em",
                    }}
                  >
                    1
                  </div>
                  <div
                    className="flex-1 p-6"
                    style={{ background: "oklch(0.09 0 0)", border: "1px solid oklch(0.15 0 0)", borderLeft: "3px solid oklch(0.55 0 0)" }}
                  >
                    <div className="flex flex-wrap items-center gap-3 mb-2">
                      <h3
                        style={{ fontFamily: "Bebas Neue, sans-serif", fontSize: "1.75rem", color: "white", letterSpacing: "0.04em" }}
                      >
                        Little Champs
                      </h3>
                      <span
                        className="text-xs tracking-widest uppercase px-2 py-1"
                        style={{ fontFamily: "Barlow, sans-serif", fontWeight: 600, color: "oklch(0.45 0 0)", background: "oklch(0.12 0 0)", border: "1px solid oklch(0.18 0 0)" }}
                      >
                        Ages 4–8
                      </span>
                    </div>
                    <p style={{ fontFamily: "Barlow, sans-serif", fontSize: "0.9375rem", color: "oklch(0.65 0 0)", lineHeight: 1.7 }}>
                      The foundation. Athletes learn body control, basic positions, and how to follow instruction. The goal here is not competition — it is building the habits and love for the sport that carry through their entire career.
                    </p>
                    <p
                      className="mt-3 text-sm"
                      style={{ fontFamily: "Barlow, sans-serif", fontWeight: 600, color: "oklch(0.40 0 0)", letterSpacing: "0.03em" }}
                    >
                      Moves up when: athlete turns 9 and shows consistent attendance and basic position awareness.
                    </p>
                  </div>
                </div>
              </Reveal>
              {/* Arrow */}
              <div className="flex justify-center md:justify-start md:pl-4">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" style={{ color: "oklch(0.25 0 0)" }}>
                  <path d="M12 5v14M6 13l6 6 6-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              {/* Step 2 */}
              <Reveal>
                <div className="flex gap-6 items-start">
                  <div
                    className="flex-shrink-0 w-12 h-12 flex items-center justify-center text-sm font-bold z-10"
                    style={{
                      background: "oklch(0.09 0 0)",
                      border: "2px solid oklch(0.30 0 0)",
                      fontFamily: "Bebas Neue, sans-serif",
                      fontSize: "1.25rem",
                      color: "var(--silver)",
                      letterSpacing: "0.04em",
                    }}
                  >
                    2
                  </div>
                  <div
                    className="flex-1 p-6"
                    style={{ background: "oklch(0.09 0 0)", border: "1px solid oklch(0.15 0 0)", borderLeft: "3px solid var(--silver)" }}
                  >
                    <div className="flex flex-wrap items-center gap-3 mb-2">
                      <h3
                        style={{ fontFamily: "Bebas Neue, sans-serif", fontSize: "1.75rem", color: "white", letterSpacing: "0.04em" }}
                      >
                        World Team
                      </h3>
                      <span
                        className="text-xs tracking-widest uppercase px-2 py-1"
                        style={{ fontFamily: "Barlow, sans-serif", fontWeight: 600, color: "oklch(0.45 0 0)", background: "oklch(0.12 0 0)", border: "1px solid oklch(0.18 0 0)" }}
                      >
                        Ages 9–13
                      </span>
                    </div>
                    <p style={{ fontFamily: "Barlow, sans-serif", fontSize: "0.9375rem", color: "oklch(0.65 0 0)", lineHeight: 1.7 }}>
                      The development years. Athletes drill real technique, compete in live training rounds, and begin building a competition mindset. This is where raw potential becomes real skill. Athletes in this group are expected to show up consistently and work hard.
                    </p>
                    <p
                      className="mt-3 text-sm"
                      style={{ fontFamily: "Barlow, sans-serif", fontWeight: 600, color: "oklch(0.40 0 0)", letterSpacing: "0.03em" }}
                    >
                      Moves up when: athlete turns 14 and demonstrates technical readiness and competitive drive.
                    </p>
                  </div>
                </div>
              </Reveal>
              {/* Arrow */}
              <div className="flex justify-center md:justify-start md:pl-4">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" style={{ color: "oklch(0.25 0 0)" }}>
                  <path d="M12 5v14M6 13l6 6 6-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              {/* Step 3 */}
              <Reveal>
                <div className="flex gap-6 items-start">
                  <div
                    className="flex-shrink-0 w-12 h-12 flex items-center justify-center text-sm font-bold z-10"
                    style={{
                      background: "oklch(0.09 0 0)",
                      border: "2px solid var(--gold)",
                      fontFamily: "Bebas Neue, sans-serif",
                      fontSize: "1.25rem",
                      color: "var(--gold)",
                      letterSpacing: "0.04em",
                    }}
                  >
                    3
                  </div>
                  <div
                    className="flex-1 p-6"
                    style={{ background: "oklch(0.09 0 0)", border: "1px solid oklch(0.15 0 0)", borderLeft: "3px solid var(--gold)" }}
                  >
                    <div className="flex flex-wrap items-center gap-3 mb-2">
                      <h3
                        style={{ fontFamily: "Bebas Neue, sans-serif", fontSize: "1.75rem", color: "white", letterSpacing: "0.04em" }}
                      >
                        Future Olympians
                      </h3>
                      <span
                        className="text-xs tracking-widest uppercase px-2 py-1"
                        style={{ fontFamily: "Barlow, sans-serif", fontWeight: 600, color: "var(--gold)", background: "oklch(0.12 0 0)", border: "1px solid oklch(0.22 0.08 85)" }}
                      >
                        Ages 14+
                      </span>
                    </div>
                    <p style={{ fontFamily: "Barlow, sans-serif", fontSize: "0.9375rem", color: "oklch(0.65 0 0)", lineHeight: 1.7 }}>
                      For athletes with real goals. High-level technique, competition preparation, and the mental discipline to perform under pressure. This group trains like it matters — because it does. Athletes here are expected to compete and represent the program.
                    </p>
                    <p
                      className="mt-3 text-sm"
                      style={{ fontFamily: "Barlow, sans-serif", fontWeight: 600, color: "var(--gold)", letterSpacing: "0.03em", opacity: 0.7 }}
                    >
                      The top of the program. Athletes who reach this level have built the foundation to compete at any level they choose.
                    </p>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
          <Reveal>
            <p
              className="text-center mt-14"
              style={{ fontFamily: "Barlow, sans-serif", fontSize: "0.9375rem", color: "oklch(0.40 0 0)", lineHeight: 1.7 }}
            >
              Not sure which group your athlete belongs in? The assessment places them correctly based on age and experience — no guessing required.
            </p>
          </Reveal>
        </div>
      </section>
      {/* ── Footer ── */}
      <footer
        className="py-10 border-t"
        style={{ background: "oklch(0.04 0 0)", borderColor: "oklch(0.12 0 0)" }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <p
              className="text-white font-bold text-sm tracking-widest uppercase"
              style={{ fontFamily: "Barlow, sans-serif" }}
            >
              The Best Wrestler Reno
            </p>
            <p
              className="text-xs tracking-widest uppercase mt-1"
              style={{ fontFamily: "Barlow, sans-serif", color: "oklch(0.35 0 0)" }}
            >
              Coach Cody · Be The Best
            </p>
          </div>
          <button
            onClick={goHome}
            className="text-[oklch(0.35_0_0)] hover:text-white text-xs tracking-widest uppercase transition-colors"
            style={{ fontFamily: "Barlow, sans-serif", fontWeight: 500 }}
          >
            ← Back to Home
          </button>
        </div>
      </footer>
    </div>
  );
}
