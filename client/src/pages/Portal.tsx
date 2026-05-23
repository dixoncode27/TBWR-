/**
 * Portal.tsx — redesigned mobile-first parent account experience.
 * Layout goals: app-like cards, simple sections, sticky bottom nav, gold TBWR branding.
 */
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useCustomAuth } from "@/hooks/useCustomAuth";
import { toast } from "sonner";

type AthleteProfile = {
  id: number;
  athleteName: string;
  athleteAge: number;
  parentName: string;
  phone: string;
  email: string;
  experience: string;
  goals: string;
  preferredDays: string;
  placedGroup: string;
  placedGroupTag: string;
  placedScheduleDays: string;
  placedScheduleTime: string;
  status: "pending" | "active" | "inactive";
  createdAt: Date;
  updatedAt: Date;
};

type Section = "home" | "progress" | "schedule" | "learn" | "account";

const GOLD = "var(--silver)";
const SCHEDULE_MAP: Record<string, { days: string; time: string; note?: string }[]> = {
  "Little Champs": [
    { days: "Monday & Thursday", time: "5:30 – 6:15 PM", note: "Youth foundations" },
    { days: "Friday Open Mat", time: "6:00 – 7:30 PM", note: "Optional extra mat time" },
  ],
  "World Team": [
    { days: "Monday – Thursday", time: "6:15 – 7:45 PM", note: "Skill, drilling, live wrestling" },
    { days: "Friday Open Mat", time: "6:00 – 7:30 PM", note: "Optional refinement" },
  ],
  "Future Olympians": [
    { days: "Monday – Thursday", time: "6:15 – 7:45 PM", note: "Advanced training" },
    { days: "Friday Open Mat", time: "6:00 – 7:30 PM", note: "Optional refinement" },
  ],
};

const BRING_MAP: Record<string, string[]> = {
  "Little Champs": ["Athletic clothes", "Wrestling shoes or clean sneakers", "Water bottle", "Good listening attitude"],
  "World Team": ["Wrestling shoes", "Headgear", "Water bottle", "Optional notebook"],
  "Future Olympians": ["Wrestling shoes", "Headgear", "Knee pads recommended", "Water bottle", "Notebook"],
};

const FOCUS_MAP: Record<string, string[]> = {
  "Little Champs": ["Body awareness", "Basic positions", "Listening skills", "Confidence"],
  "World Team": ["Takedowns", "Defense", "Live rounds", "Competition habits"],
  "Future Olympians": ["Advanced systems", "Match strategy", "Pressure training", "Long-term development"],
};

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function Card({ children, className = "", gold = false }: { children: ReactNode; className?: string; gold?: boolean }) {
  return (
    <section
      className={cx("rounded-[22px] p-5 shadow-2xl", className)}
      style={{
        background: "linear-gradient(180deg, oklch(0.095 0 0), oklch(0.07 0 0))",
        border: gold ? `1px solid ${GOLD}` : "1px solid oklch(0.16 0 0)",
        boxShadow: "0 18px 50px oklch(0 0 0 / 0.35)",
      }}
    >
      {children}
    </section>
  );
}

function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.22em]" style={{ color: GOLD, fontFamily: "Barlow, sans-serif" }}>
      {children}
    </p>
  );
}

function Button({ children, onClick, disabled, variant = "gold" }: { children: ReactNode; onClick?: () => void; disabled?: boolean; variant?: "gold" | "dark" }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="min-h-12 w-full rounded-2xl px-5 py-3 text-sm font-black uppercase tracking-[0.16em] transition active:scale-[0.99] disabled:opacity-50"
      style={{
        fontFamily: "Barlow, sans-serif",
        background: variant === "gold" ? GOLD : "oklch(0.12 0 0)",
        color: variant === "gold" ? "oklch(0.05 0 0)" : "white",
        border: variant === "gold" ? "none" : "1px solid oklch(0.20 0 0)",
      }}
    >
      {children}
    </button>
  );
}

function StatusBadge({ status }: { status: string }) {
  const label = status === "active" ? "Active" : status === "pending" ? "Pending" : "Inactive";
  const color = status === "active" ? "oklch(0.70 0.15 145)" : status === "pending" ? GOLD : "oklch(0.55 0 0)";
  return <span className="rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em]" style={{ color, border: `1px solid ${color}`, fontFamily: "Barlow, sans-serif" }}>{label}</span>;
}

function Icon({ name }: { name: string }) {
  const path: Record<string, string> = {
    home: "M3 8.5 9 3l6 5.5V15a1 1 0 0 1-1 1h-3v-5H7v5H4a1 1 0 0 1-1-1z",
    progress: "M3 14h12M5 11l3-3 2 2 4-5M5 11v3M8 8v6M10 10v4M14 5v9",
    schedule: "M5 2v3M13 2v3M3 6h12M4 4h10a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z",
    learn: "M4 3h8a2 2 0 0 1 2 2v11H6a2 2 0 0 1-2-2zM4 14a2 2 0 0 1 2-2h8",
    account: "M9 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 16a6 6 0 0 1 12 0",
    check: "M3 9l3 3 7-7",
    arrow: "M6 3l5 5-5 5",
  };
  return <svg width="20" height="20" viewBox="0 0 18 18" fill="none"><path d={path[name]} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function ProgressRing({ value }: { value: number }) {
  return (
    <div className="relative grid h-16 w-16 place-items-center rounded-full" style={{ background: `conic-gradient(${GOLD} ${value * 3.6}deg, oklch(0.18 0 0) 0deg)` }}>
      <div className="grid h-12 w-12 place-items-center rounded-full" style={{ background: "oklch(0.07 0 0)" }}>
        <span className="text-sm font-black text-white" style={{ fontFamily: "Barlow, sans-serif" }}>{value}%</span>
      </div>
    </div>
  );
}

function PortalSkeleton() {
  return <div className="mx-auto max-w-xl space-y-4 px-4 pt-6">{[1, 2, 3, 4].map((i) => <div key={i} className="h-32 animate-pulse rounded-[22px]" style={{ background: "oklch(0.09 0 0)" }} />)}</div>;
}

function LogoutButton() {
  const logoutMutation = trpc.auth.logout.useMutation({ onSuccess: () => (window.location.href = "/") });
  return <button onClick={() => logoutMutation.mutate()} className="text-[11px] font-bold uppercase tracking-[0.18em] text-[oklch(0.45_0_0)]">Sign Out</button>;
}

function AthleteAccount({ profile, isAuthenticated }: { profile: AthleteProfile; isAuthenticated: boolean }) {
  const [section, setSection] = useState<Section>("home");
  const [waiverChecked, setWaiverChecked] = useState(false);
  const [ecOpen, setEcOpen] = useState(false);
  const [ecForm, setEcForm] = useState({ contactName: "", contactPhone: "", contactRelationship: "", medicalConditions: "", allergies: "", medications: "", physicianName: "", physicianPhone: "", mediaRelease: false });

  const schedule = SCHEDULE_MAP[profile.placedGroup] ?? SCHEDULE_MAP["World Team"];
  const bring = BRING_MAP[profile.placedGroup] ?? BRING_MAP["World Team"];
  const focus = FOCUS_MAP[profile.placedGroup] ?? FOCUS_MAP["World Team"];

  const { data: payments = [] } = trpc.billing.paymentHistory.useQuery(undefined, { enabled: isAuthenticated });
  const { data: waiverData, refetch: refetchWaiver } = trpc.waiver.getWaiver.useQuery({ athleteProfileId: profile.id }, { enabled: isAuthenticated });
  const { data: ecData, refetch: refetchEc } = trpc.emergencyContact.get.useQuery({ athleteProfileId: profile.id }, { enabled: isAuthenticated });
  const checkout = trpc.billing.createCheckout.useMutation({
    onSuccess: (data) => { toast.success("Opening checkout…"); window.open(data.url, "_blank"); },
    onError: (err) => toast.error(err.message ?? "Could not start checkout."),
  });
  const signWaiver = trpc.waiver.signWaiver.useMutation({
    onSuccess: () => { toast.success("Waiver signed."); refetchWaiver(); },
    onError: (err) => toast.error(err.message ?? "Could not sign waiver."),
  });
  const saveEc = trpc.emergencyContact.save.useMutation({
    onSuccess: () => { toast.success("Emergency info saved."); refetchEc(); setEcOpen(false); },
    onError: (err) => toast.error(err.message ?? "Could not save emergency info."),
  });

  const waiverSigned = !!waiverData?.signed;
  const ecSaved = !!ecData;
  const paid = payments.length > 0;
  const completeCount = [waiverSigned, ecSaved, paid].filter(Boolean).length;
  const percent = Math.round((completeCount / 3) * 100);

  const updateEc = (key: keyof typeof ecForm, value: string | boolean) => setEcForm((f) => ({ ...f, [key]: value }));
  const currentEc = (key: keyof typeof ecForm): string => String(ecForm[key] || ((ecData as any)?.[key] ?? ""));

  const nav: Array<{ id: Section; label: string; icon: string }> = [
    { id: "home", label: "Home", icon: "home" },
    { id: "progress", label: "Progress", icon: "progress" },
    { id: "schedule", label: "Schedule", icon: "schedule" },
    { id: "learn", label: "Learn", icon: "learn" },
    { id: "account", label: "Account", icon: "account" },
  ];

  return (
    <div className="mx-auto max-w-xl px-4 pb-28 pt-5">
      <Card className="mb-4 overflow-hidden" gold>
        <div className="flex items-start justify-between gap-4">
          <div>
            <Eyebrow>{profile.placedGroupTag || "TBWR"} · {profile.placedGroup}</Eyebrow>
            <h1 className="text-[3.3rem] leading-none text-white sm:text-[4rem]">{profile.athleteName}</h1>
            <p className="mt-2 text-sm text-[oklch(0.62_0_0)]">Age {profile.athleteAge} · Next practice {schedule[0]?.time}</p>
          </div>
          <StatusBadge status={profile.status} />
        </div>
        <div className="mt-5 grid grid-cols-3 gap-2">
          {["Waiver", "Medical", "Billing"].map((label, i) => {
            const done = [waiverSigned, ecSaved, paid][i];
            return <div key={label} className="rounded-2xl p-3" style={{ background: "oklch(0.06 0 0)", border: "1px solid oklch(0.15 0 0)" }}><p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[oklch(0.42_0_0)]">{label}</p><p className="mt-1 text-xs font-bold" style={{ color: done ? "oklch(0.70 0.15 145)" : GOLD }}>{done ? "Complete" : "Needed"}</p></div>;
          })}
        </div>
      </Card>

      {section === "home" && (
        <div className="space-y-4">
          <Card>
            <div className="flex items-center justify-between gap-4">
              <div>
                <Eyebrow>Start Here</Eyebrow>
                <h2 className="text-4xl text-white">ONBOARDING</h2>
                <p className="mt-1 text-sm leading-6 text-[oklch(0.62_0_0)]">Finish these steps so your athlete is fully cleared for practice.</p>
              </div>
              <ProgressRing value={percent} />
            </div>
            <div className="mt-5 space-y-3">
              {[
                { label: "Sign liability waiver", done: waiverSigned, action: () => setSection("account") },
                { label: "Add emergency contact", done: ecSaved, action: () => { setSection("account"); setEcOpen(true); } },
                { label: "Activate tuition", done: paid, action: () => checkout.mutate({ athleteProfileId: profile.id }) },
              ].map((item) => <button key={item.label} onClick={item.action} className="flex w-full items-center justify-between rounded-2xl p-4 text-left" style={{ background: "oklch(0.065 0 0)", border: "1px solid oklch(0.15 0 0)" }}><span className="text-sm font-bold text-white">{item.label}</span><span style={{ color: item.done ? "oklch(0.70 0.15 145)" : GOLD }}>{item.done ? <Icon name="check" /> : <Icon name="arrow" />}</span></button>)}
            </div>
          </Card>

          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Schedule", sub: schedule[0]?.time, to: "schedule" as Section },
              { label: "Progress", sub: "Athlete pathway", to: "progress" as Section },
              { label: "Parent Guide", sub: "Expectations", to: "learn" as Section },
              { label: "Account", sub: "Forms & billing", to: "account" as Section },
            ].map((item) => <button key={item.label} onClick={() => setSection(item.to)} className="rounded-[20px] p-4 text-left" style={{ background: "oklch(0.08 0 0)", border: "1px solid oklch(0.16 0 0)" }}><p className="text-base font-black uppercase tracking-[0.06em] text-white">{item.label}</p><p className="mt-1 text-xs text-[oklch(0.48_0_0)]">{item.sub}</p></button>)}
          </div>

          <Card>
            <Eyebrow>Coach Note</Eyebrow>
            <p className="text-sm leading-7 text-[oklch(0.68_0_0)]">Show up ready to learn. Parents can watch, athletes can jump in at their current level, and we will build from there. The goal is not just more wrestling. The goal is visible progress.</p>
          </Card>
        </div>
      )}

      {section === "progress" && (
        <div className="space-y-4">
          <Card>
            <Eyebrow>Athlete Development</Eyebrow>
            <h2 className="text-4xl text-white">PROGRESS CARD</h2>
            <p className="mt-1 text-sm leading-6 text-[oklch(0.62_0_0)]">A simple parent-facing snapshot of what {profile.athleteName} is building right now.</p>
            <div className="mt-5 space-y-3">
              {focus.map((skill, i) => <div key={skill}><div className="mb-2 flex items-center justify-between"><span className="text-sm font-bold text-white">{skill}</span><span className="text-xs" style={{ color: GOLD }}>{i < 2 ? "Building" : "Introduced"}</span></div><div className="h-2 rounded-full bg-[oklch(0.16_0_0)]"><div className="h-2 rounded-full" style={{ width: `${60 - i * 8}%`, background: GOLD }} /></div></div>)}
            </div>
          </Card>
          <Card>
            <Eyebrow>Current Focus</Eyebrow>
            <p className="text-sm leading-7 text-[oklch(0.68_0_0)]">Coach Cody is looking for effort, listening, stance discipline, and the ability to keep working when practice gets hard.</p>
          </Card>
        </div>
      )}

      {section === "schedule" && (
        <div className="space-y-4">
          <Card>
            <Eyebrow>This Week</Eyebrow>
            <h2 className="text-4xl text-white">SCHEDULE</h2>
            <div className="mt-5 space-y-3">{schedule.map((s) => <div key={s.days} className="rounded-2xl p-4" style={{ background: "oklch(0.065 0 0)", border: "1px solid oklch(0.15 0 0)" }}><p className="font-black text-white">{s.days}</p><p className="mt-1 text-sm" style={{ color: GOLD }}>{s.time}</p><p className="mt-1 text-xs text-[oklch(0.45_0_0)]">{s.note}</p></div>)}</div>
            <p className="mt-5 text-xs uppercase tracking-[0.16em] text-[oklch(0.44_0_0)]">865 Deming Way · Sparks, NV</p>
          </Card>
          <Card><Eyebrow>What To Bring</Eyebrow><div className="space-y-3">{bring.map((item) => <div key={item} className="flex items-center gap-3 text-sm text-[oklch(0.68_0_0)]"><span className="h-1.5 w-1.5 rounded-full" style={{ background: GOLD }} />{item}</div>)}</div></Card>
        </div>
      )}

      {section === "learn" && (
        <div className="space-y-4">
          {["Parent Expectations", "First Practice Guide", "Tournament Basics", "How To Support Progress", "Gear Guide", "Communication"].map((title) => <Card key={title}><button className="flex w-full items-center justify-between text-left"><div><Eyebrow>Parent Education</Eyebrow><h3 className="text-3xl text-white">{title}</h3><p className="mt-1 text-sm text-[oklch(0.55_0_0)]">Tap to review this section.</p></div><span style={{ color: GOLD }}><Icon name="arrow" /></span></button></Card>)}
          <Card gold><Eyebrow>Community</Eyebrow><h3 className="text-3xl text-white">BAND APP</h3><p className="mt-2 text-sm leading-6 text-[oklch(0.65_0_0)]">Announcements, weekly updates, schedule changes, and event details live in Band.</p><div className="mt-4"><Button onClick={() => window.open("https://band.us", "_blank")}>Open Band</Button></div></Card>
        </div>
      )}

      {section === "account" && (
        <div className="space-y-4">
          <Card>
            <Eyebrow>Account</Eyebrow>
            <h2 className="text-4xl text-white">FORMS & BILLING</h2>
            <div className="mt-5 space-y-3">
              {!waiverSigned ? <div className="rounded-2xl p-4" style={{ background: "oklch(0.065 0 0)", border: `1px solid ${GOLD}` }}><p className="font-black uppercase text-white">Liability Waiver</p><p className="mt-2 text-sm leading-6 text-[oklch(0.62_0_0)]">I understand wrestling is a contact sport and agree to allow {profile.athleteName} to participate.</p><label className="mt-4 flex gap-3 text-sm text-[oklch(0.68_0_0)]"><input type="checkbox" checked={waiverChecked} onChange={(e) => setWaiverChecked(e.target.checked)} /> I agree on behalf of {profile.athleteName}.</label><div className="mt-4"><Button disabled={!waiverChecked || signWaiver.isPending} onClick={() => signWaiver.mutate({ athleteProfileId: profile.id, parentName: profile.parentName })}>{signWaiver.isPending ? "Signing…" : "Sign Waiver"}</Button></div></div> : <div className="rounded-2xl p-4" style={{ background: "oklch(0.065 0 0)", border: "1px solid oklch(0.20 0 0)" }}><p className="font-bold text-white">Waiver signed</p><p className="text-sm text-[oklch(0.50_0_0)]">This athlete is cleared for the waiver step.</p></div>}

              <div className="rounded-2xl p-4" style={{ background: "oklch(0.065 0 0)", border: "1px solid oklch(0.15 0 0)" }}>
                <button onClick={() => setEcOpen(!ecOpen)} className="flex w-full items-center justify-between text-left"><div><p className="font-black uppercase text-white">Emergency Contact</p><p className="text-sm" style={{ color: ecSaved ? "oklch(0.70 0.15 145)" : GOLD }}>{ecSaved ? "Saved" : "Required before first practice"}</p></div><span style={{ color: GOLD }}><Icon name="arrow" /></span></button>
                {ecOpen && <div className="mt-4 space-y-3">
                  {[["contactName", "Emergency Contact Name"], ["contactPhone", "Phone"], ["contactRelationship", "Relationship"], ["medicalConditions", "Medical Conditions"], ["allergies", "Allergies"], ["medications", "Medications"], ["physicianName", "Physician Name"], ["physicianPhone", "Physician Phone"]].map(([key, label]) => <input key={key} value={currentEc(key as keyof typeof ecForm)} onChange={(e) => updateEc(key as keyof typeof ecForm, e.target.value)} placeholder={label} className="w-full rounded-xl px-4 py-3 text-sm text-white outline-none" style={{ background: "oklch(0.10 0 0)", border: "1px solid oklch(0.20 0 0)" }} />)}
                  <label className="flex gap-3 text-sm text-[oklch(0.68_0_0)]"><input type="checkbox" checked={!!ecForm.mediaRelease || !!(ecData as any)?.mediaRelease} onChange={(e) => updateEc("mediaRelease", e.target.checked)} /> I approve photo/video use for TBWR media.</label>
                  <Button disabled={saveEc.isPending} onClick={() => saveEc.mutate({ athleteProfileId: profile.id, contactName: String(currentEc("contactName")), contactPhone: String(currentEc("contactPhone")), contactRelationship: String(currentEc("contactRelationship")), medicalConditions: String(currentEc("medicalConditions")), allergies: String(currentEc("allergies")), medications: String(currentEc("medications")), physicianName: String(currentEc("physicianName")), physicianPhone: String(currentEc("physicianPhone")), mediaRelease: !!ecForm.mediaRelease || !!(ecData as any)?.mediaRelease })}>{saveEc.isPending ? "Saving…" : "Save Emergency Info"}</Button>
                </div>}
              </div>

              <div className="rounded-2xl p-4" style={{ background: "oklch(0.065 0 0)", border: "1px solid oklch(0.15 0 0)" }}><p className="font-black uppercase text-white">Membership Billing</p><p className="mt-1 text-sm text-[oklch(0.55_0_0)]">{profile.placedGroup} monthly tuition</p><div className="mt-4"><Button disabled={checkout.isPending} onClick={() => checkout.mutate({ athleteProfileId: profile.id })}>{checkout.isPending ? "Opening…" : "Activate Tuition"}</Button></div></div>
            </div>
          </Card>
          {payments.length > 0 && <Card><Eyebrow>Payment History</Eyebrow><div className="space-y-3">{payments.slice().reverse().map((p: any) => <div key={p.id} className="flex items-center justify-between border-b border-[oklch(0.13_0_0)] pb-3"><div><p className="text-sm text-white">{p.description ?? "Payment"}</p><p className="text-xs text-[oklch(0.45_0_0)]">{new Date(p.createdAt).toLocaleDateString()}</p></div><p className="text-sm font-bold" style={{ color: GOLD }}>${(p.amountCents / 100).toFixed(2)}</p></div>)}</div></Card>}
        </div>
      )}

      <div className="fixed inset-x-0 bottom-0 z-20 mx-auto max-w-xl px-3 pb-3">
        <div className="grid grid-cols-5 gap-1 rounded-[26px] p-2 backdrop-blur" style={{ background: "oklch(0.055 0 0 / 0.94)", border: "1px solid oklch(0.16 0 0)" }}>
          {nav.map((item) => <button key={item.id} onClick={() => setSection(item.id)} className="grid min-h-14 place-items-center rounded-2xl text-[10px] font-bold uppercase tracking-[0.08em]" style={{ color: section === item.id ? GOLD : "oklch(0.46 0 0)", background: section === item.id ? "oklch(0.10 0 0)" : "transparent" }}><Icon name={item.icon} /><span>{item.label}</span></button>)}
        </div>
      </div>
    </div>
  );
}

export default function Portal() {
  const { loading: authLoading, isAuthenticated } = useCustomAuth();
  const [, setLocation] = useLocation();
  const [activeAthlete, setActiveAthlete] = useState(0);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const payment = params.get("payment");
    if (payment === "success") { toast.success("Payment received."); window.history.replaceState({}, "", "/portal"); }
    if (payment === "cancelled") { toast.info("Payment cancelled."); window.history.replaceState({}, "", "/portal"); }
  }, []);

  const { data: profiles, isLoading } = trpc.portal.getMyProfiles.useQuery(undefined, { enabled: isAuthenticated, retry: false });
  const activeProfile = useMemo(() => profiles?.[activeAthlete], [profiles, activeAthlete]);

  if (!authLoading && !isAuthenticated) {
    window.location.href = "/login";
    return null;
  }

  return (
    <div className="min-h-screen" style={{ background: "radial-gradient(circle at top, oklch(0.10 0.02 85), oklch(0.035 0 0) 38rem)" }}>
      <header className="sticky top-0 z-10 border-b border-[oklch(0.12_0_0)] bg-[oklch(0.04_0_0/0.88)] px-4 py-4 backdrop-blur">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
          <button onClick={() => setLocation("/")} className="text-left"><p className="text-[11px] font-bold uppercase tracking-[0.18em]" style={{ color: GOLD }}>The Best Wrestler</p><p className="text-xs text-[oklch(0.45_0_0)]">Parent Portal</p></button>
          <LogoutButton />
        </div>
      </header>

      {authLoading || isLoading ? <PortalSkeleton /> : !profiles || profiles.length === 0 ? (
        <div className="mx-auto max-w-xl px-4 py-16 text-center"><Card gold><h1 className="text-5xl text-white">NO ATHLETES YET</h1><p className="mt-3 text-sm leading-6 text-[oklch(0.62_0_0)]">Complete the assessment to create your athlete account.</p><div className="mt-6"><Button onClick={() => setLocation("/assessment")}>Start Assessment</Button></div></Card></div>
      ) : (
        <>
          {profiles.length > 1 && <div className="mx-auto flex max-w-xl gap-2 overflow-x-auto px-4 pt-4">{profiles.map((p, i) => <button key={p.id} onClick={() => setActiveAthlete(i)} className="shrink-0 rounded-full px-4 py-2 text-xs font-bold uppercase tracking-[0.14em]" style={{ background: activeAthlete === i ? GOLD : "oklch(0.09 0 0)", color: activeAthlete === i ? "black" : "white", border: "1px solid oklch(0.16 0 0)" }}>{p.athleteName}</button>)}</div>}
          {activeProfile && <AthleteAccount profile={activeProfile} isAuthenticated={isAuthenticated} />}
        </>
      )}
    </div>
  );
}
