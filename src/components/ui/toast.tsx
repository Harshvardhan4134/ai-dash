"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { cn } from "@/components/ui/cn";

type ToastTone = "neutral" | "success" | "danger";
type Toast = {
  id: string;
  title: string;
  description?: string;
  tone: ToastTone;
};

const ToastContext = createContext<{
  push: (t: Omit<Toast, "id">) => void;
} | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const push = useCallback((t: Omit<Toast, "id">) => {
    const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const toast: Toast = { id, ...t };
    setToasts((prev) => [toast, ...prev].slice(0, 3));
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((x) => x.id !== id));
    }, 3200);
  }, []);

  const value = useMemo(() => ({ push }), [push]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-[340px] flex-col gap-2">
        {toasts.map((t) => {
          const tone =
            t.tone === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : t.tone === "danger"
                ? "border-red-200 bg-red-50 text-red-900"
                : "border-ga-card-border bg-white text-ga-text";

          return (
            <div
              key={t.id}
              className={cn(
                "pointer-events-auto rounded-lg border p-3 shadow-[var(--shadow-ga-soft)]",
                tone,
              )}
              role="status"
              aria-live="polite"
            >
              <div className="text-sm font-semibold">{t.title}</div>
              {t.description ? (
                <div className="mt-1 text-xs opacity-80">{t.description}</div>
              ) : null}
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}

