import { SkeletonBlock } from "@/src/components/shared/helpers";

export default function AttendanceListsSkeleton() {
  return (
    <div
      className="grid gap-6"
      aria-label="Loading attendance lists"
      aria-busy="true"
    >
      {[1, 2, 3].map((group) => (
        <section key={group} className="grid gap-3 px-4">
          <div className="flex justify-center py-1">
            <SkeletonBlock className="h-4 w-32" />
          </div>

          <div className="grid gap-3">
            {[1, 2].map((item) => (
              <div
                key={item}
                className="rounded-xl border border-border bg-background p-4"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="min-w-0 flex-1 space-y-3">
                    <SkeletonBlock className="h-4 w-2/5 max-w-48" />

                    <div className="flex flex-wrap items-center gap-2">
                      <SkeletonBlock className="h-3 w-24" />
                      <SkeletonBlock className="h-3 w-20" />
                      <SkeletonBlock className="h-3 w-16" />
                    </div>
                  </div>

                  <SkeletonBlock className="size-8 shrink-0 rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
