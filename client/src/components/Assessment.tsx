/*
 * Assessment.tsx — The Best Wrestler Reno
 * Design: High-Performance Athletic Brand — black/white/silver
 * Multi-step intake form with smart group placement logic
 * Steps: Athlete Info → Experience & Goals → Result → Confirmation
 */

import { useState } from "react";
import { useLocation } from "wouter";
import {
  AssessmentData,
  PlacementResult,
  getPlacement,
  ExperienceLevel,
  GoalType,
  PreferredDays,
} from "@/lib/assessment";
import { trpc } from "@/lib/trpc";
import { useCustomAuth } from "@/hooks/useCustomAuth";

// ─── Types ────────────────────────────────────────────────────────────────────
type Step = "intro" | "step1" | "step2" | "result" | "confirmation";

interface Props {
  onClose: () => void;
}

// ─── Step indicator ───────────────────────────────────────────────────────────
function StepBar({ current }: { current: number; total: number }) {
  const steps = ["Athlete Info", "Background", "Placement"];
  return (
    <div className="flex items-center gap-2 mb-8">
      {steps.map((label, i) => (
        <div key={label} className="flex items-center gap-2">
          <div className="flex items-center gap-2">
            <div
              className="w-6 h-6 flex items-center justify-center text-xs font-bold transition-all duration-300"
              style={{
                fontFamily: "Barlow, sans-serif",
                background: i < current ? "var(--silver)" : i === current ? "oklch(0.97 0 0)" : "oklch(0.15 0 0)",
                color: i <= current ? "oklch(0.05 0 0)" : "oklch(0.45 0 0)",
              }}
            >
              {i < current ? "✓" : i + 1}
            </div>
            <span
              className="text-xs tracking-widest uppercase hidden sm:block"
              style={{
                fontFamily: "Barlow, sans-serif",
                fontWeight: 500,
                color: i === current ? "oklch(0.97 0 0)" : "oklch(0.40 0 0)",
              }}
            >
              {label}
            </span>
          </div>
          {i < steps.length - 1 && (
            <div
              className="w-8 sm:w-16 h-px mx-1"
              style={{
                background: i < current ? "var(--silver)" : "oklch(0.18 0 0)",
                transition: "background 0.3s",
              }}
            />
          )}
        </div>
      ))}
    </div>
  );
}

// ─── Field wrapper ────────────────────────────────────────────────────────────
function Field({
  label,
  children,
  required,
}: {
  label: string;
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <div>
      <label
        className="block mb-2 text-xs tracking-widest uppercase"
        style={{
          fontFamily: "Barlow, sans-serif",
          fontWeight: 600,
          color: "oklch(0.65 0 0)",
        }}
      >
        {label}
        {required && (
          <span style={{ color: "var(--silver)", marginLeft: "4px" }}>*</span>
        )}
      </label>
      {children}
    </div>
  );
}

// ─── Select Card ──────────────────────────────────────────────────────────────
function SelectCard({
  value,
  selected,
  onClick,
  label,
  sub,
}: {
  value: string;
  selected: boolean;
  onClick: () => void;
  label: string;
  sub?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full text-left p-4 transition-all duration-150"
      style={{
        background: selected ? "oklch(0.12 0 0)" : "oklch(0.09 0 0)",
        border: selected
          ? "1px solid var(--silver)"
          : "1px solid oklch(0.18 0 0)",
        outline: "none",
      }}
    >
      <div className="flex items-center gap-3">
        <div
          className="w-4 h-4 flex-shrink-0 flex items-center justify-center"
          style={{
            border: selected ? "none" : "1px solid oklch(0.30 0 0)",
            background: selected ? "var(--silver)" : "transparent",
          }}
        >
          {selected && (
            <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
              <path
                d="M1 4L3.5 6.5L9 1"
                stroke="oklch(0.05 0 0)"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </div>
        <div>
          <p
            className="text-white"
            style={{
              fontFamily: "Barlow, sans-serif",
              fontWeight: 600,
              fontSize: "0.9375rem",
            }}
          >
            {label}
          </p>
          {sub && (
            <p
              className="mt-0.5"
              style={{
                fontFamily: "Barlow, sans-serif",
                fontSize: "0.8125rem",
                color: "oklch(0.50 0 0)",
              }}
            >
              {sub}
            </p>
          )}
        </div>
      </div>
    </button>
  );
}

// ─── Copy button ──────────────────────────────────────────────────────────────
function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  return (
    <button
      onClick={copy}
      className="text-xs tracking-widest uppercase px-4 py-2 transition-all duration-150"
      style={{
        fontFamily: "Barlow, sans-serif",
        fontWeight: 600,
        background: copied ? "var(--silver)" : "oklch(0.15 0 0)",
        color: copied ? "oklch(0.05 0 0)" : "oklch(0.65 0 0)",
        border: "1px solid oklch(0.22 0 0)",
      }}
    >
      {copied ? "Copied!" : "Copy Message"}
    </button>
  );
}

// ─── Main Assessment Component ────────────────────────────────────────────────
// ─── Multi-Athlete Prompt ─────────────────────────────────────────────────────
function MultiAthletePrompt() {
  const { isAuthenticated } = useCustomAuth();
  const portalHref = isAuthenticated ? "/portal" : "/login";
  return (
    <div
      className="mb-6 p-5"
      style={{
        background: "oklch(0.09 0 0)",
        border: "1px solid oklch(0.15 0 0)",
        borderLeft: "3px solid var(--silver)",
      }}
    >
      <p
        style={{
          fontFamily: "Barlow, sans-serif",
          fontSize: "0.9375rem",
          lineHeight: 1.7,
          color: "oklch(0.70 0 0)",
        }}
      >
        Have more than one athlete?{" "}
        <a
          href={portalHref}
          style={{
            color: "var(--silver)",
            fontWeight: 700,
            textDecoration: "underline",
            textUnderlineOffset: "3px",
          }}
        >
          Click here to add them from your portal after signing in.
        </a>
      </p>
    </div>
  );
}

export default function Assessment({ onClose }: Props) {
  const [step, setStep] = useState<Step>("intro");
  const [data, setData] = useState<Partial<AssessmentData>>({});
  const [result, setResult] = useState<PlacementResult | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [, setLocation] = useLocation();
  const submitMutation = trpc.assessment.submit.useMutation();


  const update = (field: keyof AssessmentData, value: string) => {
    setData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  // ── Step 1 validation ──
  const validateStep1 = () => {
    const errs: Record<string, string> = {};
    if (!data.athleteName?.trim()) errs.athleteName = "Required";
    if (!data.age?.trim()) errs.age = "Required";
    else {
      const n = parseInt(data.age, 10);
      if (isNaN(n) || n < 4 || n > 18) errs.age = "Enter an age between 4 and 18";
    }
    if (!data.parentName?.trim()) errs.parentName = "Required";
    if (!data.phone?.trim()) errs.phone = "Required";
    if (!data.email?.trim()) errs.email = "Required";
    else if (!/^[^@]+@[^@]+\.[^@]+$/.test(data.email)) errs.email = "Enter a valid email address";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // ── Step 2 validation ──
  const validateStep2 = () => {
    const errs: Record<string, string> = {};
    if (!data.experience) errs.experience = "Please select one";
    if (!data.goals) errs.goals = "Please select one";
    if (!data.preferredDays) errs.preferredDays = "Please select one";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const submitAssessment = () => {
    if (!validateStep2()) return;
    const placement = getPlacement(data as AssessmentData);
    setResult(placement);
    setStep("result");
    setTimeout(() => {
      document.getElementById("assessment-result")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 100);
  };

  const handleConfirm = async () => {
    if (!result) return;

    setSubmitting(true);
    try {
      await submitMutation.mutateAsync({
        athleteName: data.athleteName!,
        athleteAge: parseInt(data.age!, 10),
        parentName: data.parentName!,
        phone: data.phone!,
        email: data.email!,
        experience: data.experience!,
        goals: data.goals!,
        preferredDays: data.preferredDays!,
        placedGroup: result.group,
        placedGroupTag: result.group.split(" ")[0],
        placedScheduleDays: result.schedule[0] ?? "",
        placedScheduleTime: result.schedule[1] ?? "",
      });
      setStep("confirmation");
      // Auto-redirect to /register so parent can create their account
      setTimeout(() => setLocation("/register?email=" + encodeURIComponent(data.email ?? "")), 2500);
    } catch (err) {
      console.error("Assessment submit failed:", err);
    } finally {
      setSubmitting(false);
    }
  };

  const currentStepNum =
    step === "step1" ? 0 : step === "step2" ? 1 : step === "result" || step === "confirmation" ? 2 : -1;

  return (
    <section
      className="py-24"
      style={{ background: "oklch(0.06 0 0)", borderTop: "1px solid oklch(0.13 0 0)" }}
    >
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-start justify-between mb-10">
          <div>
            <p className="section-label mb-3">Athlete Assessment</p>
            <h2
              className="text-white"
              style={{
                fontFamily: "Bebas Neue, sans-serif",
                fontSize: "clamp(2rem, 5vw, 3.5rem)",
                lineHeight: 1.0,
              }}
            >
            Athlete
            <br />
            <span style={{ color: "var(--silver)" }}>Assessment</span>
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-[oklch(0.40_0_0)] hover:text-white transition-colors p-2"
            aria-label="Close assessment"
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path
                d="M4 4L16 16M16 4L4 16"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        {/* Step bar (only during form steps) */}
        {(step === "step1" || step === "step2" || step === "result") && (
          <StepBar current={currentStepNum} total={3} />
        )}

        {/* ── Intro ── */}
        {step === "intro" && (
          <div>
            <p
              className="text-[oklch(0.65_0_0)] mb-8 max-w-xl"
              style={{ fontFamily: "Barlow, sans-serif", lineHeight: 1.7 }}
            >
              We use this to place your athlete in the right group and give you a clear next step. Five questions. Two minutes. No guessing.
            </p>
            <div className="space-y-4 mb-8">
              {[
                "Athlete name, age, and contact information",
                "Current experience level and background",
                "Goals and preferred training schedule",
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-4">
                  <div
                    className="w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0"
                    style={{
                      background: "oklch(0.12 0 0)",
                      color: "var(--silver)",
                      fontFamily: "Barlow, sans-serif",
                    }}
                  >
                    {i + 1}
                  </div>
                  <p
                    className="text-[oklch(0.70_0_0)]"
                    style={{ fontFamily: "Barlow, sans-serif" }}
                  >
                    {item}
                  </p>
                </div>
              ))}
            </div>
            <button onClick={() => setStep("step1")} className="btn-primary">
              Start Your Athlete's Assessment
            </button>
          </div>
        )}

        {/* ── Step 1: Athlete Info ── */}
        {step === "step1" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <Field label="Athlete Name" required>
                <input
                  className="input-dark"
                  placeholder="First and last name"
                  value={data.athleteName || ""}
                  onChange={(e) => update("athleteName", e.target.value)}
                />
                {errors.athleteName && (
                  <p className="text-xs mt-1" style={{ color: "oklch(0.65 0.18 25)" }}>
                    {errors.athleteName}
                  </p>
                )}
              </Field>

              <Field label="Athlete Age" required>
                <input
                  className="input-dark"
                  placeholder="Age (4–18)"
                  type="number"
                  min={4}
                  max={18}
                  value={data.age || ""}
                  onChange={(e) => update("age", e.target.value)}
                />
                {errors.age && (
                  <p className="text-xs mt-1" style={{ color: "oklch(0.65 0.18 25)" }}>
                    {errors.age}
                  </p>
                )}
              </Field>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <Field label="Parent / Guardian Name" required>
                <input
                  className="input-dark"
                  placeholder="Full name"
                  value={data.parentName || ""}
                  onChange={(e) => update("parentName", e.target.value)}
                />
                {errors.parentName && (
                  <p className="text-xs mt-1" style={{ color: "oklch(0.65 0.18 25)" }}>
                    {errors.parentName}
                  </p>
                )}
              </Field>

              <Field label="Phone Number" required>
                <input
                  className="input-dark"
                  placeholder="(775) 000-0000"
                  type="tel"
                  value={data.phone || ""}
                  onChange={(e) => update("phone", e.target.value)}
                />
                {errors.phone && (
                  <p className="text-xs mt-1" style={{ color: "oklch(0.65 0.18 25)" }}>
                    {errors.phone}
                  </p>
                )}
              </Field>
              <Field label="Parent Email" required>
                <input
                  className="input-dark"
                  placeholder="you@example.com"
                  type="email"
                  value={data.email || ""}
                  onChange={(e) => update("email", e.target.value)}
                />
                {errors.email && (
                  <p className="text-xs mt-1" style={{ color: "oklch(0.65 0.18 25)" }}>
                    {errors.email}
                  </p>
                )}
              </Field>
            </div>

            <div className="flex justify-end pt-4">
              <button
                onClick={() => { if (validateStep1()) setStep("step2"); }}
                className="btn-primary"
              >
                Continue →
              </button>
            </div>
          </div>
        )}

        {/* ── Step 2: Experience & Goals ── */}
        {step === "step2" && (
          <div className="space-y-8">
            {/* Experience */}
            <Field label="Current Experience Level" required>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                {(
                  [
                    { v: "none", label: "No Experience", sub: "Never wrestled before" },
                    { v: "beginner", label: "Beginner", sub: "Less than 1 year" },
                    { v: "intermediate", label: "Intermediate", sub: "1–3 years" },
                    { v: "advanced", label: "Advanced", sub: "3+ years / competed" },
                  ] as { v: ExperienceLevel; label: string; sub: string }[]
                ).map((opt) => (
                  <SelectCard
                    key={opt.v}
                    value={opt.v}
                    selected={data.experience === opt.v}
                    onClick={() => update("experience", opt.v)}
                    label={opt.label}
                    sub={opt.sub}
                  />
                ))}
              </div>
              {errors.experience && (
                <p className="text-xs mt-2" style={{ color: "oklch(0.65 0.18 25)" }}>
                  {errors.experience}
                </p>
              )}
            </Field>

            {/* Goals */}
            <Field label="Primary Goal" required>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                {(
                  [
                    { v: "fitness", label: "Fitness & Activity", sub: "Stay active and healthy" },
                    { v: "confidence", label: "Confidence & Discipline", sub: "Build character" },
                    { v: "competition", label: "Compete & Win", sub: "Tournaments and medals" },
                    { v: "college", label: "College / Elite Path", sub: "Long-term athletic career" },
                    { v: "fun", label: "Fun & Friends", sub: "Enjoy the sport" },
                  ] as { v: GoalType; label: string; sub: string }[]
                ).map((opt) => (
                  <SelectCard
                    key={opt.v}
                    value={opt.v}
                    selected={data.goals === opt.v}
                    onClick={() => update("goals", opt.v)}
                    label={opt.label}
                    sub={opt.sub}
                  />
                ))}
              </div>
              {errors.goals && (
                <p className="text-xs mt-2" style={{ color: "oklch(0.65 0.18 25)" }}>
                  {errors.goals}
                </p>
              )}
            </Field>

            {/* Preferred Days */}
            <Field label="Preferred Training Days" required>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                {(
                  [
                    { v: "mon-wed", label: "Mon & Wed Only", sub: "2 days per week" },
                    { v: "mon-thu", label: "Mon–Thu", sub: "4 days per week" },
                    { v: "saturday", label: "Saturday Only", sub: "Weekend training" },
                    { v: "any", label: "Any / Flexible", sub: "Open to all options" },
                  ] as { v: PreferredDays; label: string; sub: string }[]
                ).map((opt) => (
                  <SelectCard
                    key={opt.v}
                    value={opt.v}
                    selected={data.preferredDays === opt.v}
                    onClick={() => update("preferredDays", opt.v)}
                    label={opt.label}
                    sub={opt.sub}
                  />
                ))}
              </div>
              {errors.preferredDays && (
                <p className="text-xs mt-2" style={{ color: "oklch(0.65 0.18 25)" }}>
                  {errors.preferredDays}
                </p>
              )}
            </Field>

            <div className="flex items-center justify-between pt-4">
              <button
                onClick={() => setStep("step1")}
                className="text-[oklch(0.45_0_0)] hover:text-white text-sm tracking-widest uppercase transition-colors"
                style={{ fontFamily: "Barlow, sans-serif", fontWeight: 600 }}
              >
                ← Back
              </button>
              <button onClick={submitAssessment} className="btn-primary">
                See My Athlete's Placement →
              </button>
            </div>
          </div>
        )}

        {/* ── Result ── */}
        {step === "result" && result && (
          <div id="assessment-result">
            {/* Recommendation banner */}
            <div
              className="p-8 mb-8"
              style={{
                background: "oklch(0.09 0 0)",
                borderTop: "3px solid var(--silver)",
              }}
            >
              <p
                className="text-xs tracking-widest uppercase mb-3"
                style={{
                  fontFamily: "Barlow, sans-serif",
                  fontWeight: 600,
                  color: "var(--silver)",
                }}
              >
                Your Athlete's Starting Point
              </p>
              <p
                className="text-[oklch(0.60_0_0)] mb-2"
                style={{ fontFamily: "Barlow, sans-serif", fontSize: "0.9375rem", lineHeight: 1.5 }}
              >
                Based on your answers, we recommend:
              </p>
              <h3
                className="text-white mb-1"
                style={{
                  fontFamily: "Bebas Neue, sans-serif",
                  fontSize: "clamp(2rem, 5vw, 3.5rem)",
                  lineHeight: 1.0,
                }}
              >
                {result.group}
              </h3>
              <p
                className="mb-3"
                style={{
                  fontFamily: "Barlow, sans-serif",
                  fontWeight: 600,
                  fontSize: "0.875rem",
                  color: "var(--silver-dim)",
                  letterSpacing: "0.05em",
                }}
              >
                {result.ageRange}
              </p>
              {/* Pricing */}
              <div className="flex items-baseline gap-2 mb-4">
                <span
                  style={{
                    fontFamily: "Bebas Neue, sans-serif",
                    fontSize: "2.25rem",
                    lineHeight: 1,
                    color: "var(--gold)",
                    letterSpacing: "0.02em",
                  }}
                >
                  ${result.monthlyPrice}
                </span>
                <span
                  style={{
                    fontFamily: "Barlow, sans-serif",
                    fontWeight: 600,
                    fontSize: "0.8125rem",
                    color: "oklch(0.50 0 0)",
                    letterSpacing: "0.04em",
                    textTransform: "uppercase",
                  }}
                >
                  / month  ·  {result.frequency}
                </span>
              </div>
              <p
                className="text-[oklch(0.65_0_0)]"
                style={{ fontFamily: "Barlow, sans-serif", lineHeight: 1.7 }}
              >
                {result.description}
              </p>
              {/* Confidence builder */}
              <div className="mt-6 pt-6" style={{ borderTop: "1px solid oklch(0.15 0 0)" }}>
                <p
                  className="text-xs tracking-widest uppercase mb-3"
                  style={{ fontFamily: "Barlow, sans-serif", fontWeight: 600, color: "oklch(0.40 0 0)" }}
                >
                  This is where your athlete begins building:
                </p>
                <div className="flex flex-wrap gap-3">
                  {["Confidence", "Discipline", "Real wrestling skills"].map((item) => (
                    <span
                      key={item}
                      className="px-3 py-1 text-xs tracking-widest uppercase"
                      style={{
                        fontFamily: "Barlow, sans-serif",
                        fontWeight: 600,
                        background: "oklch(0.12 0 0)",
                        color: "var(--silver)",
                        border: "1px solid oklch(0.20 0 0)",
                      }}
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Best practice times */}
            <div className="mb-8">
              <p
                className="section-label mb-4"
              >
                Best time to start:
              </p>
              <div
                className="p-6"
                style={{
                  background: "oklch(0.09 0 0)",
                  border: "1px solid oklch(0.15 0 0)",
                }}
              >
                {result.schedule.map((line, i) => (
                  <p
                    key={i}
                    className={i === 0 ? "text-white" : ""}
                    style={{
                      fontFamily: i === 0 ? "Barlow, sans-serif" : "Bebas Neue, sans-serif",
                      fontWeight: i === 0 ? 600 : 400,
                      fontSize: i === 0 ? "0.9375rem" : "1.5rem",
                      color: i === 0 ? "oklch(0.80 0 0)" : "var(--silver)",
                      letterSpacing: i === 0 ? "0.02em" : "0.04em",
                      marginTop: i > 0 ? "0.25rem" : 0,
                    }}
                  >
                    {line}
                  </p>
                ))}
              </div>
            </div>

            {/* Next steps */}
            <div className="mb-8">
              <p className="section-label mb-4">Next Steps</p>
              <div className="space-y-3">
                {result.nextSteps.map((step, i) => (
                  <div key={i} className="flex items-start gap-4">
                    <div
                      className="w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5"
                      style={{
                        background: "oklch(0.12 0 0)",
                        color: "var(--silver)",
                        fontFamily: "Barlow, sans-serif",
                      }}
                    >
                      {i + 1}
                    </div>
                    <p
                      className="text-[oklch(0.70_0_0)]"
                      style={{ fontFamily: "Barlow, sans-serif", lineHeight: 1.6 }}
                    >
                      {step}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Urgency + CTA buttons */}
            <div
              className="mb-6 p-4 text-center"
              style={{
                background: "oklch(0.09 0 0)",
                border: "1px solid oklch(0.15 0 0)",
                borderLeft: "3px solid var(--silver)",
              }}
            >
              <p
                style={{
                  fontFamily: "Barlow, sans-serif",
                  fontWeight: 700,
                  fontSize: "0.9375rem",
                  color: "var(--silver)",
                  letterSpacing: "0.04em",
                }}
              >
                Most athletes start this week.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={handleConfirm}
                disabled={submitting}
                className="btn-primary"
                style={{ opacity: submitting ? 0.6 : 1 }}
              >
                {submitting ? "Saving..." : "Submit & Create Account"}
              </button>
              <button
                onClick={() => { window.location.href = "/programs#schedule"; }}
                className="btn-outline"
              >
                <span>View Full Schedule</span>
              </button>
            </div>
          </div>
        )}

        {/* ── Confirmation ── */}
        {step === "confirmation" && result && (
          <div>
            {/* Confirmation message */}
            <div
              className="p-8 mb-8 text-center"
              style={{
                background: "oklch(0.09 0 0)",
                border: "1px solid oklch(0.18 0 0)",
              }}
            >
              {/* Checkmark */}
              <div
                className="w-14 h-14 mx-auto mb-6 flex items-center justify-center"
                style={{ background: "var(--silver)" }}
              >
                <svg width="24" height="20" viewBox="0 0 24 20" fill="none">
                  <path
                    d="M2 10L8 16L22 2"
                    stroke="oklch(0.05 0 0)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              <h3
                className="text-white mb-3"
                style={{
                  fontFamily: "Bebas Neue, sans-serif",
                  fontSize: "2.5rem",
                  lineHeight: 1.0,
                }}
              >
                Assessment Received
              </h3>
              <p
                className="text-[oklch(0.65_0_0)] max-w-sm mx-auto"
                style={{ fontFamily: "Barlow, sans-serif", lineHeight: 1.7 }}
              >
                Coach Cody will reach out directly with your athlete’s placement and next steps. Keep an eye on your phone.
              </p>
            </div>

            {/* Follow-up message template */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <p className="section-label">Coach Cody Follow-Up Template</p>
                <CopyButton text={result.followUpMessage} />
              </div>
              <div
                className="p-6"
                style={{
                  background: "oklch(0.09 0 0)",
                  border: "1px solid oklch(0.15 0 0)",
                  borderLeft: "3px solid var(--silver)",
                }}
              >
                <pre
                  className="text-[oklch(0.70_0_0)] whitespace-pre-wrap"
                  style={{
                    fontFamily: "Barlow, sans-serif",
                    lineHeight: 1.8,
                    fontSize: "0.9375rem",
                  }}
                >
                  {result.followUpMessage}
                </pre>
              </div>
              <p
                className="text-xs mt-3"
                style={{
                  fontFamily: "Barlow, sans-serif",
                  color: "oklch(0.40 0 0)",
                }}
              >
                Pre-filled for Coach Cody. Copy and send via text or Band.
              </p>
            </div>

            {/* Summary card */}
            <div
              className="p-6 mb-8"
              style={{
                background: "oklch(0.09 0 0)",
                border: "1px solid oklch(0.15 0 0)",
              }}
            >
              <p className="section-label mb-4">Your Summary</p>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: "Athlete", value: data.athleteName || "—" },
                  { label: "Age", value: data.age ? `${data.age} years old` : "—" },
                  { label: "Parent", value: data.parentName || "—" },
                  { label: "Phone", value: data.phone || "—" },
                  { label: "Recommended Group", value: result.group },
                  { label: "Practice Time", value: result.schedule.join(" · ") },
                ].map((row) => (
                  <div key={row.label}>
                    <p
                      className="text-xs tracking-widest uppercase mb-1"
                      style={{
                        fontFamily: "Barlow, sans-serif",
                        fontWeight: 600,
                        color: "oklch(0.40 0 0)",
                      }}
                    >
                      {row.label}
                    </p>
                    <p
                      className="text-white"
                      style={{
                        fontFamily: "Barlow, sans-serif",
                        fontWeight: 500,
                        fontSize: "0.9375rem",
                      }}
                    >
                      {row.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Multi-athlete prompt */}
            <MultiAthletePrompt />
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={() => setLocation("/register?email=" + encodeURIComponent(data.email ?? ""))}
                className="btn-primary"
              >
                Create Account
              </button>
              <button
                onClick={() => {
                  setStep("intro");
                  setData({});
                  setResult(null);
                  onClose();
                }}
                className="btn-outline"
              >
                <span>Back to Site</span>
              </button>
              <button
                onClick={() => {
                  setStep("intro");
                  setData({});
                  setResult(null);
                }}
                className="text-[oklch(0.45_0_0)] hover:text-white text-sm tracking-widest uppercase transition-colors px-4"
                style={{ fontFamily: "Barlow, sans-serif", fontWeight: 600 }}
              >
                Start New Assessment
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
