"use client";

import { useMemo } from "react";
import type { OperatingMode } from "@/components/ModeSwitch";
import { chartSeries } from "@/lib/tier-config";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";

function BarChart({
  rows,
  accent,
}: {
  rows: { label: string; value: number }[];
  accent: string;
}) {
  const max = useMemo(() => Math.max(1, ...rows.map((r) => r.value)), [rows]);
  return (
    <div className="space-y-3">
      {rows.map((r) => (
        <div key={r.label}>
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-ga-body">{r.label}</span>
            <span className="text-ga-muted">{r.value}%</span>
          </div>
          <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-white">
            <div
              className="h-full rounded-full transition-[width] duration-500 ease-out"
              style={{
                width: `${(r.value / max) * 100}%`,
                background: accent,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function Sparkline({ values, stroke }: { values: number[]; stroke: string }) {
  const w = 320;
  const h = 96;
  const pad = 8;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pts = values
    .map((v, i) => {
      const x = pad + (i / (values.length - 1 || 1)) * (w - pad * 2);
      const y = pad + (1 - (v - min) / span) * (h - pad * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  const last = values[values.length - 1] ?? 0;
  const first = values[0] ?? 0;
  const delta = last - first;
  return (
    <div>
      <div className="mb-2 flex items-end justify-between gap-3">
        <div>
          <div className="text-2xl font-semibold text-ga-text">{last}</div>
          <div className="text-xs text-ga-muted">Scans / hr (simulated)</div>
        </div>
        <div
          className={
            delta >= 0 ? "text-xs font-medium text-emerald-700" : "text-xs font-medium text-red-700"
          }
        >
          {delta >= 0 ? "+" : ""}
          {delta} vs start
        </div>
      </div>
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="w-full max-h-28 text-ga-card-border"
        role="img"
        aria-label="Scan volume trend"
      >
        <polyline
          fill="none"
          stroke={stroke}
          strokeWidth="2.5"
          strokeLinejoin="round"
          strokeLinecap="round"
          points={pts}
        />
      </svg>
    </div>
  );
}

function RiskStack({ high, medium, low }: { high: number; medium: number; low: number }) {
  return (
    <div>
      <div className="flex h-3 w-full overflow-hidden rounded-full bg-white">
        <div className="h-full bg-red-500/85" style={{ width: `${high}%` }} title="High" />
        <div className="h-full bg-amber-400/90" style={{ width: `${medium}%` }} title="Medium" />
        <div className="h-full bg-emerald-500/85" style={{ width: `${low}%` }} title="Low" />
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
        <div>
          <div className="font-semibold text-ga-text">{high}%</div>
          <div className="text-ga-muted">High</div>
        </div>
        <div>
          <div className="font-semibold text-ga-text">{medium}%</div>
          <div className="text-ga-muted">Medium</div>
        </div>
        <div>
          <div className="font-semibold text-ga-text">{low}%</div>
          <div className="text-ga-muted">Low</div>
        </div>
      </div>
    </div>
  );
}

export function OverviewCharts({ mode }: { mode: OperatingMode }) {
  const data = chartSeries(mode);
  const accent =
    mode === "government"
      ? "color-mix(in oklab, var(--ga-navy) 78%, white)"
      : mode === "enterprise"
        ? "color-mix(in oklab, var(--ga-accent) 70%, white)"
        : "color-mix(in oklab, var(--ga-accent) 55%, var(--ga-navy))";

  return (
    <section className="mt-8 grid gap-4 lg:grid-cols-3">
      <Card>
        <CardHeader>
          <CardTitle>Enforcement by channel</CardTitle>
        </CardHeader>
        <CardContent>
          <BarChart rows={data.byChannel} accent={accent} />
          <p className="mt-4 text-xs text-ga-muted">
            Share of automated policy actions in the last 7 days, scoped to your tier.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Scan volume trend</CardTitle>
        </CardHeader>
        <CardContent>
          <Sparkline values={data.trend} stroke="var(--ga-accent)" />
          <p className="mt-2 text-xs text-ga-muted">
            Rolling throughput for moderation jobs (demo series).
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Risk distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <RiskStack high={data.riskSplit.high} medium={data.riskSplit.medium} low={data.riskSplit.low} />
          <p className="mt-4 text-xs text-ga-muted">
            Outcomes weighted by model confidence — aligns with policy enforcement reporting.
          </p>
        </CardContent>
      </Card>
    </section>
  );
}
