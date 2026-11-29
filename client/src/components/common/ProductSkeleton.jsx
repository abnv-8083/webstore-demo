const ProductSkeleton = ({ count = 4 }) => {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading garments"
      className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx}>
          <div className="aspect-[3/4] w-full animate-shimmer mb-3" />
          <div className="h-3.5 animate-shimmer w-3/4 mb-2" />
          <div className="h-3 animate-shimmer w-1/3 mb-2" />
          <div className="flex gap-1.5">
            <span className="w-3.5 h-3.5 rounded-full animate-shimmer" />
            <span className="w-3.5 h-3.5 rounded-full animate-shimmer" />
          </div>
        </div>
      ))}
    </div>
  );
};

export default ProductSkeleton;
