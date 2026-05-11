import { cn } from "./cn";

type Tone = "neutral" | "high" | "medium" | "low";

export function Badge({
  tone = "neutral",
  className,
  ...props
}: { tone?: Tone } & React.HTMLAttributes<HTMLSpanElement>) {
  const toneClasses =
    tone === "high"
      ? "bg-red-50 text-red-700 border-red-200"
      : tone === "medium"
        ? "bg-amber-50 text-amber-700 border-amber-200"
        : tone === "low"
          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
          : "bg-white text-ga-body border-ga-card-border";

  return (
    <span
      {...props}
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium",
        toneClasses,
        className,
      )}
    />
  );
}

