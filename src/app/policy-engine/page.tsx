"use client";

import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/toast";
import { PolicyModal } from "@/components/PolicyModal";
import { ensureSeed, getPolicies, savePolicy, type Policy } from "@/lib/storage";

export default function PolicyEnginePage() {
  const { push } = useToast();
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Policy | null>(null);

  useEffect(() => {
    ensureSeed();
    setPolicies(getPolicies());
  }, []);

  const stats = useMemo(() => {
    const active = policies.filter((p) => p.active).length;
    const rules = policies.reduce((a, p) => a + (p.rulesCount || 0), 0);
    const avgAcc =
      policies.length === 0
        ? 0
        : Math.round(
            policies.reduce((a, p) => a + (p.accuracy || 0), 0) / policies.length,
          );
    return { active, rules, avgAcc };
  }, [policies]);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ga-text">
            Policy Engine
          </h1>
          <p className="mt-1 text-sm text-ga-muted">
            Configure and manage moderation policies.
          </p>
        </div>
        <Button
          onClick={() => {
            setEditing(null);
            setOpen(true);
          }}
        >
          + Create Policy
        </Button>
      </div>

      <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Active Policies", value: String(stats.active), hint: "Across all modes" },
          { label: "Total Rules", value: String(stats.rules), hint: "Templates + custom" },
          { label: "Actions Today", value: "11,338", hint: "+22% vs avg" },
          { label: "Avg Accuracy", value: `${stats.avgAcc}%`, hint: "Rolling average" },
        ].map((s) => (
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

      <section className="mt-6 grid gap-4 lg:grid-cols-[1.65fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Active Policies</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {policies.map((p) => (
              <div
                key={p.id}
                className="rounded-lg border border-ga-card-border bg-white p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-ga-text">{p.name}</div>
                    <div className="mt-1 text-xs text-ga-muted">{p.description}</div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {p.tags.map((t) => (
                        <span
                          key={t}
                          className="rounded-full border border-ga-card-border bg-ga-section px-2 py-1 text-xs text-ga-body"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <span className="rounded-full bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700">
                        {p.active ? "Active" : "Inactive"}
                      </span>
                      <span
                        className={
                          p.risk === "High"
                            ? "rounded-full bg-red-50 px-2 py-1 text-xs font-medium text-red-700"
                            : "rounded-full bg-amber-50 px-2 py-1 text-xs font-medium text-amber-700"
                        }
                      >
                        {p.risk}
                      </span>
                    </div>
                    <div className="mt-3 text-sm font-semibold text-ga-text">
                      {p.accuracy}%
                    </div>
                    <div className="text-xs text-ga-muted">Accuracy</div>
                  </div>
                </div>
                <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-end">
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setEditing(p);
                      setOpen(true);
                    }}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() =>
                      push({
                        tone: "neutral",
                        title: "View rules",
                        description: `Rules count: ${p.rulesCount} (viewer stub).`,
                      })
                    }
                  >
                    View Rules
                  </Button>
                </div>
              </div>
            ))}
            {policies.length === 0 ? (
              <div className="text-sm text-ga-muted">No policies yet.</div>
            ) : null}
          </CardContent>
        </Card>

        <div className="grid gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Rule Templates</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {[
                { title: "Keyword Blacklist", desc: "Block content containing specific keywords or phrases" },
                { title: "Image Classification", desc: "Classify images based on visual content" },
                { title: "Sentiment Analysis", desc: "Analyze emotional tone and intent" },
                { title: "User Behavior Pattern", desc: "Detect suspicious user activity patterns" },
              ].map((t) => (
                <button
                  key={t.title}
                  className="w-full rounded-md border border-ga-card-border bg-white px-3 py-2 text-left transition-colors duration-200 hover:bg-ga-section"
                  onClick={() =>
                    (setEditing(null),
                    setOpen(true),
                    push({
                      tone: "success",
                      title: "Template applied",
                      description: t.title,
                    }))
                  }
                >
                  <div className="text-sm font-semibold text-ga-text">{t.title}</div>
                  <div className="text-xs text-ga-muted">{t.desc}</div>
                </button>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-ga-body">
              {[
                { title: "Hate Speech Detection", line: "Blocked: Post #28472", time: "2 min ago" },
                { title: "NSFW Content Filter", line: "Flagged: Image #8472", time: "5 min ago" },
                { title: "Spam & Fraud Detection", line: "Blocked: Comment #12823", time: "8 min ago" },
                { title: "Violence & Gore", line: "Escalated: Video #11347", time: "15 min ago" },
              ].map((a) => (
                <div
                  key={a.title + a.time}
                  className="rounded-md border border-ga-card-border bg-white px-3 py-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-medium text-ga-text">{a.title}</div>
                    <div className="text-xs text-ga-muted">{a.time}</div>
                  </div>
                  <div className="mt-1 text-xs text-ga-muted">{a.line}</div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </section>

      <PolicyModal
        open={open}
        initial={editing}
        onClose={() => setOpen(false)}
        onSave={(draft) => {
          const next = savePolicy({
            id: draft.id,
            name: draft.name,
            description: draft.description,
            active: draft.active,
            risk: draft.risk,
            tags: draft.tags,
            accuracy: draft.accuracy,
            rulesCount: draft.rulesCount,
          });
          setPolicies(next);
          push({
            tone: "success",
            title: draft.id ? "Policy updated" : "Policy created",
            description: draft.name,
          });
        }}
      />
    </div>
  );
}

