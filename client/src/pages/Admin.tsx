/**
 * Admin.tsx — Coach Cody Admin Dashboard
 * Protected: admin role only
 * Shows all submitted athlete profiles with status management
 */

import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { toast } from "sonner";

type AdminTab = "athletes" | "payments";

type Status = "pending" | "active" | "inactive";

// ─── Logout button ───────────────────────────────────────────────────────────
function LogoutBtn() {
  const logoutMutation = trpc.auth.logout.useMutation({
    onSuccess: () => {
      toast.success("Signed out");
      window.location.href = "/";
    },
  });
  return (
    <button
      onClick={() => logoutMutation.mutate()}
      disabled={logoutMutation.isPending}
      className="text-[oklch(0.40_0_0)] hover:text-white text-xs tracking-widest uppercase transition-colors duration-200"
      style={{ fontFamily: "Barlow, sans-serif", fontWeight: 500 }}
    >
      {logoutMutation.isPending ? "..." : "Sign Out"}
    </button>
  );
}

// ─── Status badge ─────────────────────────────────────────────────────────────
function StatusBadge({ status }: { status: Status }) {
  const config: Record<Status, { label: string; bg: string; color: string }> = {
    pending: {
      label: "Pending",
      bg: "oklch(0.18 0.06 85)",
      color: "oklch(0.85 0.12 85)",
    },
    active: {
      label: "Active",
      bg: "oklch(0.15 0.06 145)",
      color: "oklch(0.75 0.15 145)",
    },
    inactive: {
      label: "Inactive",
      bg: "oklch(0.12 0 0)",
      color: "oklch(0.45 0 0)",
    },
  };
  const c = config[status];
  return (
    <span
      className="inline-block px-2.5 py-1 text-xs tracking-widest uppercase font-semibold"
      style={{
        fontFamily: "Barlow, sans-serif",
        background: c.bg,
        color: c.color,
      }}
    >
      {c.label}
    </span>
  );
}

// ─── Stat card ────────────────────────────────────────────────────────────────
function StatCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent?: string;
}) {
  return (
    <div
      className="p-6"
      style={{
        background: "oklch(0.08 0 0)",
        borderTop: `3px solid ${accent ?? "var(--silver)"}`,
      }}
    >
      <p
        style={{
          fontFamily: "Bebas Neue, sans-serif",
          fontSize: "3rem",
          lineHeight: 1,
          color: accent ?? "white",
        }}
      >
        {value}
      </p>
      <p
        className="text-xs tracking-widest uppercase mt-1"
        style={{
          fontFamily: "Barlow, sans-serif",
          fontWeight: 600,
          color: "oklch(0.45 0 0)",
        }}
      >
        {label}
      </p>
    </div>
  );
}

// ─── Profile detail drawer ────────────────────────────────────────────────────
function ProfileDrawer({
  profile,
  onClose,
  onStatusChange,
}: {
  profile: NonNullable<ReturnType<typeof useProfiles>["data"]>[number];
  onClose: () => void;
  onStatusChange: (id: number, status: Status) => void;
}) {
  const statusOptions: Status[] = ["pending", "active", "inactive"];
  const [notes, setNotes] = useState(profile.coachNotes ?? "");
  const [notesSaved, setNotesSaved] = useState(false);
  const utils = trpc.useUtils();
  const updateNotesMutation = trpc.admin.updateNotes.useMutation({
    onSuccess: () => {
      utils.admin.allProfiles.invalidate();
      setNotesSaved(true);
      setTimeout(() => setNotesSaved(false), 2000);
    },
    onError: () => toast.error("Failed to save notes"),
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
      style={{ background: "oklch(0 0 0 / 0.7)" }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto"
        style={{ background: "oklch(0.08 0 0)", border: "1px solid oklch(0.18 0 0)" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="flex items-start justify-between p-6 border-b"
          style={{ borderColor: "oklch(0.13 0 0)" }}
        >
          <div>
            <p
              className="text-xs tracking-widest uppercase mb-1"
              style={{
                fontFamily: "Barlow, sans-serif",
                fontWeight: 600,
                color: "var(--silver)",
              }}
            >
              Athlete Profile
            </p>
            <h3
              className="text-white"
              style={{
                fontFamily: "Bebas Neue, sans-serif",
                fontSize: "2rem",
                lineHeight: 1,
              }}
            >
              {profile.athleteName}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-[oklch(0.40_0_0)] hover:text-white transition-colors p-1"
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

        {/* Details */}
        <div className="p-6 space-y-6">
          {/* Paperwork Status */}
          <div className="flex gap-3 flex-wrap">
            <div
              className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold tracking-wide"
              style={{
                background: (profile as any).waiverSigned ? "oklch(0.18 0.08 145)" : "oklch(0.12 0 0)",
                color: (profile as any).waiverSigned ? "oklch(0.65 0.15 145)" : "oklch(0.40 0 0)",
                border: `1px solid ${(profile as any).waiverSigned ? "oklch(0.30 0.10 145)" : "oklch(0.18 0 0)"}`,
                fontFamily: "Barlow, sans-serif",
              }}
            >
              {(profile as any).waiverSigned ? "✓ Waiver Signed" : "✗ Waiver Pending"}
            </div>
            <div
              className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold tracking-wide"
              style={{
                background: (profile as any).emergencyContactFiled ? "oklch(0.18 0.08 145)" : "oklch(0.12 0 0)",
                color: (profile as any).emergencyContactFiled ? "oklch(0.65 0.15 145)" : "oklch(0.40 0 0)",
                border: `1px solid ${(profile as any).emergencyContactFiled ? "oklch(0.30 0.10 145)" : "oklch(0.18 0 0)"}`,
                fontFamily: "Barlow, sans-serif",
              }}
            >
              {(profile as any).emergencyContactFiled ? "✓ EC Form Filed" : "✗ EC Form Missing"}
            </div>
          </div>

          {/* Info grid */}
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: "Age", value: `${profile.athleteAge} yrs` },
              { label: "Group", value: profile.placedGroup },
              { label: "Parent", value: profile.parentName },
              { label: "Phone", value: profile.phone },
              { label: "Experience", value: profile.experience },
              { label: "Goals", value: profile.goals },
              { label: "Preferred Days", value: profile.preferredDays },
              {
                label: "Submitted",
                value: new Date(profile.createdAt).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                }),
              },
            ].map((row) => (
              <div key={row.label}>
                <p
                  className="text-xs tracking-widest uppercase mb-0.5"
                  style={{
                    fontFamily: "Barlow, sans-serif",
                    fontWeight: 600,
                    color: "oklch(0.38 0 0)",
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

          {/* Schedule */}
          <div
            className="p-4"
            style={{
              background: "oklch(0.05 0 0)",
              border: "1px solid oklch(0.13 0 0)",
              borderLeft: "3px solid var(--silver)",
            }}
          >
            <p
              className="text-xs tracking-widest uppercase mb-2"
              style={{
                fontFamily: "Barlow, sans-serif",
                fontWeight: 600,
                color: "oklch(0.40 0 0)",
              }}
            >
              Assigned Schedule
            </p>
            <p
              className="text-white"
              style={{ fontFamily: "Barlow, sans-serif", fontWeight: 600 }}
            >
              {profile.placedScheduleDays}
            </p>
            <p
              style={{
                fontFamily: "Bebas Neue, sans-serif",
                fontSize: "1.5rem",
                color: "var(--silver)",
                letterSpacing: "0.04em",
              }}
            >
              {profile.placedScheduleTime}
            </p>
          </div>

          {/* Status controls */}
          <div>
            <p
              className="text-xs tracking-widest uppercase mb-3"
              style={{
                fontFamily: "Barlow, sans-serif",
                fontWeight: 600,
                color: "oklch(0.40 0 0)",
              }}
            >
              Update Status
            </p>
            <div className="flex gap-2 flex-wrap">
              {statusOptions.map((s) => (
                <button
                  key={s}
                  onClick={() => onStatusChange(profile.id, s)}
                  className="px-4 py-2 text-xs tracking-widest uppercase transition-all duration-150"
                  style={{
                    fontFamily: "Barlow, sans-serif",
                    fontWeight: 600,
                    background:
                      profile.status === s
                        ? "var(--silver)"
                        : "oklch(0.12 0 0)",
                    color:
                      profile.status === s
                        ? "oklch(0.05 0 0)"
                        : "oklch(0.55 0 0)",
                    border:
                      profile.status === s
                        ? "1px solid var(--silver)"
                        : "1px solid oklch(0.20 0 0)",
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Coach Notes */}
          <div>
            <p
              className="text-xs tracking-widest uppercase mb-3"
              style={{
                fontFamily: "Barlow, sans-serif",
                fontWeight: 600,
                color: "oklch(0.40 0 0)",
              }}
            >
              Coach Notes
            </p>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={4}
              placeholder="Add private notes about this athlete…"
              className="w-full resize-none text-sm outline-none"
              style={{
                fontFamily: "Barlow, sans-serif",
                background: "oklch(0.06 0 0)",
                border: "1px solid oklch(0.18 0 0)",
                color: "oklch(0.75 0 0)",
                padding: "0.75rem 1rem",
                lineHeight: 1.7,
              }}
              onFocus={(e) => ((e.target as HTMLTextAreaElement).style.borderColor = "oklch(0.35 0 0)")}
              onBlur={(e) => ((e.target as HTMLTextAreaElement).style.borderColor = "oklch(0.18 0 0)")}
            />
            <button
              onClick={() => updateNotesMutation.mutate({ id: profile.id, coachNotes: notes })}
              disabled={updateNotesMutation.isPending}
              className="mt-2 px-4 py-2 text-xs tracking-widest uppercase transition-all"
              style={{
                fontFamily: "Barlow, sans-serif",
                fontWeight: 600,
                background: notesSaved ? "oklch(0.15 0.06 145)" : "oklch(0.12 0 0)",
                color: notesSaved ? "oklch(0.75 0.15 145)" : "var(--silver)",
                border: "1px solid oklch(0.20 0 0)",
              }}
            >
              {updateNotesMutation.isPending ? "Saving…" : notesSaved ? "Saved ✓" : "Save Notes"}
            </button>
          </div>

          {/* Quick Actions */}
          <div>
            <p
              className="text-xs tracking-widest uppercase mb-3"
              style={{
                fontFamily: "Barlow, sans-serif",
                fontWeight: 600,
                color: "oklch(0.40 0 0)",
              }}
            >
              Quick Actions
            </p>
            <div className="grid grid-cols-2 gap-2">
              <a
                href={`tel:${profile.phone.replace(/\D/g, "")}`}
                className="flex items-center justify-center gap-2 py-3 text-xs tracking-widest uppercase transition-colors"
                style={{
                  fontFamily: "Barlow, sans-serif",
                  fontWeight: 600,
                  background: "oklch(0.12 0 0)",
                  color: "oklch(0.65 0.15 145)",
                  border: "1px solid oklch(0.18 0 0)",
                }}
              >
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                  <path d="M3 2H6L7.5 5.5L6 6.5C6.8 8.1 7.9 9.2 9.5 10L10.5 8.5L14 10V13C14 13.55 13.55 14 13 14C7 14 2 9 2 3C2 2.45 2.45 2 3 2Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                </svg>
                Call
              </a>
              <a
                href={`sms:${profile.phone.replace(/\D/g, "")}`}
                className="flex items-center justify-center gap-2 py-3 text-xs tracking-widest uppercase transition-colors"
                style={{
                  fontFamily: "Barlow, sans-serif",
                  fontWeight: 600,
                  background: "oklch(0.12 0 0)",
                  color: "var(--silver)",
                  border: "1px solid oklch(0.18 0 0)",
                }}
              >
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                  <path d="M2 2H14C14.55 2 15 2.45 15 3V11C15 11.55 14.55 12 14 12H4L1 15V3C1 2.45 1.45 2 2 2Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                </svg>
                Text
              </a>
            </div>
          </div>

          {/* Follow-up message */}
          <div>
            <p
              className="text-xs tracking-widest uppercase mb-3"
              style={{
                fontFamily: "Barlow, sans-serif",
                fontWeight: 600,
                color: "oklch(0.40 0 0)",
              }}
            >
              Follow-Up Message
            </p>
            <div
              className="p-4"
              style={{
                background: "oklch(0.05 0 0)",
                border: "1px solid oklch(0.13 0 0)",
                borderLeft: "3px solid var(--silver)",
              }}
            >
              <pre
                className="text-[oklch(0.65_0_0)] whitespace-pre-wrap"
                style={{
                  fontFamily: "Barlow, sans-serif",
                  lineHeight: 1.8,
                  fontSize: "0.875rem",
                }}
              >
                {`Hey ${profile.parentName}, this is Coach Cody from The Best Wrestler Reno.

I just saw the assessment for ${profile.athleteName}.

Based on their age and experience, I'm placing them in ${profile.placedGroup}.

Best time to come in:
${profile.placedScheduleDays} · ${profile.placedScheduleTime}

Let me know if that works 👍🏽`}
              </pre>
            </div>
            <button
              onClick={() => {
                const msg = `Hey ${profile.parentName}, this is Coach Cody from The Best Wrestler Reno.\n\nI just saw the assessment for ${profile.athleteName}.\n\nBased on their age and experience, I'm placing them in ${profile.placedGroup}.\n\nBest time to come in:\n${profile.placedScheduleDays} · ${profile.placedScheduleTime}\n\nLet me know if that works 👍🏽`;
                navigator.clipboard.writeText(msg).then(() =>
                  toast.success("Message copied to clipboard")
                );
              }}
              className="mt-3 text-xs tracking-widest uppercase transition-colors"
              style={{
                fontFamily: "Barlow, sans-serif",
                fontWeight: 600,
                color: "var(--silver)",
              }}
            >
              Copy Message
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Hook to fetch profiles ───────────────────────────────────────────────────
function useProfiles() {
  return trpc.admin.allProfiles.useQuery(undefined, { retry: false });
}

// ─── Admin Page ───────────────────────────────────────────────────────────────
export default function Admin() {
  const { user, loading: authLoading, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
   const [activeTab, setActiveTab] = useState<AdminTab>("athletes");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [filterStatus, setFilterStatus] = useState<Status | "all">("all");
  const [search, setSearch] = useState("");
  const { data: profiles = [], isLoading, refetch } = useProfiles();
  const { data: allPayments = [], isLoading: paymentsLoading } = trpc.admin.allPayments.useQuery(undefined, { retry: false });
  const utils = trpc.useUtils();

  const updateStatus = trpc.admin.updateStatus.useMutation({
    onSuccess: () => {
      utils.admin.allProfiles.invalidate();
      toast.success("Status updated");
    },
    onError: () => toast.error("Failed to update status"),
  });

  // Redirect non-admins
  if (!authLoading && !isAuthenticated) {
    window.location.href = getLoginUrl();
    return null;
  }
  if (!authLoading && user && user.role !== "admin") {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: "oklch(0.05 0 0)" }}
      >
        <div className="text-center px-4">
          <h1
            className="text-white mb-4"
            style={{
              fontFamily: "Bebas Neue, sans-serif",
              fontSize: "3rem",
              lineHeight: 1,
            }}
          >
            Access Denied
          </h1>
          <p
            className="text-[oklch(0.55_0_0)] mb-6"
            style={{ fontFamily: "Barlow, sans-serif" }}
          >
            This page is for Coach Cody only.
          </p>
          <button onClick={() => setLocation("/")} className="btn-primary">
            Back to Site
          </button>
        </div>
      </div>
    );
  }

  // Stats
  const total = profiles.length;
  const pending = profiles.filter((p) => p.status === "pending").length;
  const active = profiles.filter((p) => p.status === "active").length;
  const inactive = profiles.filter((p) => p.status === "inactive").length;

  // Family map: parentName+phone → count of athletes
  const familyCount = profiles.reduce<Record<string, number>>((acc, p) => {
    const key = `${p.parentName}|${p.phone}`;
    acc[key] = (acc[key] ?? 0) + 1;
    return acc;
  }, {});
  const isMultiAthlete = (p: { parentName: string; phone: string }) =>
    (familyCount[`${p.parentName}|${p.phone}`] ?? 1) > 1;

  // Filtered + searched profiles
  const filtered = profiles.filter((p) => {
    const matchStatus = filterStatus === "all" || p.status === filterStatus;
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      p.athleteName.toLowerCase().includes(q) ||
      p.parentName.toLowerCase().includes(q) ||
      p.phone.includes(q) ||
      p.placedGroup.toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  const selectedProfile = profiles.find((p) => p.id === selectedId) ?? null;

  const handleStatusChange = (id: number, status: Status) => {
    updateStatus.mutate({ id, status });
    // Optimistic update in drawer
    setSelectedId(null);
  };

  if (authLoading || isLoading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: "oklch(0.05 0 0)" }}
      >
        <div className="text-center">
          <div
            className="w-10 h-10 mx-auto mb-4 border-t-2 border-r-2 animate-spin"
            style={{ borderColor: "var(--silver)" }}
          />
          <p
            className="text-xs tracking-widest uppercase"
            style={{
              fontFamily: "Barlow, sans-serif",
              color: "oklch(0.40 0 0)",
            }}
          >
            Loading
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: "oklch(0.05 0 0)" }}>
      {/* Nav */}
      <nav
        className="sticky top-0 z-40 border-b"
        style={{
          background: "oklch(0.05 0 0 / 0.95)",
          backdropFilter: "blur(8px)",
          borderColor: "oklch(0.13 0 0)",
        }}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <button
              onClick={() => setLocation("/")}
              className="flex items-center gap-2 group"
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
              <span
                className="text-[oklch(0.40_0_0)] group-hover:text-white text-xs tracking-widest uppercase transition-colors"
                style={{ fontFamily: "Barlow, sans-serif", fontWeight: 500 }}
              >
                Site
              </span>
            </button>
            <div
              className="h-4 w-px"
              style={{ background: "oklch(0.18 0 0)" }}
            />
            <span
              className="text-white text-xs tracking-widest uppercase"
              style={{ fontFamily: "Barlow, sans-serif", fontWeight: 700 }}
            >
              Coach Dashboard
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span
              className="text-xs tracking-widest uppercase"
              style={{
                fontFamily: "Barlow, sans-serif",
                color: "oklch(0.40 0 0)",
              }}
            >
              {user?.name ?? "Coach Cody"}
            </span>
            <LogoutBtn />
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        {/* Page header */}
        <div className="mb-10">
          <p
            className="text-xs tracking-widest uppercase mb-2"
            style={{
              fontFamily: "Barlow, sans-serif",
              fontWeight: 600,
              color: "oklch(0.40 0 0)",
            }}
          >
            The Best Wrestler Reno
          </p>
          <h1
            className="text-white"
            style={{
              fontFamily: "Bebas Neue, sans-serif",
              fontSize: "clamp(2.5rem, 5vw, 4rem)",
              lineHeight: 1.0,
              letterSpacing: "0.02em",
            }}
          >
            Athlete
            <br />
            <span style={{ color: "var(--silver)" }}>Assessments</span>
          </h1>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-10">
          <StatCard label="Total" value={total} />
          <StatCard
            label="Pending"
            value={pending}
            accent="oklch(0.75 0.12 85)"
          />
          <StatCard
            label="Active"
            value={active}
            accent="oklch(0.65 0.15 145)"
          />
          <StatCard label="Inactive" value={inactive} accent="oklch(0.40 0 0)" />
        </div>
        {/* Tab switcher */}
        <div className="flex gap-2 mb-8" style={{ borderBottom: "1px solid oklch(0.13 0 0)" }}>
          {(["athletes", "payments"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className="px-5 py-3 text-xs tracking-widest uppercase transition-all duration-150"
              style={{
                fontFamily: "Barlow, sans-serif",
                fontWeight: 700,
                color: activeTab === tab ? "var(--gold)" : "oklch(0.45 0 0)",
                borderBottom: activeTab === tab ? "2px solid var(--gold)" : "2px solid transparent",
                marginBottom: "-1px",
                background: "transparent",
              }}
            >
              {tab === "athletes" ? `Athletes (${total})` : `Payments (${allPayments.length})`}
            </button>
          ))}
        </div>
        {/* Filters — athletes tab only */}
        {activeTab === "athletes" && (
        <>
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          {/* Search */}
          <input
            type="text"
            placeholder="Search by name, phone, or group..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 px-4 py-3 text-white text-sm outline-none placeholder:text-[oklch(0.35_0_0)]"
            style={{
              fontFamily: "Barlow, sans-serif",
              background: "oklch(0.09 0 0)",
              border: "1px solid oklch(0.18 0 0)",
            }}
          />
          {/* Status filter */}
          <div className="flex gap-2">
            {(["all", "pending", "active", "inactive"] as const).map((s) => (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                className="px-4 py-2 text-xs tracking-widest uppercase transition-all duration-150"
                style={{
                  fontFamily: "Barlow, sans-serif",
                  fontWeight: 600,
                  background:
                    filterStatus === s ? "var(--silver)" : "oklch(0.09 0 0)",
                  color:
                    filterStatus === s
                      ? "oklch(0.05 0 0)"
                      : "oklch(0.50 0 0)",
                  border:
                    filterStatus === s
                      ? "1px solid var(--silver)"
                      : "1px solid oklch(0.18 0 0)",
                }}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        {filtered.length === 0 ? (
          <div
            className="py-20 text-center"
            style={{
              background: "oklch(0.08 0 0)",
              border: "1px solid oklch(0.13 0 0)",
            }}
          >
            <p
              className="text-xs tracking-widest uppercase"
              style={{
                fontFamily: "Barlow, sans-serif",
                color: "oklch(0.35 0 0)",
              }}
            >
              {total === 0
                ? "No assessments submitted yet"
                : "No results match your filter"}
            </p>
          </div>
        ) : (
          <div
            className="overflow-x-auto"
            style={{ border: "1px solid oklch(0.13 0 0)" }}
          >
            <table className="w-full min-w-[640px]">
              <thead>
                <tr
                  style={{
                    background: "oklch(0.09 0 0)",
                    borderBottom: "1px solid oklch(0.15 0 0)",
                  }}
                >
                  {[
                    "Athlete",
                    "Age",
                    "Group",
                    "Parent",
                    "Phone",
                    "Submitted",
                    "Status",
                    "Paperwork",
                    "",
                  ].map((h) => (
                    <th
                      key={h}
                      className="text-left px-5 py-4 text-xs tracking-widest uppercase"
                      style={{
                        fontFamily: "Barlow, sans-serif",
                        fontWeight: 600,
                        color: "oklch(0.40 0 0)",
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((p, i) => (
                  <tr
                    key={p.id}
                    className="cursor-pointer transition-colors duration-150"
                    style={{
                      background:
                        i % 2 === 0 ? "oklch(0.08 0 0)" : "oklch(0.07 0 0)",
                      borderBottom: "1px solid oklch(0.11 0 0)",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.background = "oklch(0.11 0 0)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.background =
                        i % 2 === 0 ? "oklch(0.08 0 0)" : "oklch(0.07 0 0)")
                    }
                    onClick={() => setSelectedId(p.id)}
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <p
                          className="text-white"
                          style={{
                            fontFamily: "Barlow, sans-serif",
                            fontWeight: 600,
                            fontSize: "0.9375rem",
                          }}
                        >
                          {p.athleteName}
                        </p>
                        {isMultiAthlete(p) && (
                          <span
                            className="text-[0.6rem] tracking-widest uppercase px-1.5 py-0.5"
                            style={{
                              fontFamily: "Barlow, sans-serif",
                              fontWeight: 700,
                              color: "oklch(0.70 0.12 85)",
                              border: "1px solid oklch(0.35 0.08 85)",
                              background: "oklch(0.12 0.04 85)",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {familyCount[`${p.parentName}|${p.phone}`]} athletes
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <p
                        className="text-[oklch(0.65_0_0)]"
                        style={{
                          fontFamily: "Barlow, sans-serif",
                          fontSize: "0.9rem",
                        }}
                      >
                        {p.athleteAge}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <p
                        style={{
                          fontFamily: "Barlow, sans-serif",
                          fontWeight: 600,
                          fontSize: "0.875rem",
                          color: "var(--silver)",
                        }}
                      >
                        {p.placedGroup}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <p
                        className="text-[oklch(0.65_0_0)]"
                        style={{
                          fontFamily: "Barlow, sans-serif",
                          fontSize: "0.9rem",
                        }}
                      >
                        {p.parentName}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <span
                          style={{
                            fontFamily: "Barlow, sans-serif",
                            fontSize: "0.875rem",
                            color: "oklch(0.55 0 0)",
                          }}
                        >
                          {p.phone}
                        </span>
                        <a
                          href={`tel:${p.phone.replace(/\D/g, "")}`}
                          onClick={(e) => e.stopPropagation()}
                          title="Call"
                          className="flex items-center justify-center w-7 h-7 transition-colors flex-shrink-0"
                          style={{
                            background: "oklch(0.12 0 0)",
                            border: "1px solid oklch(0.18 0 0)",
                            color: "oklch(0.65 0.15 145)",
                            borderRadius: "2px",
                          }}
                          onMouseEnter={(e) => (e.currentTarget.style.borderColor = "oklch(0.65 0.15 145)")}
                          onMouseLeave={(e) => (e.currentTarget.style.borderColor = "oklch(0.18 0 0)")}
                        >
                          <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                            <path d="M3 2H6L7.5 5.5L6 6.5C6.8 8.1 7.9 9.2 9.5 10L10.5 8.5L14 10V13C14 13.55 13.55 14 13 14C7 14 2 9 2 3C2 2.45 2.45 2 3 2Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                          </svg>
                        </a>
                        <a
                          href={`sms:${p.phone.replace(/\D/g, "")}`}
                          onClick={(e) => e.stopPropagation()}
                          title="Text"
                          className="flex items-center justify-center w-7 h-7 transition-colors flex-shrink-0"
                          style={{
                            background: "oklch(0.12 0 0)",
                            border: "1px solid oklch(0.18 0 0)",
                            color: "var(--silver)",
                            borderRadius: "2px",
                          }}
                          onMouseEnter={(e) => (e.currentTarget.style.borderColor = "var(--silver)")}
                          onMouseLeave={(e) => (e.currentTarget.style.borderColor = "oklch(0.18 0 0)")}
                        >
                          <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                            <path d="M2 2H14C14.55 2 15 2.45 15 3V11C15 11.55 14.55 12 14 12H4L1 15V3C1 2.45 1.45 2 2 2Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                          </svg>
                        </a>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <p
                        className="text-[oklch(0.45_0_0)]"
                        style={{
                          fontFamily: "Barlow, sans-serif",
                          fontSize: "0.8125rem",
                        }}
                      >
                        {new Date(p.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={p.status as Status} />
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-col gap-1">
                        <span
                          className="inline-block px-2 py-0.5 text-[10px] tracking-widest uppercase font-semibold"
                          style={{
                            fontFamily: "Barlow, sans-serif",
                            background: (p as any).waiverSigned ? "oklch(0.18 0.08 145)" : "oklch(0.12 0 0)",
                            color: (p as any).waiverSigned ? "oklch(0.65 0.15 145)" : "oklch(0.40 0 0)",
                            border: `1px solid ${(p as any).waiverSigned ? "oklch(0.30 0.10 145)" : "oklch(0.18 0 0)"}`,
                          }}
                        >
                          {(p as any).waiverSigned ? "✓ Waiver" : "✗ Waiver"}
                        </span>
                        <span
                          className="inline-block px-2 py-0.5 text-[10px] tracking-widest uppercase font-semibold"
                          style={{
                            fontFamily: "Barlow, sans-serif",
                            background: (p as any).emergencyContactFiled ? "oklch(0.18 0.08 145)" : "oklch(0.12 0 0)",
                            color: (p as any).emergencyContactFiled ? "oklch(0.65 0.15 145)" : "oklch(0.40 0 0)",
                            border: `1px solid ${(p as any).emergencyContactFiled ? "oklch(0.30 0.10 145)" : "oklch(0.18 0 0)"}`,
                          }}
                        >
                          {(p as any).emergencyContactFiled ? "✓ EC Form" : "✗ EC Form"}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className="text-xs tracking-widest uppercase"
                        style={{
                          fontFamily: "Barlow, sans-serif",
                          fontWeight: 600,
                          color: "oklch(0.35 0 0)",
                        }}
                      >
                        View →
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Row count */}
        {filtered.length > 0 && (
          <p
            className="mt-4 text-xs"
            style={{
              fontFamily: "Barlow, sans-serif",
              color: "oklch(0.35 0 0)",
            }}
          >
            Showing {filtered.length} of {total} athlete
            {total !== 1 ? "s" : ""}
          </p>
        )}
        </>
        )}
        {/* Payments tab */}
        {activeTab === "payments" && (
          <div>
            {paymentsLoading ? (
              <div className="py-20 text-center">
                <div className="w-8 h-8 mx-auto border-t-2 border-r-2 animate-spin" style={{ borderColor: "var(--gold)" }} />
              </div>
            ) : allPayments.length === 0 ? (
              <div className="py-20 text-center" style={{ background: "oklch(0.08 0 0)", border: "1px solid oklch(0.13 0 0)" }}>
                <p className="text-xs tracking-widest uppercase" style={{ fontFamily: "Barlow, sans-serif", color: "oklch(0.35 0 0)" }}>
                  No payments recorded yet
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto" style={{ border: "1px solid oklch(0.13 0 0)" }}>
                <table className="w-full min-w-[640px]">
                  <thead>
                    <tr style={{ background: "oklch(0.09 0 0)", borderBottom: "1px solid oklch(0.15 0 0)" }}>
                      {["Athlete", "Parent", "Amount", "Status", "Group", "Date"].map((h) => (
                        <th key={h} className="px-4 py-3 text-left text-xs tracking-widest uppercase" style={{ fontFamily: "Barlow, sans-serif", fontWeight: 600, color: "oklch(0.45 0 0)" }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {allPayments.map((p) => (
                      <tr key={p.id} style={{ borderBottom: "1px solid oklch(0.10 0 0)", background: "oklch(0.07 0 0)" }}>
                        <td className="px-4 py-3" style={{ fontFamily: "Barlow, sans-serif" }}>
                          <p className="text-sm text-white">{p.athleteName ?? "—"}</p>
                          <p className="text-xs mt-0.5" style={{ color: "oklch(0.45 0 0)" }}>{p.userName ?? ""}</p>
                        </td>
                        <td className="px-4 py-3 text-sm" style={{ fontFamily: "Barlow, sans-serif", color: "oklch(0.55 0 0)" }}>{p.userEmail ?? "—"}</td>
                        <td className="px-4 py-3 text-sm text-white" style={{ fontFamily: "Barlow, sans-serif" }}>
                          {p.amountCents ? `$${(p.amountCents / 100).toFixed(2)}` : "—"}
                        </td>
                        <td className="px-4 py-3">
                          <span className="px-2 py-1 text-xs tracking-widest uppercase" style={{
                            fontFamily: "Barlow, sans-serif",
                            background: p.status === "paid" ? "oklch(0.15 0.06 145)" : "oklch(0.18 0.06 85)",
                            color: p.status === "paid" ? "oklch(0.75 0.15 145)" : "oklch(0.85 0.12 85)",
                          }}>{p.status}</span>
                        </td>
                        <td className="px-4 py-3 text-sm" style={{ fontFamily: "Barlow, sans-serif", color: "oklch(0.55 0 0)" }}>{p.placedGroup ?? "—"}</td>
                        <td className="px-4 py-3 text-sm" style={{ fontFamily: "Barlow, sans-serif", color: "oklch(0.55 0 0)" }}>
                          {p.createdAt ? new Date(p.createdAt).toLocaleDateString() : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <p className="mt-4 text-xs" style={{ fontFamily: "Barlow, sans-serif", color: "oklch(0.35 0 0)" }}>
              {allPayments.length} payment{allPayments.length !== 1 ? "s" : ""} total
            </p>
          </div>
        )}
      </div>

      {/* Profile drawer */}
      {selectedProfile && (
        <ProfileDrawer
          profile={selectedProfile}
          onClose={() => setSelectedId(null)}
          onStatusChange={handleStatusChange}
        />
      )}
    </div>
  );
}
