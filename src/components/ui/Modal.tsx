"use client";

import { useEffect } from "react";
import { cn } from "@/components/ui/cn";

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  widthClassName = "max-w-xl",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  widthClassName?: string;
}) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    if (open) document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        className="absolute inset-0 bg-black/35"
        aria-label="Close dialog"
        onClick={onClose}
      />
      <div className="absolute inset-0 grid place-items-center p-4">
        <div
          className={cn(
            "w-full rounded-xl border border-ga-card-border bg-white shadow-[var(--shadow-ga-soft)]",
            widthClassName,
          )}
          role="dialog"
          aria-modal="true"
        >
          <div className="border-b border-ga-card-border px-5 py-4">
            <div className="text-base font-semibold text-ga-text">{title}</div>
            {description ? (
              <div className="mt-1 text-sm text-ga-muted">{description}</div>
            ) : null}
          </div>
          <div className="px-5 py-4">{children}</div>
        </div>
      </div>
    </div>
  );
}

