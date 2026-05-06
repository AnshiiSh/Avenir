import { ReactNode } from "react";
import { cx } from "@/lib/cx";

type EmptyStateProps = {
  title: string;
  description: string;
  actions?: ReactNode;
  className?: string;
};

export default function EmptyState({
  title,
  description,
  actions,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cx(
        "rounded-2xl border border-dashed border-slate-300 bg-white/70 px-6 py-8 text-center shadow-sm",
        className,
      )}
    >
      <div className="mx-auto max-w-xl">
        <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
        <p className="mt-2 text-sm text-slate-600">{description}</p>
        {actions ? <div className="mt-4 flex flex-wrap justify-center gap-3">{actions}</div> : null}
      </div>
    </div>
  );
}
