import type { ReactNode } from "react";

import List from "./list";
import ResourceViewLinkCard from "./link-card";

interface ResourceViewLinkListProps<T> {
  items: T[];
  getKey: (item: T) => string | number;
  getHref: (item: T) => string;
  getTitle: (item: T) => string;
  getSubtitle?: (item: T) => ReactNode;
  emptyMessage?: string;
  className?: string;
  cardClassName?: string;
}

export default function ResourceViewLinkList<T>({
  items,
  getKey,
  getHref,
  getTitle,
  getSubtitle,
  emptyMessage = "No records found.",
  className = "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3",
  cardClassName
}: ResourceViewLinkListProps<T>) {
  return (
    <List
      items={items}
      getKey={getKey}
      emptyMessage={emptyMessage}
      className={className}
      renderItem={(item) => (
        <ResourceViewLinkCard
          href={getHref(item)}
          title={getTitle(item)}
          subtitle={getSubtitle?.(item)}
          className={cardClassName}
        />
      )}
    />
  );
}
