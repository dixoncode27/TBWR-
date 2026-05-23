/**
 * FAQ.tsx — Frequently Asked Questions
 * Accordion-style Q&A grouped by category.
 * Matches the site's dark gold-accent design language.
 */
import { useState } from "react";
import { Link } from "wouter";

const FAQS: { category: string; items: { q: string; a: string }[] }[] = [
  {
    category: "Getting Started",
    items: [
      {
        q: "Does my child need wrestling experience to join?",
        a: "No experience is required. We welcome complete beginners — most of our Little Champs have never wrestled before. Coach Cody evaluates each athlete and places them in the right group based on age and ability, not prior experience.",
      },
      {
        q: "What age groups do you accept?",
        a: "We train athletes ages 4–18+. Little Champs is for ages 4–8, World Team for ages 9–13, and Future Olympians for ages 14 and up. If your child is on the edge of an age range, take the assessment and Coach Cody will place them appropriately.",
      },
      {
        q: "How do I sign my child up?",
        a: "Start by completing the free Athlete Assessment on our website. It takes about 2 minutes and tells you exactly which group your child belongs in. After that, come to a practice — no gear required for the first visit. When you're ready to commit, sign up by paying tuition through the parent portal.",
      },
      {
        q: "Do you offer a trial period?",
        a: "We encourage families to come watch a practice before committing. There is no formal trial period — when your athlete is ready to be part of the team, you sign up by paying tuition. Coach Cody will reach out after your assessment to confirm your first practice.",
      },
      {
        q: "Where are you located?",
        a: "We train at 865 Deming Way, Sparks, NV 89431. Parking is available on-site. The facility is inside a commercial building — look for the TBWR signage.",
      },
    ],
  },
  {
    category: "Programs & Schedule",
    items: [
      {
        q: "What are the practice days and times?",
        a: "Little Champs practice Monday & Thursday 5:30–6:15 PM. World Team and Future Olympians practice Monday–Thursday 6:15–7:45 PM. All groups are welcome at Friday Open Mat 6:00–7:30 PM for extra sparring and open drilling.",
      },
      {
        q: "What is the Competition Team add-on?",
        a: "The Competition Team add-on ($50/month) is for active members who want to compete at tournaments. It includes additional coaching, tournament prep, and team travel coordination. Athletes must be enrolled in a base program first.",
      },
      {
        q: "How do athletes move from one group to another?",
        a: "Progression is based on age, skill development, and Coach Cody's evaluation — not a fixed timeline. Little Champs typically advance to World Team around age 8–9 when they demonstrate foundational technique and mat awareness. World Team athletes move to Future Olympians when they show advanced technique, competition readiness, and the maturity to handle high-intensity training.",
      },
      {
        q: "What if my child misses a practice?",
        a: "Life happens. There are no penalties for missing practice. We ask that parents communicate through the Band app so Coach Cody can plan accordingly. Consistent attendance is encouraged because repetition is how athletes improve.",
      },
    ],
  },
  {
    category: "Pricing & Payment",
    items: [
      {
        q: "How much does it cost?",
        a: "Pricing is shown after you complete the Athlete Assessment, so you see the exact program your child is placed in. Tuition is paid monthly through the parent portal via Stripe. We also offer drop-in sessions, private training, and a premium 1:1 assessment with Coach Cody.",
      },
      {
        q: "When do I pay?",
        a: "You pay when your athlete is ready to commit and join the team. After your first practice, if you decide TBWR is the right fit, log into the parent portal and click 'Pay Monthly Tuition.' Payment is handled securely through Stripe.",
      },
      {
        q: "Is there a registration fee?",
        a: "No registration fee. You pay monthly tuition only when you're ready to commit.",
      },
      {
        q: "What payment methods do you accept?",
        a: "All major credit and debit cards are accepted through Stripe. Payment is processed securely — we never store your card information.",
      },
      {
        q: "Can I cancel my membership?",
        a: "Yes. Contact Coach Cody directly to cancel. There are no long-term contracts.",
      },
    ],
  },
  {
    category: "First Practice",
    items: [
      {
        q: "What should my child wear to their first practice?",
        a: "Athletic clothes and clean sneakers or wrestling shoes. No special gear is required for the first visit. Bring a water bottle. Leave jewelry at home.",
      },
      {
        q: "Can parents watch practice?",
        a: "Yes. Parents are welcome to watch from the designated viewing area. We ask that parents do not coach from the sideline during practice — let Coach Cody do his job. Your support and encouragement after practice means everything.",
      },
      {
        q: "What happens on the first day?",
        a: "Coach Cody will introduce your athlete to the group, run them through a warm-up, and work them into the drills at an appropriate level. No pressure, no embarrassment — every athlete starts somewhere. Most kids leave their first practice excited to come back.",
      },
      {
        q: "Is wrestling safe for young kids?",
        a: "Wrestling is one of the safest contact sports when coached properly. Coach Cody prioritizes technique and controlled training over reckless intensity. All athletes are matched with appropriate partners. Injuries happen in any sport, but our training environment is structured to minimize risk.",
      },
    ],
  },
  {
    category: "Communication & Community",
    items: [
      {
        q: "How do I stay updated on schedule changes and announcements?",
        a: "All schedule changes, practice reminders, and tournament announcements are posted through the Band app. Download Band and join the TBWR Reno group — the invite link is in your parent portal under the Community tab.",
      },
      {
        q: "How do I contact Coach Cody?",
        a: "Call or text Coach Cody directly at (909) 243-8187. He's responsive and prefers direct communication. For non-urgent questions, the Band app is the best channel.",
      },
      {
        q: "What are the parent expectations?",
        a: "Drop off and pick up on time. Let Coach Cody coach — don't give instructions from the sideline. Encourage effort over results. Keep communication open and respectful. Support your athlete's development with patience — wrestling is a long-term investment.",
      },
    ],
  },
];

function AccordionItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div
      style={{
        borderBottom: "1px solid oklch(0.13 0 0)",
      }}
    >
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-start justify-between gap-4 py-5 text-left"
        style={{ background: "transparent", border: "none", cursor: "pointer" }}
      >
        <span
          style={{
            fontFamily: "Barlow, sans-serif",
            fontWeight: 600,
            fontSize: "1rem",
            color: open ? "var(--gold)" : "white",
            lineHeight: 1.4,
            transition: "color 0.15s",
          }}
        >
          {q}
        </span>
        <svg
          width="18"
          height="18"
          viewBox="0 0 18 18"
          fill="none"
          style={{
            flexShrink: 0,
            marginTop: "2px",
            color: "oklch(0.45 0 0)",
            transform: open ? "rotate(180deg)" : "none",
            transition: "transform 0.2s",
          }}
        >
          <path d="M4 6l5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && (
        <p
          className="pb-5"
          style={{
            fontFamily: "Barlow, sans-serif",
            fontSize: "0.9375rem",
            color: "oklch(0.65 0 0)",
            lineHeight: 1.7,
            margin: 0,
          }}
        >
          {a}
        </p>
      )}
    </div>
  );
}

export default function FAQ() {
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "oklch(0.05 0 0)",
        color: "white",
        fontFamily: "Barlow, sans-serif",
      }}
    >
      {/* Nav */}
      <nav
        className="flex items-center justify-between px-6 py-4"
        style={{ borderBottom: "1px solid oklch(0.10 0 0)" }}
      >
        <Link href="/">
          <span
            style={{
              fontFamily: "Bebas Neue, sans-serif",
              fontSize: "1.25rem",
              letterSpacing: "0.08em",
              color: "white",
              cursor: "pointer",
            }}
          >
            THE BEST WRESTLER <span style={{ color: "var(--gold)" }}>RENO</span>
          </span>
        </Link>
        <Link href="/">
          <span
            style={{
              fontFamily: "Barlow, sans-serif",
              fontSize: "0.8rem",
              color: "oklch(0.55 0 0)",
              letterSpacing: "0.05em",
              textTransform: "uppercase",
              cursor: "pointer",
            }}
          >
            ← Back to Site
          </span>
        </Link>
      </nav>

      {/* Hero */}
      <div
        className="px-6 py-16 text-center"
        style={{ borderBottom: "1px solid oklch(0.10 0 0)" }}
      >
        <p
          className="text-xs tracking-widest uppercase mb-4"
          style={{ fontFamily: "Barlow, sans-serif", fontWeight: 600, color: "var(--gold)" }}
        >
          Parent Resources
        </p>
        <h1
          style={{
            fontFamily: "Bebas Neue, sans-serif",
            fontSize: "clamp(3rem, 10vw, 5rem)",
            lineHeight: 1.0,
            letterSpacing: "0.03em",
            color: "white",
            margin: 0,
          }}
        >
          Frequently Asked{" "}
          <span style={{ color: "var(--gold)" }}>Questions</span>
        </h1>
        <p
          className="mt-4 max-w-xl mx-auto"
          style={{
            fontFamily: "Barlow, sans-serif",
            fontSize: "1.0625rem",
            color: "oklch(0.55 0 0)",
            lineHeight: 1.6,
          }}
        >
          Everything parents need to know before their athlete's first practice.
        </p>
      </div>

      {/* FAQ Sections */}
      <div className="max-w-3xl mx-auto px-6 py-12">
        {FAQS.map((section) => (
          <div key={section.category} className="mb-12">
            <h2
              className="mb-2"
              style={{
                fontFamily: "Barlow Condensed, sans-serif",
                fontWeight: 700,
                fontSize: "0.75rem",
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                color: "var(--gold)",
              }}
            >
              {section.category}
            </h2>
            <div style={{ borderTop: "1px solid oklch(0.13 0 0)" }}>
              {section.items.map((item) => (
                <AccordionItem key={item.q} q={item.q} a={item.a} />
              ))}
            </div>
          </div>
        ))}

        {/* CTA */}
        <div
          className="mt-8 p-8 text-center"
          style={{
            background: "oklch(0.07 0 0)",
            border: "1px solid oklch(0.13 0 0)",
            borderTop: "3px solid var(--gold)",
          }}
        >
          <h3
            style={{
              fontFamily: "Bebas Neue, sans-serif",
              fontSize: "1.75rem",
              letterSpacing: "0.05em",
              color: "white",
              margin: "0 0 0.5rem 0",
            }}
          >
            Still Have Questions?
          </h3>
          <p
            style={{
              fontFamily: "Barlow, sans-serif",
              fontSize: "0.9375rem",
              color: "oklch(0.55 0 0)",
              margin: "0 0 1.5rem 0",
            }}
          >
            Coach Cody is happy to talk through any concerns before your first visit.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href="tel:9092438187"
              style={{
                display: "inline-block",
                padding: "0.75rem 2rem",
                background: "var(--gold)",
                color: "black",
                fontFamily: "Barlow Condensed, sans-serif",
                fontWeight: 700,
                fontSize: "0.9rem",
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                textDecoration: "none",
              }}
            >
              Call Coach Cody
            </a>
            <Link href="/">
              <span
                style={{
                  display: "inline-block",
                  padding: "0.75rem 2rem",
                  background: "transparent",
                  color: "white",
                  fontFamily: "Barlow Condensed, sans-serif",
                  fontWeight: 700,
                  fontSize: "0.9rem",
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  border: "1px solid oklch(0.25 0 0)",
                  cursor: "pointer",
                }}
              >
                Start the Assessment
              </span>
            </Link>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer
        className="px-6 py-8 text-center"
        style={{ borderTop: "1px solid oklch(0.10 0 0)" }}
      >
        <p style={{ fontFamily: "Barlow, sans-serif", fontSize: "0.8rem", color: "oklch(0.35 0 0)" }}>
          THE BEST WRESTLER RENO · COACH CODY · (909) 243-8187
        </p>
      </footer>
    </div>
  );
}
