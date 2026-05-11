"use client";

import { cn } from "@/components/ui/cn";

export type OperatingMode = "government" | "enterprise" | "personal";

const MODES: Array<{ id: OperatingMode; label: string; short: string }> = [
  { id: "government", label: "Government", short: "🌐 Government" },
  { id: "enterprise", label: "Enterprise", short: "🏢 Enterprise" },
  { id: "personal", label: "Personal", short: "👤 Personal" },
];

export function ModeSwitch({
  value,
  onChange,
  className,
}: {
  value: OperatingMode;
  onChange: (next: OperatingMode) => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-lg border border-ga-card-border bg-white p-1",
        className,
      )}
      role="tablist"
      aria-label="Operating mode"
    >
      {MODES.map((m) => {
        const active = m.id === value;
        return (
          <button
            key={m.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(m.id)}
            className={cn(
              "rounded-md px-3 py-1.5 text-sm font-medium transition-colors duration-200",
              active
                ? "bg-ga-navy text-white"
                : "text-ga-body hover:bg-ga-section",
            )}
          >
            <span className="hidden sm:inline">{m.short}</span>
            <span className="sm:hidden">{m.label}</span>
          </button>
        );
      })}
    </div>
  );
}

