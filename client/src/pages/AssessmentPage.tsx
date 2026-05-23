/**
 * AssessmentPage.tsx — The Best Wrestler Reno
 * Dedicated full-page assessment at /assessment
 * Wraps the Assessment component in a full-page layout with nav and footer.
 */
import { useLocation } from "wouter";
import Assessment from "@/components/Assessment";

// ─── Minimal Nav ──────────────────────────────────────────────────────────────
function Nav() {
  const [, setLocation] = useLocation();
  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4"
      style={{
        background: "oklch(0.05 0 0)",
        borderBottom: "1px solid oklch(0.10 0 0)",
      }}
    >
      <button
        onClick={() => setLocation("/")}
        className="flex flex-col gap-0.5"
        style={{ lineHeight: 1 }}
      >
        <span
          className="text-white font-bold text-sm tracking-widest uppercase"
          style={{ fontFamily: "Barlow, sans-serif" }}
        >
          The Best Wrestler
        </span>
        <span
          className="text-xs tracking-widest uppercase"
          style={{ fontFamily: "Barlow, sans-serif", color: "var(--silver-dim)" }}
        >
          Reno
        </span>
      </button>
      <button
        onClick={() => setLocation("/")}
        className="text-xs tracking-widest uppercase transition-colors duration-200"
        style={{
          fontFamily: "Barlow, sans-serif",
          fontWeight: 600,
          color: "oklch(0.45 0 0)",
        }}
        onMouseEnter={(e) => (e.currentTarget.style.color = "oklch(0.80 0 0)")}
        onMouseLeave={(e) => (e.currentTarget.style.color = "oklch(0.45 0 0)")}
      >
        ← Back to Site
      </button>
    </nav>
  );
}

// ─── Minimal Footer ───────────────────────────────────────────────────────────
function Footer() {
  return (
    <footer
      className="py-8 border-t text-center"
      style={{
        background: "oklch(0.04 0 0)",
        borderColor: "oklch(0.10 0 0)",
      }}
    >
      <p
        className="text-xs tracking-widest uppercase"
        style={{ fontFamily: "Barlow, sans-serif", color: "oklch(0.30 0 0)" }}
      >
        The Best Wrestler Reno · Coach Cody ·{" "}
        <a
          href="tel:+19092439107"
          style={{ color: "oklch(0.35 0 0)" }}
        >
          (909) 243-9107
        </a>
      </p>
    </footer>
  );
}

// ─── Assessment Page ──────────────────────────────────────────────────────────
export default function AssessmentPage() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "oklch(0.05 0 0)" }}>
      <Nav />
      {/* Top padding to clear fixed nav */}
      <div className="flex-1 pt-20">
        <Assessment onClose={() => setLocation("/")} />
      </div>
      <Footer />
    </div>
  );
}
