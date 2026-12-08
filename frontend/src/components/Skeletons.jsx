export function ProductGridSkeleton({ count = 8 }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="animate-pulse">
          <div className="skeleton aspect-[3/4] w-full" />
          <div className="skeleton mt-4 h-2.5 w-20" />
          <div className="skeleton mt-3 h-3 w-4/5" />
          <div className="skeleton mt-3 h-3 w-24" />
        </div>
      ))}
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="container-luxe py-16">
      <div className="skeleton h-4 w-28" />
      <div className="skeleton mt-5 h-10 w-72 max-w-full" />
      <div className="mt-12 grid gap-8 lg:grid-cols-2">
        <div className="skeleton aspect-[3/4] w-full" />
        <div className="space-y-4">
          <div className="skeleton h-3 w-24" />
          <div className="skeleton h-8 w-3/4" />
          <div className="skeleton h-3 w-32" />
          <div className="skeleton h-20 w-full" />
          <div className="skeleton h-12 w-full" />
        </div>
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 6 }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="skeleton h-14 w-full" />
      ))}
    </div>
  );
}
