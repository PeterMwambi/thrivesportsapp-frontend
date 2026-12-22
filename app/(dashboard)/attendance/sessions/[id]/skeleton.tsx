import { SkeletonBlock } from "@/src/components/shared/helpers";

export default function AttendanceSessionSkeleton() {
  return (
    <section
      aria-label="Loading attendance session"
      aria-busy="true"
      className="grid gap-6 px-4"
    >
      {/* Page Header */}
      <div className="space-y-3">
        <SkeletonBlock className="h-7 w-56 max-w-full" />
        <SkeletonBlock className="h-4 w-48 max-w-full" />
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="rounded-xl border border-border bg-background p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1 space-y-3">
                <SkeletonBlock className="h-3 w-20" />
                <SkeletonBlock className="h-6 w-28 max-w-full" />
              </div>

              <SkeletonBlock className="size-10 shrink-0 rounded-xl" />
            </div>
          </div>
        ))}
      </div>

      {/* Session Information */}
      <div className="grid gap-4">
        <SkeletonBlock className="h-5 w-44" />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="rounded-xl border border-border bg-background p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1 space-y-3">
                  <SkeletonBlock className="h-3 w-20" />
                  <SkeletonBlock className="h-5 w-36 max-w-full" />
                </div>

                <SkeletonBlock className="size-10 shrink-0 rounded-xl" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Present and Absent Students */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {[1, 2].map((section) => (
          <div key={section} className="grid content-start gap-3">
            <div className="flex items-center gap-2">
              <SkeletonBlock className="h-5 w-32" />
              <SkeletonBlock className="h-5 w-7 rounded-full" />
            </div>

            <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-light">
              {[1, 2, 3, 4].map((student) => (
                <div
                  key={student}
                  className="flex items-center gap-3 px-4 py-3"
                >
                  <SkeletonBlock className="size-8 shrink-0 rounded-full" />
                  <SkeletonBlock
                    className={`h-4 ${student % 2 === 0 ? "w-2/5" : "w-3/5"}`}
                  />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Session Plan */}
      <div className="grid gap-3">
        <SkeletonBlock className="h-5 w-28" />

        <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-light p-4">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <SkeletonBlock className="size-10 shrink-0 rounded-lg" />

            <div className="min-w-0 flex-1 space-y-2">
              <SkeletonBlock className="h-4 w-40 max-w-full" />
              <SkeletonBlock className="h-3 w-28" />
            </div>
          </div>

          <SkeletonBlock className="h-4 w-10 shrink-0" />
        </div>
      </div>
    </section>
  );
}
