"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { usePathname } from "next/navigation";
import { cn } from "@/components/ui/cn";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/toast";
import { Dropdown } from "@/components/ui/Dropdown";
import {
  ensureSeed,
  getAlerts,
  getProfile,
  markAllAlertsRead,
  setAlerts,
  setProfile,
  type AlertItem,
  type UserProfile,
} from "@/lib/storage";

const NAV = [
  { href: "/overview", label: "Overview" },
  { href: "/raw-analyzer", label: "Raw Data Analyzer" },
  { href: "/results", label: "Manual Output & Results" },
  { href: "/integrations", label: "Integrations" },
  { href: "/policy-engine", label: "Policy Engine" },
  { href: "/reports-audit", label: "Reports & Audit" },
];

export function TopNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { push } = useToast();
  const [profile, setProfileState] = useState<UserProfile | null>(null);
  const [alerts, setAlertsState] = useState<AlertItem[]>([]);

  useEffect(() => {
    ensureSeed();
    setProfileState(getProfile());
    setAlertsState(getAlerts());
  }, []);

  const unread = useMemo(() => alerts.filter((a) => !a.read).length, [alerts]);

  return (
    <header className="sticky top-0 z-40 border-b border-[color-mix(in_oklab,var(--ga-navy)_55%,white)] bg-ga-navy text-white">
      <div className="mx-auto flex w-full max-w-7xl items-center gap-4 px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="grid size-9 place-items-center rounded-lg bg-white/10 text-white shadow-ga-soft">
            <span className="text-sm font-semibold">GA</span>
          </div>
          <div className="leading-tight">
            <div className="text-sm font-semibold text-white">Guardian AI</div>
            <div className="text-xs text-white/70">Moderation & Risk Intelligence</div>
          </div>
        </div>

        <nav className="ml-2 hidden items-center gap-1 lg:flex">
          {NAV.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-md px-3 py-2 text-sm font-medium transition-colors duration-200",
                  active
                    ? "bg-white/12 text-white"
                    : "text-white/80 hover:bg-white/10 hover:text-white",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <div className="hidden md:block">
            <input
              placeholder="Search Content ID / User ID / Case ID"
              className="w-[340px] rounded-md border border-white/15 bg-white/10 px-3 py-2 text-sm text-white placeholder:text-white/60 shadow-sm focus:outline-none"
              onKeyDown={(e) => {
                if (e.key !== "Enter") return;
                const q = (e.currentTarget.value || "").trim();
                if (!q) return;
                push({
                  tone: "neutral",
                  title: "Search queued",
                  description: `Searching for “${q}” (stub)`,
                });
                router.push("/reports-audit");
              }}
            />
          </div>

          <div className="hidden sm:block">
            <Dropdown
              widthClassName="w-[380px]"
              trigger={({ toggle }) => (
                <button
                  onClick={toggle}
                  className="relative inline-flex items-center justify-center rounded-md border border-white/15 bg-white/10 px-4 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-white/15"
                  type="button"
                >
                  Alerts
                  {unread > 0 ? (
                    <span className="ml-2 rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-ga-navy">
                      {unread}
                    </span>
                  ) : null}
                </button>
              )}
            >
              <div className="border-b border-ga-card-border px-4 py-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="text-sm font-semibold text-ga-text">Alerts</div>
                  <button
                    className="text-xs font-medium text-ga-accent hover:underline"
                    onClick={() => {
                      const next = markAllAlertsRead();
                      setAlertsState(next);
                      push({ tone: "success", title: "All read", description: "Alerts marked as read." });
                    }}
                    type="button"
                  >
                    Mark all read
                  </button>
                </div>
                <div className="mt-1 text-xs text-ga-muted">
                  Operational notifications and risk signals.
                </div>
              </div>
              <div className="max-h-[320px] overflow-auto p-2">
                {alerts.length === 0 ? (
                  <div className="p-3 text-sm text-ga-muted">No alerts.</div>
                ) : (
                  alerts.map((a) => (
                    <button
                      key={a.id}
                      className={cn(
                        "w-full rounded-md border border-ga-card-border px-3 py-2 text-left transition-colors duration-200 hover:bg-ga-section",
                        a.read ? "bg-white" : "bg-ga-section",
                      )}
                      onClick={() => {
                        const next = alerts.map((x) => (x.id === a.id ? { ...x, read: true } : x));
                        setAlertsState(next);
                        setAlerts(next);
                        push({ tone: "neutral", title: a.title, description: a.description });
                      }}
                      type="button"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="text-sm font-semibold text-ga-text">{a.title}</div>
                          <div className="mt-1 text-xs text-ga-muted">{a.description}</div>
                        </div>
                        <span
                          className={cn(
                            "mt-0.5 rounded-full px-2 py-0.5 text-xs font-medium",
                            a.severity === "high"
                              ? "bg-red-50 text-red-700"
                              : a.severity === "medium"
                                ? "bg-amber-50 text-amber-700"
                                : "bg-emerald-50 text-emerald-700",
                          )}
                        >
                          {a.severity}
                        </span>
                      </div>
                    </button>
                  ))
                )}
              </div>
              <div className="border-t border-ga-card-border p-3">
                <Button
                  variant="secondary"
                  className="w-full"
                  onClick={() => router.push("/reports-audit")}
                >
                  View audit
                </Button>
              </div>
            </Dropdown>
          </div>

          <Dropdown
            widthClassName="w-[320px]"
            trigger={({ toggle }) => (
              <button
                onClick={toggle}
                className="inline-flex items-center justify-center rounded-md border border-white/15 bg-white/10 px-4 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-white/15"
                type="button"
              >
                {profile?.name ?? "Profile"}
              </button>
            )}
          >
            <div className="border-b border-ga-card-border px-4 py-3">
              <div className="text-sm font-semibold text-ga-text">
                {profile?.name ?? "Guardian Admin"}
              </div>
              <div className="mt-1 text-xs text-ga-muted">{profile?.email ?? "admin@guardian.ai"}</div>
            </div>
            <div className="p-3 space-y-3">
              <div className="rounded-md border border-ga-card-border bg-white p-3">
                <div className="text-xs font-semibold text-ga-muted">Workspace</div>
                <div className="mt-1 text-sm font-semibold text-ga-text">{profile?.workspace ?? "Production Workspace"}</div>
              </div>
              <div className="grid gap-2">
                <label className="text-xs font-semibold text-ga-muted">Role</label>
                <select
                  className="w-full rounded-md border border-ga-card-border bg-white px-3 py-2 text-sm text-ga-text"
                  value={profile?.role ?? "Admin"}
                  onChange={(e) => {
                    const next: UserProfile = { ...(profile ?? getProfile()), role: e.target.value as any };
                    setProfileState(next);
                    setProfile(next);
                    push({ tone: "success", title: "Role updated", description: `Now acting as ${next.role}.` });
                  }}
                >
                  <option>Admin</option>
                  <option>Moderator</option>
                  <option>Analyst</option>
                </select>
              </div>
              <div className="grid gap-2">
                <label className="text-xs font-semibold text-ga-muted">Operating mode</label>
                <select
                  className="w-full rounded-md border border-ga-card-border bg-white px-3 py-2 text-sm text-ga-text"
                  value={profile?.mode ?? "enterprise"}
                  onChange={(e) => {
                    const next: UserProfile = { ...(profile ?? getProfile()), mode: e.target.value as any };
                    setProfileState(next);
                    setProfile(next);
                    push({ tone: "success", title: "Mode updated", description: `Mode set to ${next.mode}.` });
                  }}
                >
                  <option value="government">Government</option>
                  <option value="enterprise">Enterprise</option>
                  <option value="personal">Personal</option>
                </select>
              </div>
              <Button
                variant="secondary"
                className="w-full"
                onClick={() => {
                  ensureSeed();
                  setProfileState(getProfile());
                  setAlertsState(getAlerts());
                  push({ tone: "success", title: "Reset loaded", description: "Reloaded local demo data." });
                }}
              >
                Reload demo data
              </Button>
            </div>
          </Dropdown>
        </div>
      </div>

      <div className="border-t border-white/10 bg-ga-navy lg:hidden">
        <div className="mx-auto flex w-full max-w-7xl items-center gap-2 overflow-x-auto px-4 py-2">
          {NAV.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition-colors duration-200",
                  active
                    ? "bg-white/12 text-white"
                    : "text-white/80 hover:bg-white/10 hover:text-white",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>
    </header>
  );
}

