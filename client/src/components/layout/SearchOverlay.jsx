import { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Search, X, ArrowRight } from 'lucide-react';
import { setSearchOpen } from '../../store/uiSlice';
import { productService } from '../../services/productService';
import SmartImage from '../common/SmartImage';
import Spinner from '../common/Spinner';
import { formatINR } from '../../utils/format';

const QUICK_TERMS = ['Linen Shirt', 'Trousers', 'Hoodie', 'Coat', 'Denim', 'Dress'];

const SearchOverlay = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const isOpen = useSelector((state) => state.ui.isSearchOpen);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 60);
    } else {
      setQuery('');
      setResults([]);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        const data = await productService.getProducts({ search: trimmed, limit: 4 });
        setResults(data.products || []);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 260);
    return () => clearTimeout(timer);
  }, [query, isOpen]);

  if (!isOpen) return null;

  const close = () => dispatch(setSearchOpen(false));

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    close();
    navigate(trimmed ? `/shop?search=${encodeURIComponent(trimmed)}` : '/shop');
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col">
      <div
        className="fixed inset-0 bg-charcoal/45 backdrop-blur-[2px]"
        onClick={close}
        aria-hidden="true"
      />
      <div className="relative bg-paper border-b border-hairline z-10 shadow-xl">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
          <form onSubmit={handleSubmit} className="flex items-center gap-3 border-b border-charcoal pb-3">
            <Search className="w-5 h-5 text-muted shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search garments, fabrics, categories, or SKU..."
              className="w-full bg-transparent text-base sm:text-lg text-charcoal placeholder:text-muted/70 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="text-xs uppercase tracking-wider text-muted hover:text-charcoal"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={close}
              aria-label="Close search"
              className="p-1.5 text-charcoal hover:text-olive"
            >
              <X className="w-5 h-5" />
            </button>
          </form>

          {!query.trim() && (
            <div className="mt-5">
              <p className="text-[11px] uppercase tracking-[0.18em] text-muted mb-2.5">
                Popular Searches
              </p>
              <div className="flex flex-wrap gap-2">
                {QUICK_TERMS.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => {
                      close();
                      navigate(`/shop?search=${encodeURIComponent(term)}`);
                    }}
                    className="text-xs px-3 py-1.5 border border-hairline bg-ivory hover:border-charcoal text-charcoal transition-colors"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}

          {query.trim() && (
            <div className="mt-6">
              {loading ? (
                <div role="status" aria-live="polite" className="space-y-4">
                  <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-muted">
                    <Spinner size="xs" />
                    <span>Searching archive...</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {Array.from({ length: 4 }).map((_, idx) => (
                      <div key={idx}>
                        <div className="aspect-[3/4] w-full animate-shimmer mb-2" />
                        <div className="h-3 w-3/4 animate-shimmer mb-1.5" />
                        <div className="h-3 w-1/3 animate-shimmer" />
                      </div>
                    ))}
                  </div>
                </div>
              ) : results.length > 0 ? (
                <div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {results.map((item) => (
                      <Link
                        key={item._id}
                        to={`/product/${item.slug}`}
                        onClick={close}
                        className="group"
                      >
                        <div className="aspect-[3/4] bg-linen overflow-hidden mb-2">
                          <SmartImage
                            src={item.images?.[0]}
                            alt={item.name}
                            className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                          />
                        </div>
                        <p className="text-xs font-medium text-charcoal truncate">{item.name}</p>
                        <p className="text-xs text-muted tabular-nums">{formatINR(item.price)}</p>
                      </Link>
                    ))}
                  </div>
                  <div className="mt-5 pt-4 border-t border-hairline flex justify-end">
                    <button
                      type="button"
                      onClick={handleSubmit}
                      className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-charcoal hover:text-olive font-medium"
                    >
                      <span>View all results for "{query.trim()}"</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted">
                  No garments found matching "{query.trim()}". Try searching by category like Shirts, Trousers, or Dresses.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchOverlay;
