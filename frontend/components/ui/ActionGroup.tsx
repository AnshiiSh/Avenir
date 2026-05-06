import { ReactNode } from "react";
import { cx } from "@/lib/cx";

type ActionGroupProps = {
  children: ReactNode;
  className?: string;
};

export default function ActionGroup({ children, className }: ActionGroupProps) {
  return <div className={cx("flex flex-wrap items-center gap-3", className)}>{children}</div>;
}
