import { SkeletonBlock } from "@/src/components/shared/helpers";

export default function SessionPlanViewSkeleton() {
  return (
    <section
      aria-label="Loading session plan"
      aria-busy="true"
      className="grid gap-6 px-4"
    >
      {/* Page Header */}
      <div className="space-y-3">
        <SkeletonBlock className="h-7 w-56 max-w-full" />
        <SkeletonBlock className="h-4 w-52 max-w-full" />
      </div>

      {/* Overview */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-4">
        {[1, 2, 3, 4, 5, 6].map((item) => (
          <div
            key={item}
            className="rounded-xl border border-border bg-background p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1 space-y-3">
                <SkeletonBlock className="h-3 w-20" />
                <SkeletonBlock className="h-6 w-24 max-w-full" />
              </div>
              <SkeletonBlock className="size-10 shrink-0 rounded-xl" />
            </div>
          </div>
        ))}
      </div>

      {/* Session Details */}
      <div className="grid gap-4">
        <SkeletonBlock className="h-5 w-32" />

        <div className="rounded-xl border border-border bg-background p-4">
          <div className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="space-y-3">
                <SkeletonBlock className="h-3 w-20" />
                <SkeletonBlock className="h-4 w-24 max-w-full" />
              </div>
            ))}
          </div>

          <div className="mt-5 border-t border-border pt-4">
            <div className="space-y-3">
              <SkeletonBlock className="h-3 w-20" />
              <SkeletonBlock className="h-4 w-4/5 max-w-full" />
              <SkeletonBlock className="h-4 w-3/5 max-w-full" />
            </div>
          </div>
        </div>
      </div>

      {/* Coach and Group */}
      <div className="grid gap-4">
        <SkeletonBlock className="h-5 w-36" />

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {[1, 2].map((item) => (
            <div
              key={item}
              className="rounded-xl border border-border bg-background p-4"
            >
              <div className="mb-4 flex items-center gap-2">
                <SkeletonBlock className="size-4 rounded" />
                <SkeletonBlock className="h-4 w-16" />
              </div>

              <div className="flex items-center justify-between gap-3 rounded-lg border border-border p-3">
                <SkeletonBlock className="h-4 w-2/5 max-w-40" />
                <SkeletonBlock className="size-8 shrink-0 rounded-lg" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Required Equipment */}
      <div className="grid gap-4">
        <SkeletonBlock className="h-5 w-40" />

        <div className="rounded-xl border border-border bg-background p-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="rounded-lg border border-border bg-light p-3"
              >
                <SkeletonBlock className="h-3 w-16" />
                <SkeletonBlock className="mt-3 h-6 w-10" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Activities */}
      <div className="grid gap-4">
        <SkeletonBlock className="h-5 w-24" />

        <div className="rounded-xl border border-border bg-background p-4">
          <div className="space-y-3">
            {[1, 2, 3].map((activity) => (
              <div
                key={activity}
                className="rounded-lg border border-border bg-light p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <SkeletonBlock className="size-8 shrink-0 rounded-lg" />
                    <SkeletonBlock className="h-4 w-32 max-w-full" />
                  </div>
                  <SkeletonBlock className="h-6 w-16 shrink-0 rounded-full" />
                </div>

                <div className="mt-4 space-y-3 border-t border-border pt-3">
                  <div className="flex items-center gap-2">
                    <SkeletonBlock className="size-1.5 rounded-full" />
                    <SkeletonBlock className="h-3 w-4/5 max-w-full" />
                  </div>
                  <div className="flex items-center gap-2">
                    <SkeletonBlock className="size-1.5 rounded-full" />
                    <SkeletonBlock className="h-3 w-3/5 max-w-full" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
