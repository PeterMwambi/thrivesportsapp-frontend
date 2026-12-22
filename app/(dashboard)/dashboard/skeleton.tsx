import { SkeletonBlock } from "@/src/components/shared/helpers";

interface DashboardSkeletonProps {
  role?: "administrator" | "coach";
}

function DashboardHeaderSkeleton() {
  return (
    <div className="flex items-center justify-between gap-3">
      <SkeletonBlock className="h-7 w-32" />
      <SkeletonBlock className="h-4 w-28" />
    </div>
  );
}

function DashboardSummarySkeleton({ count }: { count: number }) {
  return (
    <section
      aria-label="Loading dashboard statistics"
      className={`grid grid-cols-2 gap-3 ${
        count === 3 ? "xl:grid-cols-3" : "xl:grid-cols-4"
      }`}
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background p-4"
        >
          <div className="min-w-0 flex-1 space-y-3">
            <SkeletonBlock className="h-3 w-20" />
            <SkeletonBlock className="h-6 w-12" />
          </div>

          <SkeletonBlock className="size-10 shrink-0 rounded-xl" />
        </div>
      ))}
    </section>
  );
}

function AttendanceOverviewSkeleton() {
  return (
    <section
      aria-label="Loading attendance overview"
      aria-busy="true"
      className="grid gap-4 rounded-xl border border-border bg-light p-4"
    >
      <div className="flex items-center gap-2">
        <SkeletonBlock className="size-4 rounded" />
        <SkeletonBlock className="h-5 w-40" />
      </div>

      <div className="space-y-3">
        <div className="flex items-end justify-between gap-4">
          <div className="space-y-2">
            <SkeletonBlock className="h-9 w-24" />
            <SkeletonBlock className="h-3 w-28" />
          </div>

          <SkeletonBlock className="h-3 w-24" />
        </div>

        <SkeletonBlock className="h-2 w-full rounded-full" />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {[1, 2].map((item) => (
            <div
              key={item}
              className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background p-4"
            >
              <div className="space-y-3">
                <SkeletonBlock className="h-3 w-16" />
                <SkeletonBlock className="h-6 w-12" />
              </div>

              <SkeletonBlock className="size-10 shrink-0 rounded-xl" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function RecentActivitySectionSkeleton({
  titleWidth = "w-36",
  count = 3
}: {
  titleWidth?: string;
  count?: number;
}) {
  return (
    <section
      aria-label="Loading recent activity"
      aria-busy="true"
      className="grid h-full content-start gap-4"
    >
      <div className="flex items-center gap-2">
        <SkeletonBlock className="size-4 rounded" />
        <SkeletonBlock className={`h-5 ${titleWidth}`} />
      </div>

      <div className="space-y-3">
        {Array.from({ length: count }).map((_, index) => (
          <div
            key={index}
            className="min-h-25 rounded-2xl border border-border/60 bg-light px-3 py-4"
          >
            <div className="flex items-center justify-between gap-3">
              <SkeletonBlock className="h-4 w-2/5 max-w-36" />

              <div className="flex items-center gap-2">
                <SkeletonBlock className="size-3 rounded" />
                <SkeletonBlock className="h-3 w-20" />
              </div>
            </div>

            <div className="mt-4 space-y-2">
              <SkeletonBlock className="h-3 w-2/5 max-w-40" />
              <SkeletonBlock className="h-3 w-1/3 max-w-32" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function DashboardSkeleton({
  role = "administrator"
}: DashboardSkeletonProps) {
  const isCoach = role === "coach";

  return (
    <section
      aria-label="Loading dashboard"
      aria-busy="true"
      className="grid gap-6 px-4 pb-5"
    >
      <DashboardHeaderSkeleton />

      <DashboardSummarySkeleton count={isCoach ? 3 : 4} />

      <AttendanceOverviewSkeleton />

      <div
        className={`grid grid-cols-1 items-stretch gap-6 ${
          isCoach ? "" : "xl:grid-cols-2"
        }`}
      >
        <RecentActivitySectionSkeleton titleWidth="w-40" count={3} />

        {!isCoach && (
          <RecentActivitySectionSkeleton titleWidth="w-44" count={3} />
        )}
      </div>
    </section>
  );
}
