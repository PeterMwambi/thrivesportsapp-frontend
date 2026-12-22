import { SkeletonBlock } from "@/src/components/shared/helpers";

export default function CoachesSkeleton() {
  return (
    <section
      aria-label="Loading coaches"
      aria-busy="true"
      className="grid grid-cols-1 gap-4 px-4"
    >
      {[1, 2, 3, 4, 5, 6].map((coach) => (
        <div
          key={coach}
          className="rounded-xl border border-border bg-background p-4"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0 flex-1 space-y-3">
              <SkeletonBlock className="h-4 w-2/5 max-w-48" />

              <div className="flex flex-wrap items-center gap-2">
                <SkeletonBlock className="h-3 w-28" />
                <SkeletonBlock className="h-3 w-16" />
                <SkeletonBlock className="h-3 w-14" />
              </div>
            </div>

            <SkeletonBlock className="size-8 shrink-0 rounded-lg" />
          </div>
        </div>
      ))}
    </section>
  );
}
