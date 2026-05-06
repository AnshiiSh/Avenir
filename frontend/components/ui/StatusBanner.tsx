import { ReactNode } from "react";
import { cx } from "@/lib/cx";

type StatusVariant = "info" | "success" | "error" | "muted" | "warning";

type StatusBannerProps = {
  variant?: StatusVariant;
  children: ReactNode;
  className?: string;
};

const variantClasses: Record<StatusVariant, string> = {
  info: "rounded-md border border-blue-200 bg-blue-50 px-3 py-2 text-sm text-blue-700",
  success: "status-success",
  error: "status-error",
  muted: "rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600",
  warning: "rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-700",
};

export default function StatusBanner({
  variant = "info",
  children,
  className,
}: StatusBannerProps) {
  return <p className={cx(variantClasses[variant], className)}>{children}</p>;
}
