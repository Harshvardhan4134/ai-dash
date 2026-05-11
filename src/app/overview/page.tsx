"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ModeSwitch, type OperatingMode } from "@/components/ModeSwitch";
import { OverviewCharts } from "@/components/OverviewCharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/toast";
import { overviewKpis, tierPlan } from "@/lib/tier-config";

function riskTone(risk: string) {
  if (risk.toLowerCase() === "high") return "high" as const;
  if (risk.toLowerCase() === "medium") return "medium" as const;
  return "low" as const;
}

function recentRows(mode: OperatingMode) {
  if (mode === "government") {
    return [
      { id: "NAT-2041", content: "Cross-region narrative cluster #88", type: "Text", risk: "High", time: "1 min ago" },
      { id: "NAT-2040", content: "Broadcast clip ingest — affiliate feed", type: "Video", risk: "Medium", time: "4 min ago" },
      { id: "NAT-2039", content: "Official messaging mirror — channel B", type: "Text", risk: "Low", time: "9 min ago" },
      { id: "NAT-2038", content: "Partner API: image batch #412", type: "Image", risk: "Medium", time: "14 min ago" },
      { id: "NAT-2037", content: "Citizen report triage queue", type: "Audio", risk: "Low", time: "22 min ago" },
    ];
  }
  if (mode === "enterprise") {
    return [
      { id: "AN-2847", content: "Social media post: batch #142", type: "Text", risk: "High", time: "2 min ago" },
      { id: "AN-2846", content: "User uploaded image set", type: "Image", risk: "Medium", time: "5 min ago" },
      { id: "AN-2845", content: "Live stream segment #89", type: "Video", risk: "Low", time: "12 min ago" },
      { id: "AN-2844", content: "Voice message batch #56", type: "Audio", risk: "Low", time: "18 min ago" },
      { id: "AN-2843", content: "Comment thread analysis", type: "Text", risk: "High", time: "24 min ago" },
    ];
  }
  return [
    { id: "PV-1092", content: "Home feed comment thread", type: "Text", risk: "High", time: "3 min ago" },
    { id: "PV-1091", content: "Story highlight image", type: "Image", risk: "Low", time: "6 min ago" },
    { id: "PV-1090", content: "Short video upload", type: "Video", risk: "Medium", time: "11 min ago" },
    { id: "PV-1089", content: "DM export (local scan)", type: "Text", risk: "Low", time: "19 min ago" },
    { id: "PV-1088", content: "Cross-post from linked account", type: "Text", risk: "Medium", time: "27 min ago" },
  ];
}

export default function OverviewPage() {
  const [mode, setMode] = useState<OperatingMode>("enterprise");
  const [scanRunning, setScanRunning] = useState(false);
  const router = useRouter();
  const { push } = useToast();
  const plan = useMemo(() => tierPlan(mode), [mode]);
  const kpis = useMemo(() => overviewKpis(mode), [mode]);
  const rows = useMemo(() => recentRows(mode), [mode]);

  return (
    <div className="bg-ga-section">
      <div className="mx-auto w-full max-w-7xl px-4 py-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ga-text">Overview</h1>
              <Badge tone="low">{plan.name} tier</Badge>
            </div>
            <p className="mt-1 max-w-2xl text-sm text-ga-muted">{plan.tagline}</p>
          </div>
          <div className="flex flex-col items-stretch gap-2 sm:items-end">
            <span className="text-xs font-medium text-ga-muted">Policy enforcement scope</span>
            <ModeSwitch value={mode} onChange={setMode} />
          </div>
        </div>

        <Card className="mt-6 border-ga-card-border bg-white/80">
          <CardContent className="grid gap-4 p-4 sm:grid-cols-[1.2fr_1fr] sm:items-center">
            <div>
              <div className="text-sm font-semibold text-ga-text">Three-level dashboard</div>
              <p className="mt-1 text-xs text-ga-muted">
                Switch between Individual, Enterprise, and Government to mirror the{" "}
                <a
                  className="font-medium text-ga-accent hover:underline"
                  href="https://guardian-sandy.vercel.app/"
                  target="_blank"
                  rel="noreferrer"
                >
                  Guardian policy enforcement
                </a>{" "}
                experience — KPIs, feed samples, and charts all rescope to the active tier.
              </p>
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
              <div className="rounded-lg border border-ga-card-border bg-ga-section px-3 py-2">
                <dt className="text-ga-muted">Scans</dt>
                <dd className="font-semibold text-ga-text">{plan.scans}</dd>
              </div>
              <div className="rounded-lg border border-ga-card-border bg-ga-section px-3 py-2">
                <dt className="text-ga-muted">Signals</dt>
                <dd className="line-clamp-2 font-semibold text-ga-text">{plan.highlights[0]}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {kpis.map((m) => (
            <Card key={m.label}>
              <CardHeader>
                <CardTitle>{m.label}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-semibold text-ga-text">{m.value}</div>
                <div className="mt-1 text-xs text-ga-muted">{m.hint}</div>
              </CardContent>
            </Card>
          ))}
        </section>

        <section className="mt-6 grid gap-4 lg:grid-cols-[1.6fr_1fr]">
          <Card className="overflow-hidden">
            <CardHeader>
              <CardTitle>Recent enforcement</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="text-xs text-ga-muted">
                    <tr className="border-b border-ga-card-border">
                      <th className="py-2 pr-4 font-semibold">ID</th>
                      <th className="py-2 pr-4 font-semibold">Content</th>
                      <th className="py-2 pr-4 font-semibold">Type</th>
                      <th className="py-2 pr-4 font-semibold">Risk</th>
                      <th className="py-2 font-semibold">Time</th>
                    </tr>
                  </thead>
                  <tbody className="text-ga-body">
                    {rows.map((r) => (
                      <tr key={r.id} className="border-b border-ga-card-border/70">
                        <td className="py-3 pr-4 font-medium text-ga-text">{r.id}</td>
                        <td className="py-3 pr-4">{r.content}</td>
                        <td className="py-3 pr-4">{r.type}</td>
                        <td className="py-3 pr-4">
                          <Badge tone={riskTone(r.risk)}>{r.risk}</Badge>
                        </td>
                        <td className="py-3">{r.time}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <button
                  className="w-full rounded-md border border-ga-card-border bg-white px-3 py-2 text-left transition-colors duration-200 hover:bg-ga-section"
                  onClick={() => {
                    setScanRunning(true);
                    push({
                      tone: "success",
                      title: "Quick scan started",
                      description: "Analyzing text input (simulated).",
                    });
                    window.setTimeout(() => {
                      setScanRunning(false);
                      router.push("/raw-analyzer");
                    }, 900);
                  }}
                  disabled={scanRunning}
                >
                  <div className="text-sm font-semibold text-ga-text">Run Quick Scan</div>
                  <div className="text-xs text-ga-muted">Analyze text input</div>
                </button>
                <button
                  className="w-full rounded-md border border-ga-card-border bg-white px-3 py-2 text-left transition-colors duration-200 hover:bg-ga-section"
                  onClick={() => router.push("/raw-analyzer")}
                >
                  <div className="text-sm font-semibold text-ga-text">Batch Upload</div>
                  <div className="text-xs text-ga-muted">Upload files for analysis</div>
                </button>
                <button
                  className="w-full rounded-md border border-ga-card-border bg-white px-3 py-2 text-left transition-colors duration-200 hover:bg-ga-section"
                  onClick={() => router.push("/policy-engine")}
                >
                  <div className="text-sm font-semibold text-ga-text">Configure Models</div>
                  <div className="text-xs text-ga-muted">Adjust model settings</div>
                </button>
                <button
                  className="w-full rounded-md border border-ga-card-border bg-white px-3 py-2 text-left transition-colors duration-200 hover:bg-ga-section"
                  onClick={() => router.push("/reports-audit")}
                >
                  <div className="text-sm font-semibold text-ga-text">View Reports</div>
                  <div className="text-xs text-ga-muted">Latest audit reports</div>
                </button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Model Performance</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {(
                  mode === "government"
                    ? [
                        { label: "National NLP", value: 97 },
                        { label: "Vision (OSINT)", value: 93 },
                        { label: "Temporal (broadcast)", value: 90 },
                        { label: "Audio (signals)", value: 92 },
                      ]
                    : mode === "enterprise"
                      ? [
                          { label: "Text Analysis", value: 96 },
                          { label: "Image Detection", value: 92 },
                          { label: "Video Analysis", value: 88 },
                          { label: "Audio Processing", value: 91 },
                        ]
                      : [
                          { label: "Personal text guard", value: 94 },
                          { label: "Image safety", value: 90 },
                          { label: "Short video", value: 86 },
                          { label: "Voice note scan", value: 89 },
                        ]
                ).map((x) => (
                  <div key={x.label}>
                    <div className="flex items-center justify-between text-xs">
                      <div className="font-semibold text-ga-body">{x.label}</div>
                      <div className="text-ga-muted">{x.value}%</div>
                    </div>
                    <div className="mt-2 h-2 w-full rounded-full bg-white">
                      <div
                        className="h-2 rounded-full bg-[color-mix(in_oklab,var(--ga-navy)_70%,white)]"
                        style={{ width: `${x.value}%` }}
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </section>

        <OverviewCharts mode={mode} />
      </div>
    </div>
  );
}
