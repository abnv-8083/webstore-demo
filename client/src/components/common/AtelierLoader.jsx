/**
 * Editorial indeterminate progress loader for session checks, page transitions,
 * and full-view async fetches.
 */
const AtelierLoader = ({
  label = 'Loading',
  showWordmark = true,
  minHeight = 'min-h-[55vh]',
  className = '',
}) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`${minHeight} flex flex-col items-center justify-center px-6 text-center ${className}`.trim()}
    >
      {showWordmark && (
        <span className="font-serif text-lg sm:text-xl tracking-brand text-charcoal mb-4 animate-pulse">
          ATELIER 09
        </span>
      )}
      <div className="w-36 h-[2px] bg-hairline overflow-hidden">
        <div className="h-full w-full bg-charcoal animate-loading-bar" />
      </div>
      {label && (
        <p className="mt-3.5 text-[11px] uppercase tracking-editorial text-muted">
          {label}
        </p>
      )}
    </div>
  );
};

export default AtelierLoader;
