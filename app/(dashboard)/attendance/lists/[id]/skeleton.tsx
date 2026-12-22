import { SkeletonBlock } from "@/src/components/shared/helpers";

export default function AttendanceListViewSkeleton() {
  return (
    <section
      aria-label="Loading attendance list"
      aria-busy="true"
      className="grid gap-6 px-4"
    >
      {/* Header */}
      <div className="space-y-3">
        <SkeletonBlock className="h-7 w-2/5 max-w-64" />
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
                <SkeletonBlock className="h-3 w-16" />
                <SkeletonBlock className="h-6 w-24 max-w-full" />
              </div>

              <SkeletonBlock className="size-10 shrink-0 rounded-xl" />
            </div>
          </div>
        ))}
      </div>

      {/* Weekly Reports */}
      <div className="grid gap-5">
        <SkeletonBlock className="h-5 w-52" />

        {[1, 2, 3].map((week) => (
          <section key={week} className="grid gap-4">
            {/* Week Heading */}
            <div className="flex flex-col justify-between gap-2 border-b border-border pb-3 sm:flex-row sm:items-center">
              <SkeletonBlock className="h-4 w-20" />
              <SkeletonBlock className="h-3 w-36" />
            </div>

            {/* Attendance Records */}
            <div className="grid gap-3">
              {[1, 2].map((record) => (
                <div
                  key={record}
                  className="rounded-xl border border-border bg-background p-4"
                >
                  <div className="flex items-center gap-3">
                    <SkeletonBlock className="size-9 shrink-0 rounded-lg" />
                    <SkeletonBlock className="h-4 w-32" />
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    {[1, 2].map((summary) => (
                      <div
                        key={summary}
                        className="rounded-xl border border-border bg-background p-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1 space-y-3">
                            <SkeletonBlock className="h-3 w-14" />
                            <SkeletonBlock className="h-6 w-10" />
                          </div>

                          <SkeletonBlock className="size-9 shrink-0 rounded-xl" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </section>
  );
}
