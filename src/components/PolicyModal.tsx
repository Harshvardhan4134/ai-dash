"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { cn } from "@/components/ui/cn";
import type { Policy } from "@/lib/storage";

type Draft = {
  id?: string;
  name: string;
  description: string;
  active: boolean;
  risk: Policy["risk"];
  tags: Policy["tags"];
  accuracy: number;
  rulesCount: number;
};

const TAGS: Array<Policy["tags"][number]> = ["Text", "Image", "Video", "Audio"];

export function PolicyModal({
  open,
  onClose,
  initial,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  initial?: Policy | null;
  onSave: (draft: Draft) => void;
}) {
  const start = useMemo<Draft>(
    () =>
      initial
        ? {
            id: initial.id,
            name: initial.name,
            description: initial.description,
            active: initial.active,
            risk: initial.risk,
            tags: initial.tags,
            accuracy: initial.accuracy,
            rulesCount: initial.rulesCount,
          }
        : {
            name: "",
            description: "",
            active: true,
            risk: "Medium",
            tags: ["Text"],
            accuracy: 90,
            rulesCount: 10,
          },
    [initial],
  );

  const [draft, setDraft] = useState<Draft>(start);

  // When reopening with a different policy, refresh draft.
  // (simple reset: key the modal by id)
  const modalKey = initial?.id ?? "new";

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? "Edit policy" : "Create policy"}
      description="Policies control enforcement rules, thresholds, and audit behavior."
      widthClassName="max-w-2xl"
      key={modalKey}
    >
      <div className="grid gap-4">
        <div className="grid gap-2">
          <label className="text-xs font-semibold text-ga-muted">Name</label>
          <input
            value={draft.name}
            onChange={(e) => setDraft((p) => ({ ...p, name: e.target.value }))}
            className="w-full rounded-md border border-ga-card-border bg-white px-3 py-2 text-sm text-ga-text"
            placeholder="e.g. Financial Fraud Policy"
          />
        </div>

        <div className="grid gap-2">
          <label className="text-xs font-semibold text-ga-muted">Description</label>
          <textarea
            value={draft.description}
            onChange={(e) =>
              setDraft((p) => ({ ...p, description: e.target.value }))
            }
            className="h-24 w-full resize-none rounded-md border border-ga-card-border bg-white px-3 py-2 text-sm text-ga-text"
            placeholder="What does this policy detect and enforce?"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-2">
            <label className="text-xs font-semibold text-ga-muted">Risk level</label>
            <select
              value={draft.risk}
              onChange={(e) =>
                setDraft((p) => ({ ...p, risk: e.target.value as Draft["risk"] }))
              }
              className="w-full rounded-md border border-ga-card-border bg-white px-3 py-2 text-sm text-ga-text"
            >
              <option>High</option>
              <option>Medium</option>
              <option>Low</option>
            </select>
          </div>

          <div className="grid gap-2">
            <label className="text-xs font-semibold text-ga-muted">Status</label>
            <div className="flex items-center justify-between rounded-md border border-ga-card-border bg-white px-3 py-2">
              <span className="text-sm font-medium text-ga-body">
                {draft.active ? "Active" : "Inactive"}
              </span>
              <input
                type="checkbox"
                checked={draft.active}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, active: e.target.checked }))
                }
              />
            </div>
          </div>
        </div>

        <div className="grid gap-2">
          <label className="text-xs font-semibold text-ga-muted">Applies to</label>
          <div className="flex flex-wrap gap-2">
            {TAGS.map((t) => {
              const on = draft.tags.includes(t);
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() =>
                    setDraft((p) => ({
                      ...p,
                      tags: on ? p.tags.filter((x) => x !== t) : [...p.tags, t],
                    }))
                  }
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-semibold transition-colors duration-200",
                    on
                      ? "border-transparent bg-ga-navy text-white"
                      : "border-ga-card-border bg-white text-ga-body hover:bg-ga-section",
                  )}
                >
                  {t}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-ga-card-border bg-ga-section p-4">
            <div className="text-xs font-semibold text-ga-muted">Accuracy</div>
            <div className="mt-2 flex items-center justify-between">
              <div className="text-sm font-semibold text-ga-text">{draft.accuracy}%</div>
              <input
                type="range"
                min={50}
                max={99}
                value={draft.accuracy}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, accuracy: Number(e.target.value) }))
                }
              />
            </div>
          </div>
          <div className="rounded-lg border border-ga-card-border bg-ga-section p-4">
            <div className="text-xs font-semibold text-ga-muted">Rules</div>
            <div className="mt-2 flex items-center justify-between">
              <div className="text-sm font-semibold text-ga-text">{draft.rulesCount}</div>
              <input
                type="range"
                min={1}
                max={40}
                value={draft.rulesCount}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, rulesCount: Number(e.target.value) }))
                }
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={() => {
              onSave(draft);
              onClose();
            }}
            disabled={!draft.name.trim() || draft.tags.length === 0}
          >
            Save policy
          </Button>
        </div>
      </div>
    </Modal>
  );
}

