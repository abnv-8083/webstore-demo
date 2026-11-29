import { Link } from 'react-router-dom';

const BrandLogo = ({ variant = 'dark', size = 'md', to = '/' }) => {
  const textColor = variant === 'light' ? 'text-paper' : 'text-charcoal';
  const accentColor = variant === 'light' ? 'text-hairline' : 'text-olive';

  const sizeClass =
    size === 'lg'
      ? 'text-2xl sm:text-4xl'
      : size === 'sm'
      ? 'text-xl'
      : 'text-xl sm:text-[26px]';

  const content = (
    <span className={`inline-flex items-baseline gap-1 sm:gap-1.5 select-none ${textColor}`}>
      <span
        className={`font-serif font-normal tracking-[0.08em] sm:tracking-[0.12em] uppercase ${sizeClass}`}
      >
        ATELIER
      </span>
      <span className={`font-serif font-normal tracking-[0.06em] ${sizeClass} ${accentColor}`}>
        09
      </span>
    </span>
  );

  if (!to) return content;
  return (
    <Link to={to} aria-label="ATELIER 09 Home" className="inline-flex items-center">
      {content}
    </Link>
  );
};

export default BrandLogo;
