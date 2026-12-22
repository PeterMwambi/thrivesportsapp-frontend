import type { ReactNode } from "react";
import { cn } from "@/src/lib/utils";

interface ViewListProps<T> {
  items: T[];
  getKey: (item: T) => string | number;
  renderItem: (item: T, index: number) => ReactNode;
  emptyMessage?: string;
  className?: string;
}

export default function ViewList<T>({
  items,
  getKey,
  renderItem,
  emptyMessage = "No records found.",
  className
}: ViewListProps<T>) {
  if (items.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border px-4 py-8 text-center">
        <p className="text-sm text-muted-foreground">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className={cn(className)}>
      {items.map((item, index) => (
        <div key={getKey(item)}>{renderItem(item, index)}</div>
      ))}
    </div>
  );
}
