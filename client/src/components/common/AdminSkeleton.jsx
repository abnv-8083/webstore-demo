/**
 * Architectural shimmer skeletons tailored to the Admin dashboard layouts.
 */
const AdminSkeleton = ({ variant = 'table', rows = 6 }) => {
  if (variant === 'overview') {
    return (
      <div role="status" aria-live="polite" aria-label="Loading studio metrics" className="space-y-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="bg-paper border border-hairline p-5">
              <div className="h-2.5 w-24 animate-shimmer mb-3" />
              <div className="h-7 w-28 animate-shimmer mb-2.5" />
              <div className="h-2.5 w-32 animate-shimmer" />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 bg-paper border border-hairline p-6 space-y-4">
            <div className="h-4 w-36 animate-shimmer mb-4" />
            {Array.from({ length: 5 }).map((_, idx) => (
              <div key={idx} className="flex items-center justify-between py-1">
                <div className="h-3 w-24 animate-shimmer" />
                <div className="h-3 w-8 animate-shimmer" />
              </div>
            ))}
          </div>

          <div className="lg:col-span-8 bg-paper border border-hairline p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="h-4 w-32 animate-shimmer" />
              <div className="h-3 w-16 animate-shimmer" />
            </div>
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-4 gap-4 py-2 border-b border-hairline last:border-b-0"
                >
                  <div className="h-3 w-20 animate-shimmer" />
                  <div className="h-3 w-28 animate-shimmer" />
                  <div className="h-3 w-16 animate-shimmer" />
                  <div className="h-4 w-20 animate-shimmer ml-auto" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'settings') {
    return (
      <div role="status" aria-live="polite" aria-label="Loading theme settings" className="space-y-8">
        <div className="bg-paper border border-hairline p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="h-3 w-28 animate-shimmer" />
            <div className="h-5 w-48 animate-shimmer" />
          </div>
          <div className="h-10 w-44 animate-shimmer" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="bg-paper border border-hairline p-5 space-y-4">
              <div className="flex gap-1.5">
                {Array.from({ length: 5 }).map((__, sIdx) => (
                  <span key={sIdx} className="h-6 flex-1 animate-shimmer" />
                ))}
              </div>
              <div className="h-4 w-2/3 animate-shimmer" />
              <div className="h-3 w-full animate-shimmer" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading records"
      className="bg-paper border border-hairline overflow-hidden"
    >
      <div className="border-b border-hairline bg-linen/40 px-4 py-3 grid grid-cols-5 gap-4">
        {Array.from({ length: 5 }).map((_, idx) => (
          <div key={idx} className="h-2.5 w-16 animate-shimmer" />
        ))}
      </div>
      <div className="divide-y divide-hairline">
        {Array.from({ length: rows }).map((_, idx) => (
          <div key={idx} className="px-4 py-4 grid grid-cols-5 gap-4 items-center">
            <div className="flex items-center gap-3 col-span-2">
              <div className="w-10 h-12 shrink-0 animate-shimmer" />
              <div className="space-y-2 flex-1">
                <div className="h-3.5 w-3/4 animate-shimmer" />
                <div className="h-2.5 w-1/2 animate-shimmer" />
              </div>
            </div>
            <div className="h-3 w-20 animate-shimmer" />
            <div className="h-3 w-16 animate-shimmer" />
            <div className="h-5 w-20 animate-shimmer ml-auto" />
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminSkeleton;
