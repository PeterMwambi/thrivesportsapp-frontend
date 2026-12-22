import { SkeletonBlock } from "@/src/components/shared/helpers";

export default function StudentsSkeleton() {
  return (
    <div className="grid gap-6" aria-label="Loading students" aria-busy="true">
      {[1, 2, 3].map((school) => (
        <section key={school} className="grid gap-4 px-4">
          {/* School heading */}
          <div className="flex justify-center py-1">
            <SkeletonBlock className="h-4 w-36" />
          </div>

          {/* Groups */}
          <div className="grid gap-4">
            {[1, 2].map((group) => (
              <div key={group} className="grid gap-3">
                {/* Group heading and student count */}
                <div className="flex items-center justify-between gap-3">
                  <SkeletonBlock className="h-4 w-28" />
                  <SkeletonBlock className="h-3 w-16" />
                </div>

                {/* Students */}
                <div className="grid grid-cols-1 gap-3">
                  {[1, 2].map((student) => (
                    <div
                      key={student}
                      className="rounded-xl border border-border bg-background p-4"
                    >
                      <div className="flex items-center justify-between gap-4">
                        <div className="min-w-0 flex-1 space-y-3">
                          <SkeletonBlock className="h-4 w-2/5 max-w-48" />

                          <div className="flex flex-wrap items-center gap-2">
                            <SkeletonBlock className="h-3 w-14" />
                            <SkeletonBlock className="h-3 w-16" />
                          </div>
                        </div>

                        <SkeletonBlock className="size-8 shrink-0 rounded-lg" />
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
  );
}
