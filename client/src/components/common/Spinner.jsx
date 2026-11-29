const SIZE_CLASSES = {
  xs: 'w-3 h-3',
  sm: 'w-3.5 h-3.5',
  md: 'w-4 h-4',
  lg: 'w-5 h-5',
};

/**
 * Minimal hairline ring spinner that inherits current text color so it works
 * cleanly on light, dark, and theme-tinted buttons or inline states.
 */
const Spinner = ({ size = 'sm', className = '' }) => {
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.sm;

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={`${sizeClass} animate-spin shrink-0 ${className}`.trim()}
    >
      <circle
        cx="12"
        cy="12"
        r="9.5"
        stroke="currentColor"
        strokeOpacity="0.2"
        strokeWidth="2"
      />
      <path
        d="M21.5 12a9.5 9.5 0 0 0-9.5-9.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="square"
      />
    </svg>
  );
};

export default Spinner;
