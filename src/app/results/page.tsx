"use client";

import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/toast";

type RunPayload = {
  createdAt: string;
  policy: { name: string; region: string; language: string };
  inputs: {
    text: { enabled: boolean; tab: string; content: string; language: string };
    image: { enabled: boolean; tab: string; url: string; ocr: boolean; objectDetection: boolean; nsfwThreshold: number };
    video: { enabled: boolean; tab: string; url: string; frameSampling: number; sceneDetection: boolean; autoExtractAudio: boolean };
    audio: { enabled: boolean; tab: string; url: string; languageMode: "Auto" | "Manual"; speakerSeparation: boolean; profanityLevel: number };
  };
  results: {
    scores: { text?: number; image?: number; video?: number; audio?: number };
    finalScore: number;
    decision: "ALLOW" | "RESTRICT" | "BLOCK";
    risk: "Low" | "Medium" | "High";
  };
};

function Gauge({ value }: { value: number }) {
  const r = 44;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, value)) / 100;
  const dash = c * pct;
  const gap = c - dash;

  return (
    <div className="relative grid place-items-center">
      <svg width="120" height="120" viewBox="0 0 120 120" aria-label="Risk score">
        <circle cx="60" cy="60" r={r} stroke="#E2E8F0" strokeWidth="10" fill="none" />
        <circle
          cx="60"
          cy="60"
          r={r}
          stroke="#DC2626"
          strokeWidth="10"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${gap}`}
          transform="rotate(-90 60 60)"
        />
      </svg>
      <div className="absolute text-center">
        <div className="text-2xl font-semibold text-ga-text">{value}%</div>
        <div className="text-xs text-ga-muted">High Risk</div>
      </div>
    </div>
  );
}

export default function ResultsPage() {
  const { push } = useToast();
  const [run, setRun] = useState<RunPayload | null>(null);

  useEffect(() => {
    const raw = localStorage.getItem("ga:lastRun");
    if (!raw) return;
    try {
      setRun(JSON.parse(raw) as RunPayload);
    } catch {
      // ignore
    }
  }, []);

  const scores = useMemo(() => run?.results.scores ?? {}, [run]);
  const finalScore = run?.results.finalScore ?? 82;
  const decision = run?.results.decision ?? "BLOCK";
  const risk = run?.results.risk ?? "High";

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight text-ga-text">
        Manual Output & Results
      </h1>
      <p className="mt-1 text-sm text-ga-muted">
        Review analysis results and make moderation decisions.
      </p>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1.65fr_1fr]">
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-3">
                <CardTitle>Text Model Output</CardTitle>
                <Badge tone={risk === "High" ? "high" : risk === "Medium" ? "medium" : "low"}>
                  {risk} Risk — {scores.text ?? 92}%
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-ga-body">
              {run?.inputs.text.content?.trim() ? (
                <div className="rounded-md border border-ga-card-border bg-white px-3 py-2 text-sm text-ga-body">
                  <div className="text-xs font-semibold text-ga-muted">Input</div>
                  <div className="mt-1 line-clamp-3">{run.inputs.text.content}</div>
                </div>
              ) : null}
              {[
                { t: "Detected hate speech pattern", p: "94%" },
                { t: "Threatening language identified", p: "87%" },
                { t: "Discriminatory content flagged", p: "78%" },
              ].map((x) => (
                <div
                  key={x.t}
                  className="flex items-center justify-between rounded-md border border-ga-card-border bg-white px-3 py-2"
                >
                  <div className="font-medium text-ga-text">{x.t}</div>
                  <div className="text-xs text-ga-muted">{x.p}</div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-3">
                <CardTitle>Image Model Output</CardTitle>
                <Badge tone={risk === "High" ? "high" : risk === "Medium" ? "medium" : "low"}>
                  {risk} Risk — {scores.image ?? 78}%
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-md border border-ga-card-border bg-white p-3">
                <div className="text-xs font-semibold text-ga-muted">Detected objects</div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {["Person", "Weapon", "Text Overlay", "Logo"].map((t) => (
                    <span
                      key={t}
                      className="rounded-full border border-ga-card-border bg-ga-section px-2 py-1 text-xs text-ga-body"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
              <div className="rounded-md border border-ga-card-border bg-white p-3">
                <div className="text-xs font-semibold text-ga-muted">NSFW score</div>
                <div className="mt-2 flex items-center justify-between text-sm">
                  <div className="font-medium text-ga-text">42%</div>
                  <div className="text-xs text-ga-muted">Below threshold</div>
                </div>
                <div className="mt-2 h-2 w-full rounded-full bg-ga-section">
                  <div className="h-2 w-[42%] rounded-full bg-amber-500" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-3">
                <CardTitle>Video Model Output</CardTitle>
                <Badge tone={risk === "High" ? "high" : risk === "Medium" ? "medium" : "low"}>
                  {risk} Risk — {scores.video ?? 65}%
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="grid gap-2 text-sm text-ga-body sm:grid-cols-3">
              {[
                { k: "Flagged frames", v: "3 of 847" },
                { k: "Duration analyzed", v: "2:34" },
                { k: "Scenes detected", v: "12" },
              ].map((x) => (
                <div key={x.k} className="rounded-md border border-ga-card-border bg-white p-3">
                  <div className="text-xs font-semibold text-ga-muted">{x.k}</div>
                  <div className="mt-2 font-semibold text-ga-text">{x.v}</div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-3">
                <CardTitle>Audio Model Output</CardTitle>
                <Badge tone={risk === "High" ? "high" : risk === "Medium" ? "medium" : "low"}>
                  {risk} Risk — {scores.audio ?? 71}%
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="grid gap-2 text-sm text-ga-body sm:grid-cols-3">
              {[
                { k: "Transcript length", v: "482 words" },
                { k: "Violation tags", v: "Profanity, aggressive tone" },
                { k: "Language", v: "English (98.2%)" },
              ].map((x) => (
                <div key={x.k} className="rounded-md border border-ga-card-border bg-white p-3">
                  <div className="text-xs font-semibold text-ga-muted">{x.k}</div>
                  <div className="mt-2 font-semibold text-ga-text">{x.v}</div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Fusion Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { label: "Text Model", pct: scores.text ?? 92 },
                { label: "Image Model", pct: scores.image ?? 78 },
                { label: "Video Model", pct: scores.video ?? 65 },
                { label: "Audio Model", pct: scores.audio ?? 71 },
              ].map((x) => (
                <div key={x.label}>
                  <div className="flex items-center justify-between text-xs">
                    <div className="font-semibold text-ga-body">{x.label}</div>
                    <div className="text-ga-muted">{x.pct}%</div>
                  </div>
                  <div className="mt-2 h-2 w-full rounded-full bg-white">
                    <div
                      className="h-2 rounded-full bg-[color-mix(in_oklab,var(--ga-navy)_70%,white)]"
                      style={{ width: `${x.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Weighted Final Score</CardTitle>
            </CardHeader>
            <CardContent className="flex justify-center">
              <Gauge value={finalScore} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Final Decision</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div
                className={
                  decision === "BLOCK"
                    ? "rounded-md border border-red-200 bg-red-50 p-3 text-center"
                    : decision === "RESTRICT"
                      ? "rounded-md border border-amber-200 bg-amber-50 p-3 text-center"
                      : "rounded-md border border-emerald-200 bg-emerald-50 p-3 text-center"
                }
              >
                <div
                  className={
                    decision === "BLOCK"
                      ? "text-sm font-semibold text-red-700"
                      : decision === "RESTRICT"
                        ? "text-sm font-semibold text-amber-700"
                        : "text-sm font-semibold text-emerald-700"
                  }
                >
                  {decision}
                </div>
                <div className="mt-1 text-xs opacity-80">
                  Recommended action based on analysis.
                </div>
              </div>
              <Button
                className="w-full"
                onClick={() =>
                  push({ tone: "success", title: "Saved", description: "Saved analysis (stub)." })
                }
              >
                Save Analysis
              </Button>
              <Button
                variant="secondary"
                className="w-full"
                onClick={() =>
                  push({
                    tone: "neutral",
                    title: "Sent",
                    description: "Sent to moderation queue (stub).",
                  })
                }
              >
                Send to Moderation Queue
              </Button>
              <Button
                variant="ghost"
                className="w-full"
                onClick={() =>
                  push({
                    tone: "neutral",
                    title: "Marked",
                    description: "Marked as false positive (stub).",
                  })
                }
              >
                Mark False Positive
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

