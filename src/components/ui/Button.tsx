import Link from "next/link";
import { cn } from "./cn";

type ButtonVariant = "primary" | "secondary" | "ghost";

type CommonProps = {
  variant?: ButtonVariant;
  className?: string;
  children: React.ReactNode;
};

function baseClasses(variant: ButtonVariant) {
  switch (variant) {
    case "primary":
      return "bg-ga-navy text-white hover:bg-ga-navy-hover shadow-ga-soft";
    case "secondary":
      return "bg-white text-ga-text border border-ga-card-border hover:bg-ga-section";
    case "ghost":
      return "bg-transparent text-ga-body hover:bg-ga-section";
  }
}

export function Button({
  variant = "primary",
  className,
  ...props
}: CommonProps & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors duration-200 disabled:opacity-50 disabled:pointer-events-none",
        baseClasses(variant),
        className,
      )}
    />
  );
}

export function ButtonLink({
  variant = "primary",
  className,
  href,
  ...props
}: CommonProps & Omit<React.ComponentProps<typeof Link>, "className">) {
  return (
    <Link
      {...props}
      href={href}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors duration-200",
        baseClasses(variant),
        className,
      )}
    />
  );
}

