"use client";

import { useMemo, useState } from "react";
import { ModeSwitch, type OperatingMode } from "@/components/ModeSwitch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/toast";
import {
  integrationQuickStats,
  integrationSourceRows,
  integrationSourcesTitle,
  tierPlan,
} from "@/lib/tier-config";

type Platform = {
  name: string;
  status: "Connected" | "Disconnected";
  lastSynced: string;
};

export default function IntegrationsPage() {
  const { push } = useToast();
  const [mode, setMode] = useState<OperatingMode>("enterprise");
  const [platforms, setPlatforms] = useState<Platform[]>([
    { name: "Instagram", status: "Connected", lastSynced: "12 min ago" },
    { name: "Facebook", status: "Connected", lastSynced: "50 min ago" },
    { name: "X (Twitter)", status: "Connected", lastSynced: "8 min ago" },
    { name: "YouTube", status: "Disconnected", lastSynced: "Not connected" },
    { name: "TikTok", status: "Connected", lastSynced: "3 min ago" },
    { name: "LinkedIn", status: "Disconnected", lastSynced: "Not connected" },
  ]);

  const plan = useMemo(() => tierPlan(mode), [mode]);
  const stats = useMemo(() => integrationQuickStats(mode), [mode]);
  const sources = useMemo(() => integrationSourceRows(mode), [mode]);
  const sourcesTitle = useMemo(() => integrationSourcesTitle(mode), [mode]);

  return (
    <div className="bg-ga-section">
      <div className="mx-auto w-full max-w-7xl px-4 py-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight text-ga-text">Integrations</h1>
              <Badge tone="low">{plan.name} tier</Badge>
            </div>
            <p className="mt-1 max-w-2xl text-sm text-ga-muted">{plan.tagline}</p>
            <p className="mt-2 max-w-2xl text-xs text-ga-muted">
              Layout and connectors follow the same policy enforcement model as the{" "}
              <a
                className="font-medium text-ga-accent hover:underline"
                href="https://guardian-sandy.vercel.app/"
                target="_blank"
                rel="noreferrer"
              >
                Guardian live dashboard
              </a>
              — switch tiers to rescope limits, stats, and backend connectors.
            </p>
          </div>
          <div className="flex flex-col items-stretch gap-2 lg:items-end">
            <span className="text-xs font-medium text-ga-muted">Integration scope</span>
            <ModeSwitch value={mode} onChange={setMode} />
          </div>
        </div>

        <Card className="mt-6 border-ga-card-border bg-white/80">
          <CardContent className="grid gap-4 p-4 lg:grid-cols-[1.1fr_1fr] lg:items-start">
            <div>
              <div className="text-sm font-semibold text-ga-text">Plan alignment</div>
              <ul className="mt-2 list-inside list-disc space-y-1 text-xs text-ga-muted">
                {plan.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </div>
            <dl className="grid grid-cols-2 gap-3 text-xs sm:text-sm">
              <div className="rounded-lg border border-ga-card-border bg-ga-section px-3 py-2">
                <dt className="text-ga-muted">Seats</dt>
                <dd className="font-semibold text-ga-text">{plan.seats}</dd>
              </div>
              <div className="rounded-lg border border-ga-card-border bg-ga-section px-3 py-2">
                <dt className="text-ga-muted">Accounts</dt>
                <dd className="font-semibold text-ga-text">{plan.accounts}</dd>
              </div>
              <div className="rounded-lg border border-ga-card-border bg-ga-section px-3 py-2 sm:col-span-2">
                <dt className="text-ga-muted">Throughput</dt>
                <dd className="font-semibold text-ga-text">{plan.scans}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s) => (
            <Card key={s.label}>
              <CardHeader>
                <CardTitle>{s.label}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-semibold text-ga-text">{s.value}</div>
                <div className="mt-1 text-xs text-ga-muted">{s.hint}</div>
              </CardContent>
            </Card>
          ))}
        </section>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Social & public channels</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 lg:grid-cols-3">
            {platforms.map((p) => (
              <div key={p.name} className="rounded-lg border border-ga-card-border bg-white p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-ga-text">{p.name}</div>
                    <div className="mt-1 text-xs text-ga-muted">Last synced: {p.lastSynced}</div>
                  </div>
                  <span
                    className={
                      p.status === "Connected"
                        ? "rounded-full bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700"
                        : "rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600"
                    }
                  >
                    {p.status}
                  </span>
                </div>

                <div className="mt-3 flex gap-2">
                  <Button
                    className="flex-1"
                    variant={p.status === "Connected" ? "secondary" : "primary"}
                    onClick={() => {
                      setPlatforms((prev) =>
                        prev.map((x) =>
                          x.name !== p.name
                            ? x
                            : {
                                ...x,
                                status: x.status === "Connected" ? "Disconnected" : "Connected",
                                lastSynced: x.status === "Connected" ? "Not connected" : "Just now",
                              },
                        ),
                      );
                      push({
                        tone: "success",
                        title: p.status === "Connected" ? "Disconnected" : "Connected",
                        description: `${p.name} integration updated.`,
                      });
                    }}
                  >
                    {p.status === "Connected" ? "Configure" : "Connect Now"}
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <section className="mt-6 grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-3">
                <CardTitle>{sourcesTitle}</CardTitle>
                <Button
                  variant="secondary"
                  onClick={() =>
                    push({
                      tone: "neutral",
                      title: "Add source",
                      description: "Source connector dialog is a stub.",
                    })
                  }
                >
                  + Add Source
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {sources.map((s) => (
                <div
                  key={s.name}
                  className="flex items-center justify-between rounded-lg border border-ga-card-border bg-white p-4"
                >
                  <div>
                    <div className="text-sm font-semibold text-ga-text">{s.name}</div>
                    <div className="text-xs text-ga-muted">{s.detail}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={
                        s.status === "Connected"
                          ? "rounded-full bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700"
                          : "rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600"
                      }
                    >
                      {s.status}
                    </span>
                    <Button
                      variant="secondary"
                      onClick={() =>
                        push({
                          tone: "neutral",
                          title: "Configure",
                          description: `${s.name} settings are a stub.`,
                        })
                      }
                    >
                      Configure
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-3">
                <CardTitle>Webhooks & automations</CardTitle>
                <Button
                  variant="secondary"
                  onClick={() =>
                    push({
                      tone: "neutral",
                      title: "Add webhook",
                      description: "Webhook creation is a stub.",
                    })
                  }
                >
                  + Add Webhook
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="text-xs text-ga-muted">
                    <tr className="border-b border-ga-card-border">
                      <th className="py-2 pr-4 font-semibold">ID</th>
                      <th className="py-2 pr-4 font-semibold">URL</th>
                      <th className="py-2 pr-4 font-semibold">Event</th>
                      <th className="py-2 pr-4 font-semibold">Status</th>
                      <th className="py-2 font-semibold">Last triggered</th>
                    </tr>
                  </thead>
                  <tbody className="text-ga-body">
                    {(mode === "government"
                      ? [
                          {
                            id: "WH-G01",
                            url: "https://api.guardian.ai/webhook/national-slack",
                            event: "National alert",
                            status: "Active" as const,
                            last: "30s ago",
                          },
                          {
                            id: "WH-G02",
                            url: "https://api.guardian.ai/webhook/fusion-center",
                            event: "Cross-agency SAR",
                            status: "Active" as const,
                            last: "4 min ago",
                          },
                          {
                            id: "WH-G03",
                            url: "https://api.guardian.ai/webhook/secure-archive",
                            event: "Evidence bundle",
                            status: "Active" as const,
                            last: "1 hr ago",
                          },
                        ]
                      : mode === "enterprise"
                        ? [
                            {
                              id: "WH-001",
                              url: "https://api.guardian.ai/webhook/slack",
                              event: "High Risk Alert",
                              status: "Active" as const,
                              last: "2 min ago",
                            },
                            {
                              id: "WH-002",
                              url: "https://api.guardian.ai/webhook/email",
                              event: "Daily Report",
                              status: "Active" as const,
                              last: "6 hrs ago",
                            },
                            {
                              id: "WH-003",
                              url: "https://api.guardian.ai/webhook/jira",
                              event: "Policy Violation",
                              status: "Inactive" as const,
                              last: "3 days ago",
                            },
                          ]
                        : [
                            {
                              id: "WH-P01",
                              url: "https://api.guardian.ai/webhook/mobile-push",
                              event: "Safety alert",
                              status: "Active" as const,
                              last: "6 min ago",
                            },
                            {
                              id: "WH-P02",
                              url: "https://api.guardian.ai/webhook/email-digest",
                              event: "Weekly digest",
                              status: "Active" as const,
                              last: "1 day ago",
                            },
                          ]
                    ).map((w) => (
                      <tr key={w.id} className="border-b border-ga-card-border/70">
                        <td className="py-3 pr-4 font-medium text-ga-text">{w.id}</td>
                        <td className="py-3 pr-4">{w.url}</td>
                        <td className="py-3 pr-4">{w.event}</td>
                        <td className="py-3 pr-4">
                          <span
                            className={
                              w.status === "Active"
                                ? "rounded-full bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700"
                                : "rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600"
                            }
                          >
                            {w.status}
                          </span>
                        </td>
                        <td className="py-3">{w.last}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}
