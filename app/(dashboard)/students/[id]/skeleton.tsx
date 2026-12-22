import { SkeletonBlock } from "@/src/components/shared/helpers";

export default function StudentViewSkeleton() {
  return (
    <section
      aria-label="Loading student"
      aria-busy="true"
      className="grid gap-6 px-4"
    >
      {/* Page Header */}
      <div className="space-y-3">
        <SkeletonBlock className="h-7 w-56 max-w-full" />
      </div>

      {/* Personal Information */}
      <div className="grid gap-4">
        <SkeletonBlock className="h-5 w-40" />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4, 5, 6, 7].map((item) => (
            <div
              key={item}
              className="rounded-xl border border-border bg-background p-4"
            >
              <div className="space-y-3">
                <SkeletonBlock className="h-3 w-20" />
                <SkeletonBlock
                  className={`h-5 ${item % 2 === 0 ? "w-3/5" : "w-4/5"}`}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Group */}
      <div className="grid gap-4">
        <SkeletonBlock className="h-5 w-16" />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background p-4">
            <SkeletonBlock className="h-4 w-2/5 max-w-40" />
            <SkeletonBlock className="size-9 shrink-0 rounded-lg" />
          </div>
        </div>
      </div>

      {/* Attendance History */}
      <div className="grid gap-4">
        <SkeletonBlock className="h-5 w-36" />

        {/* Attendance Summary */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="rounded-xl border border-border bg-background p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1 space-y-3">
                  <SkeletonBlock className="h-3 w-24" />
                  <SkeletonBlock className="h-6 w-12" />
                </div>
                <SkeletonBlock className="size-10 shrink-0 rounded-xl" />
              </div>
            </div>
          ))}
        </div>

        {/* Attendance Records */}
        <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-light">
          {[1, 2, 3, 4, 5].map((record) => (
            <div
              key={record}
              className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-start gap-3">
                <SkeletonBlock className="size-10 shrink-0 rounded-xl" />

                <div className="min-w-0 flex-1 space-y-2">
                  <SkeletonBlock className="h-4 w-40 max-w-full" />
                  <SkeletonBlock className="h-3 w-28" />
                </div>
              </div>

              <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                <SkeletonBlock className="h-7 w-16 rounded-full" />
                <SkeletonBlock className="h-3 w-20" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
