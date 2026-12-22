import { SkeletonBlock } from "@/src/components/shared/helpers";

export default function SchoolViewSkeleton() {
  return (
    <section
      aria-label="Loading school"
      aria-busy="true"
      className="grid gap-6 px-4"
    >
      {/* Page Header */}
      <div className="space-y-3">
        <SkeletonBlock className="h-7 w-56 max-w-full" />
      </div>

      {/* Overview */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="rounded-xl border border-border bg-background p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1 space-y-3">
                <SkeletonBlock className="h-3 w-20" />
                <SkeletonBlock className="h-6 w-12" />
              </div>
              <SkeletonBlock className="size-10 shrink-0 rounded-xl" />
            </div>
          </div>
        ))}
      </div>

      {/* School Information */}
      <div className="grid gap-4">
        <SkeletonBlock className="h-5 w-40" />

        <div className="rounded-xl border border-border bg-background p-4">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div key={item} className="flex items-start gap-3">
                <SkeletonBlock className="size-9 shrink-0 rounded-lg" />
                <div className="min-w-0 flex-1 space-y-3">
                  <SkeletonBlock className="h-3 w-24" />
                  <SkeletonBlock
                    className={`h-4 ${item === 1 ? "w-4/5" : "w-3/5"}`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Groups */}
      <div className="grid gap-4">
        <SkeletonBlock className="h-5 w-20" />

        <div className="grid gap-3">
          {[1, 2, 3].map((group) => (
            <div
              key={group}
              className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background p-4"
            >
              <div className="min-w-0 flex-1 space-y-2">
                <SkeletonBlock className="h-4 w-2/5 max-w-48" />
                <SkeletonBlock className="h-3 w-24" />
              </div>
              <SkeletonBlock className="size-9 shrink-0 rounded-lg" />
            </div>
          ))}
        </div>
      </div>

      {/* Coaches */}
      <div className="grid gap-4">
        <SkeletonBlock className="h-5 w-24" />

        <div className="grid gap-3">
          {[1, 2, 3].map((coach) => (
            <div
              key={coach}
              className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background p-4"
            >
              <div className="min-w-0 flex-1 space-y-2">
                <SkeletonBlock className="h-4 w-2/5 max-w-48" />
                <SkeletonBlock className="h-3 w-28" />
              </div>
              <SkeletonBlock className="size-9 shrink-0 rounded-lg" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
