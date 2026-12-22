import type { ReactNode } from "react";

import Detail from "./detail";

export interface ResourceDetail {
  label: string;
  value: string | number;
  icon?: ReactNode;
}

interface ResourceViewDetailGridProps {
  items: ResourceDetail[];
  columns?: string;
  variant?: "panel" | "cards";
}

export default function ResourceViewDetailGrid({
  items,
  columns = "sm:grid-cols-2 lg:grid-cols-3",
  variant = "panel"
}: ResourceViewDetailGridProps) {
  return (
    <div
      className={[
        "grid gap-5",
        columns,
        variant === "panel"
          ? "rounded-xl border border-border bg-light p-4"
          : ""
      ].join(" ")}
    >
      {items.map((item) => (
        <div
          key={item.label}
          className={
            variant === "cards"
              ? "rounded-xl border border-border bg-light p-4"
              : ""
          }
        >
          <Detail label={item.label} value={item.value} icon={item.icon} />
        </div>
      ))}
    </div>
  );
}
