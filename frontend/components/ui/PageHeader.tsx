import { ReactNode } from "react";
import { cx } from "@/lib/cx";

type PageHeaderProps = {
  kicker: string;
  title: string;
  description: string;
  meta?: ReactNode;
  actions?: ReactNode;
  className?: string;
};

export default function PageHeader({
  kicker,
  title,
  description,
  meta,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <header className={cx("panel", className)}>
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0">
          <p className="section-kicker">{kicker}</p>
          <h1 className="section-title mt-3">{title}</h1>
          <p className="section-subtitle mt-3">{description}</p>
          {meta ? <div className="mt-3">{meta}</div> : null}
        </div>
        {actions ? <div className="flex shrink-0 flex-wrap gap-3">{actions}</div> : null}
      </div>
    </header>
  );
}
