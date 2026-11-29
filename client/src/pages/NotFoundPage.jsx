import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const NotFoundPage = () => {
  return (
    <div className="max-w-xl mx-auto px-4 py-24 text-center">
      <p className="text-[11px] uppercase tracking-[0.24em] text-olive mb-3">404 · Page Missing</p>
      <h1 className="font-serif text-5xl sm:text-6xl text-charcoal mb-4">
        This page is out of archive.
      </h1>
      <p className="text-sm text-muted mb-8 leading-relaxed">
        The garment or route you followed does not exist or may have moved.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 bg-charcoal text-paper px-7 py-3.5 text-xs uppercase tracking-[0.18em] hover:bg-olive transition-colors"
        >
          <span>Return Home</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
        <Link
          to="/shop"
          className="border border-charcoal text-charcoal px-7 py-3.5 text-xs uppercase tracking-[0.18em] hover:bg-paper transition-colors"
        >
          Browse Catalogue
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;
