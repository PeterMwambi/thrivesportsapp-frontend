export default function RecycleBinSkeleton() {
  return (
    <div
      className="grid gap-4 px-4 py-6"
      aria-label="Loading recycle bin"
      aria-busy="true"
    >
      <div className="flex justify-end">
        <div className="h-10 w-56 animate-pulse rounded-xl bg-muted" />
      </div>

      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className="grid gap-4 rounded-[20px] border border-border/60 bg-light p-4"
        >
          <div className="h-4 w-2/5 animate-pulse rounded bg-muted" />

          <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />

          <div className="flex justify-end gap-2">
            <div className="h-9 w-20 animate-pulse rounded-lg bg-muted" />
            <div className="h-9 w-36 animate-pulse rounded-lg bg-muted" />
          </div>
        </div>
      ))}
    </div>
  );
}
