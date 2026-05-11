"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/toast";

function LineChart() {
  const points = [
    [0, 40],
    [20, 42],
    [40, 55],
    [60, 52],
    [80, 60],
    [100, 38],
  ];
  const p = points.map(([x, y]) => `${x},${80 - y}`).join(" ");
  return (
    <svg viewBox="0 0 100 60" className="h-44 w-full">
      <path d="M0 50 H100" stroke="#E2E8F0" />
      <path d="M0 30 H100" stroke="#E2E8F0" />
      <path d="M0 10 H100" stroke="#E2E8F0" />
      <polyline
        points={p}
        fill="none"
        stroke="color-mix(in oklab, var(--ga-navy) 70%, white)"
        strokeWidth="2"
      />
    </svg>
  );
}

function Donut() {
  const segments = [
    { label: "Hate Speech", pct: 35, color: "#DC2626" },
    { label: "NSFW", pct: 25, color: "#F59E0B" },
    { label: "Spam", pct: 20, color: "#2563EB" },
    { label: "Violence", pct: 12, color: "#10B981" },
    { label: "Other", pct: 8, color: "#94A3B8" },
  ];
  const r = 34;
  const c = 2 * Math.PI * r;
  let acc = 0;
  return (
    <div className="grid grid-cols-[160px_1fr] items-center gap-4">
      <svg width="160" height="160" viewBox="0 0 160 160" aria-label="Policy violations">
        <g transform="translate(80 80) rotate(-90)">
          <circle r={r} cx="0" cy="0" fill="none" stroke="#E2E8F0" strokeWidth="14" />
          {segments.map((s) => {
            const dash = (c * s.pct) / 100;
            const gap = c - dash;
            const el = (
              <circle
                key={s.label}
                r={r}
                cx="0"
                cy="0"
                fill="none"
                stroke={s.color}
                strokeWidth="14"
                strokeDasharray={`${dash} ${gap}`}
                strokeDashoffset={(-c * acc) / 100}
              />
            );
            acc += s.pct;
            return el;
          })}
        </g>
      </svg>
      <div className="space-y-2 text-sm">
        {segments.map((s) => (
          <div key={s.label} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span
                className="inline-block size-2 rounded-full"
                style={{ background: s.color }}
              />
              <span className="text-ga-body">{s.label}</span>
            </div>
            <span className="text-ga-muted">{s.pct}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ReportsAuditPage() {
  const { push } = useToast();

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ga-text">
            Reports & Audit
          </h1>
          <p className="mt-1 text-sm text-ga-muted">
            Analytics, compliance, and activity logs.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary">Last 7 Days</Button>
          <Button
            onClick={() =>
              push({
                tone: "success",
                title: "Export started",
                description: "Generating report (stub).",
              })
            }
          >
            Export Report
          </Button>
        </div>
      </div>

      <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
        {[
          { label: "Total Analyzed", value: "29.2K" },
          { label: "Content Blocked", value: "2,190" },
          { label: "False Positives", value: "147" },
          { label: "Human Reviews", value: "89" },
          { label: "Avg Response", value: "1.2s" },
          { label: "Policy Violations", value: "438" },
        ].map((s) => (
          <Card key={s.label}>
            <CardHeader>
              <CardTitle>{s.label}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-semibold text-ga-text">{s.value}</div>
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Content Analysis Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <LineChart />
            <div className="mt-1 flex justify-between text-xs text-ga-muted">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
                <span key={d}>{d}</span>
              ))}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Policy Violations by Type</CardTitle>
          </CardHeader>
          <CardContent>
            <Donut />
          </CardContent>
        </Card>
      </section>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Compliance Reports</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {[
            { title: "Monthly Compliance Summary", id: "CR-047", date: "Feb 2026" },
            { title: "GDPR Data Processing Report", id: "CR-046", date: "Feb 2026" },
            { title: "Content Transparency Report", id: "CR-045", date: "Jan 2026" },
          ].map((r) => (
            <div
              key={r.id}
              className="flex items-center justify-between rounded-lg border border-ga-card-border bg-white p-4"
            >
              <div>
                <div className="text-sm font-semibold text-ga-text">{r.title}</div>
                <div className="text-xs text-ga-muted">
                  {r.id} · {r.date}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700">
                  Ready
                </span>
                <Button
                  variant="secondary"
                  onClick={() =>
                    push({
                      tone: "success",
                      title: "Downloaded",
                      description: `${r.id} downloaded (stub).`,
                    })
                  }
                >
                  Download
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Compliance exports</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-ga-body">
              Export case reports with policy match trace and model reasoning.
            </p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button
                className="flex-1"
                onClick={() => {
                  const content = `Guardian AI — Compliance Report\n\nGenerated: ${new Date().toISOString()}\n\nThis is a placeholder export.\n`;
                  const blob = new Blob([content], { type: "application/pdf" });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = `guardian-ai-compliance-${new Date()
                    .toISOString()
                    .slice(0, 10)}.pdf`;
                  document.body.appendChild(a);
                  a.click();
                  a.remove();
                  URL.revokeObjectURL(url);
                  push({
                    tone: "success",
                    title: "PDF exported",
                    description: "Downloaded a placeholder PDF.",
                  });
                }}
              >
                Export PDF
              </Button>
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => {
                  const payload = {
                    generatedAt: new Date().toISOString(),
                    type: "compliance-export",
                    include: ["policy-match-trace", "explainability", "human-overrides"],
                  };
                  const blob = new Blob([JSON.stringify(payload, null, 2)], {
                    type: "application/json",
                  });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = `guardian-ai-compliance-${new Date()
                    .toISOString()
                    .slice(0, 10)}.json`;
                  document.body.appendChild(a);
                  a.click();
                  a.remove();
                  URL.revokeObjectURL(url);
                  push({
                    tone: "success",
                    title: "JSON exported",
                    description: "Downloaded a compliance payload (stub).",
                  });
                }}
              >
                Export JSON
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Audit logs</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-ga-body">
            <div className="flex justify-between">
              <span className="text-ga-muted">Explainability logs</span>
              <span className="font-medium text-ga-text">Enabled</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ga-muted">Policy match trace</span>
              <span className="font-medium text-ga-text">Stored</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ga-muted">Human overrides</span>
              <span className="font-medium text-ga-text">Tracked</span>
            </div>
            <div className="pt-2">
              <Button
                variant="secondary"
                className="w-full"
                onClick={() =>
                  push({
                    tone: "neutral",
                    title: "Audit logs",
                    description: "Log viewer will load here once connected.",
                  })
                }
              >
                View logs
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

