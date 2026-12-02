interface TableSkeletonProps {
  rows?: number; // how many grey rows to draw
}

// A "skeleton" is a grey placeholder that has the shape of the real content, so the page doesn't jump.
function TableSkeleton({ rows = 8 }: TableSkeletonProps) {
  return (
    <div role="status" aria-label="Loading products">
      <span className="sr-only">Loading products...</span>
      {/* The index is a fine key HERE: the list is static and never reordered (DAY 4) */}
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="flex items-center gap-4 border-b border-slate-100 p-4 last:border-b-0">
          <div className="size-10 animate-pulse rounded-lg bg-slate-200 motion-reduce:animate-none" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-1/3 animate-pulse rounded bg-slate-200 motion-reduce:animate-none" />
            <div className="h-3 w-1/5 animate-pulse rounded bg-slate-100 motion-reduce:animate-none" />
          </div>
          <div className="h-3 w-16 animate-pulse rounded bg-slate-200 motion-reduce:animate-none" />
        </div>
      ))}
    </div>
  );
}

export default TableSkeleton;