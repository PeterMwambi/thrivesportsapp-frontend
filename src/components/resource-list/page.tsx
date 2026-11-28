import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Plus, Search } from "lucide-react";

import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";

interface ResourcePageProps {
  title: string;
  total: number;
  dashboardHref: string;
  addLabel?: string;
  onAdd?: () => void;
  search: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  children: ReactNode;
  currentPage?: number;
  lastPage?: number;
  onPageChange?: (page: number) => void;
}

export function ResourcePage({
  title,
  total,
  dashboardHref,
  addLabel,
  onAdd,
  search,
  onSearchChange,
  searchPlaceholder,
  children,
  currentPage = 1,
  lastPage = 1,
  onPageChange
}: ResourcePageProps) {
  return (
    <div className="flex min-h-full flex-col">
      <main className="flex-1 space-y-6 px-4 pb-6">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-sm text-muted-foreground sm:hidden"
        >
          <Link
            href={dashboardHref}
            className="transition-colors hover:text-primary"
          >
            Dashboard
          </Link>

          <ChevronRight className="size-4" />

          <span className="font-medium text-foreground">{title}</span>
        </nav>

        <section className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              {title}
            </h1>

            <span className="inline-flex min-w-7 items-center justify-center rounded-full bg-primary/10 px-2 py-1 text-xs font-semibold text-primary">
              {total}
            </span>
          </div>

          {onAdd && (
            <Button
              type="button"
              onClick={onAdd}
              className="shrink-0 gap-2 text-white!"
            >
              <Plus className="size-4" />
              <span>
                {addLabel ??
                  `Add ${title.replace(/^My /, "").replace(/s$/, "")}`}
              </span>
            </Button>
          )}
        </section>

        <div className="relative">
          <Search
            className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />

          <Input
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={searchPlaceholder ?? `Search ${title.toLowerCase()}`}
            aria-label={`Search ${title}`}
            className="h-12 rounded-full border-border/70 bg-light pl-12 pr-4"
          />
        </div>

        {children}

        {lastPage > 1 && onPageChange && (
          <nav
            aria-label={`${title} pagination`}
            className="flex items-center justify-between gap-3 pt-2"
          >
            <p className="text-sm text-muted-foreground">
              Page {currentPage} of {lastPage}
            </p>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Previous page"
                disabled={currentPage <= 1}
                onClick={() => onPageChange(currentPage - 1)}
              >
                <ChevronLeft className="size-4" />
              </Button>

              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Next page"
                disabled={currentPage >= lastPage}
                onClick={() => onPageChange(currentPage + 1)}
              >
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </nav>
        )}
      </main>
    </div>
  );
}
