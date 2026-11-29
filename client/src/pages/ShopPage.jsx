import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X, Search } from 'lucide-react';
import { productService } from '../services/productService';
import ProductCard from '../components/product/ProductCard';
import ProductSkeleton from '../components/common/ProductSkeleton';
import Spinner from '../components/common/Spinner';
import { CATEGORIES } from '../utils/constants';
import { formatINR } from '../utils/format';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'popularity', label: 'Popularity' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
];

const PRICE_RANGES = [
  { label: 'All Prices', min: '', max: '' },
  { label: 'Under ₹1,500', min: '', max: '1500' },
  { label: '₹1,500 – ₹2,500', min: '1500', max: '2500' },
  { label: '₹2,500 – ₹3,500', min: '2500', max: '3500' },
];

const ShopPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [meta, setMeta] = useState({
    total: 0,
    page: 1,
    pages: 1,
    availableColors: [],
    availableSizes: ['XS', 'S', 'M', 'L', 'XL', '28', '30', '32', '34', '36'],
  });
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');

  const activeCategory = searchParams.get('category') || 'All';
  const activeGender = searchParams.get('gender') || 'All';
  const activeCollection = searchParams.get('collection') || '';
  const activeSize = searchParams.get('size') || 'All';
  const activeColor = searchParams.get('color') || 'All';
  const activeMinPrice = searchParams.get('minPrice') || '';
  const activeMaxPrice = searchParams.get('maxPrice') || '';
  const activeSort = searchParams.get('sort') || 'newest';
  const activeNewArrivals = searchParams.get('newArrivals') || '';
  const activeSearch = searchParams.get('search') || '';
  const activePage = parseInt(searchParams.get('page') || '1', 10);

  useEffect(() => {
    setSearchInput(activeSearch);
  }, [activeSearch]);

  useEffect(() => {
    let mounted = true;
    const fetchCatalog = async () => {
      try {
        setLoading(true);
        setError('');
        const data = await productService.getProducts({
          search: activeSearch,
          category: activeCategory,
          gender: activeGender,
          collectionTag: activeCollection,
          size: activeSize,
          color: activeColor,
          minPrice: activeMinPrice,
          maxPrice: activeMaxPrice,
          isNewArrival: activeNewArrivals === 'true' ? 'true' : undefined,
          sort: activeSort,
          page: activePage,
          limit: 12,
        });
        if (!mounted) return;
        setProducts(data.products || []);
        setMeta({
          total: data.total || 0,
          page: data.page || 1,
          pages: data.pages || 1,
          availableColors: data.availableColors || [],
          availableSizes: data.availableSizes || [],
        });
      } catch (err) {
        if (mounted) setError(err.message);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchCatalog();
    return () => {
      mounted = false;
    };
  }, [
    activeSearch,
    activeCategory,
    activeGender,
    activeCollection,
    activeSize,
    activeColor,
    activeMinPrice,
    activeMaxPrice,
    activeNewArrivals,
    activeSort,
    activePage,
  ]);

  const updateParam = (updates, resetPage = true) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, val]) => {
      if (!val || val === 'All') next.delete(key);
      else next.set(key, String(val));
    });
    if (resetPage) next.set('page', '1');
    setSearchParams(next);
  };

  const clearAllFilters = () => {
    setSearchInput('');
    setSearchParams({});
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParam({ search: searchInput.trim() });
  };

  const pageHeading = activeNewArrivals === 'true'
    ? 'New Arrivals'
    : activeGender !== 'All'
    ? `${activeGender}'s Collection`
    : activeCollection || 'The Complete Archive';

  const hasActiveFilters = Boolean(
    activeSearch ||
      activeCategory !== 'All' ||
      activeGender !== 'All' ||
      activeCollection ||
      activeSize !== 'All' ||
      activeColor !== 'All' ||
      activeMinPrice ||
      activeMaxPrice ||
      activeNewArrivals
  );

  const FilterPanel = (
    <div className="space-y-7 text-sm">
      {/* Gender */}
      <div>
        <h3 className="text-[11px] uppercase tracking-[0.18em] text-muted mb-3">Department</h3>
        <div className="flex flex-wrap gap-2">
          {['All', 'Men', 'Women'].map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => updateParam({ gender: g })}
              className={`px-3 py-1.5 text-xs border transition-colors ${
                activeGender === g
                  ? 'bg-charcoal text-paper border-charcoal'
                  : 'bg-paper text-charcoal border-hairline hover:border-charcoal'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      {/* Category */}
      <div>
        <h3 className="text-[11px] uppercase tracking-[0.18em] text-muted mb-3">Category</h3>
        <ul className="space-y-1.5">
          {['All', ...CATEGORIES].map((cat) => (
            <li key={cat}>
              <button
                type="button"
                onClick={() => updateParam({ category: cat })}
                className={`w-full text-left py-1 text-xs transition-colors flex items-center justify-between ${
                  activeCategory === cat
                    ? 'text-charcoal font-semibold'
                    : 'text-muted hover:text-charcoal'
                }`}
              >
                <span>{cat}</span>
                {activeCategory === cat && <span className="w-1.5 h-1.5 rounded-full bg-olive" />}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Price Range */}
      <div>
        <h3 className="text-[11px] uppercase tracking-[0.18em] text-muted mb-3">Price Range</h3>
        <div className="space-y-1.5">
          {PRICE_RANGES.map((range) => {
            const isSelected = activeMinPrice === range.min && activeMaxPrice === range.max;
            return (
              <button
                key={range.label}
                type="button"
                onClick={() => updateParam({ minPrice: range.min, maxPrice: range.max })}
                className={`w-full text-left py-1 text-xs transition-colors ${
                  isSelected ? 'text-charcoal font-semibold' : 'text-muted hover:text-charcoal'
                }`}
              >
                {range.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Size */}
      <div>
        <h3 className="text-[11px] uppercase tracking-[0.18em] text-muted mb-3">Size</h3>
        <div className="flex flex-wrap gap-1.5">
          {['All', 'XS', 'S', 'M', 'L', 'XL', '26', '28', '30', '32', '34', '36'].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => updateParam({ size: s })}
              className={`min-w-[36px] px-2.5 py-1.5 text-xs border transition-colors ${
                activeSize === s
                  ? 'bg-charcoal text-paper border-charcoal'
                  : 'bg-paper text-charcoal border-hairline hover:border-charcoal'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Colour */}
      <div>
        <h3 className="text-[11px] uppercase tracking-[0.18em] text-muted mb-3">Colour</h3>
        <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto pr-1">
          <button
            type="button"
            onClick={() => updateParam({ color: 'All' })}
            className={`px-2.5 py-1 text-xs border ${
              activeColor === 'All'
                ? 'bg-charcoal text-paper border-charcoal'
                : 'bg-paper text-charcoal border-hairline'
            }`}
          >
            All
          </button>
          {meta.availableColors.map((col) => (
            <button
              key={col}
              type="button"
              onClick={() => updateParam({ color: col })}
              className={`px-2.5 py-1 text-xs border transition-colors ${
                activeColor.toLowerCase() === col.toLowerCase()
                  ? 'bg-charcoal text-paper border-charcoal'
                  : 'bg-paper text-charcoal border-hairline hover:border-charcoal'
              }`}
            >
              {col}
            </button>
          ))}
        </div>
      </div>

      {hasActiveFilters && (
        <button
          type="button"
          onClick={clearAllFilters}
          className="w-full border border-charcoal text-charcoal py-2.5 text-xs uppercase tracking-[0.16em] hover:bg-linen transition-colors"
        >
          Reset All Filters
        </button>
      )}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      {/* Header */}
      <div className="border-b border-hairline pb-8 mb-8">
        <p className="text-[11px] uppercase tracking-[0.2em] text-olive mb-2">
          ATELIER 09 · Catalogue
        </p>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="font-serif text-3xl sm:text-5xl text-charcoal">{pageHeading}</h1>
            <p className="text-sm text-muted mt-2">
              {loading ? (
                <span className="inline-flex items-center gap-2">
                  <Spinner size="xs" />
                  <span>Loading collection...</span>
                </span>
              ) : (
                `${meta.total} curated garment${meta.total === 1 ? '' : 's'}`
              )}
              {activeSearch ? ` matching "${activeSearch}"` : ''}
            </p>
          </div>

          {/* Search + Sort Bar */}
          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <form onSubmit={handleSearchSubmit} className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search catalogue..."
                aria-label="Search products in catalogue"
                className="w-full bg-paper border border-hairline pl-9 pr-8 py-2.5 text-xs text-charcoal focus:outline-none focus:border-charcoal"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput('');
                    updateParam({ search: '' });
                  }}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-charcoal"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </form>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="lg:hidden inline-flex items-center gap-2 bg-paper border border-hairline px-4 py-2.5 text-xs uppercase tracking-[0.14em]"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Filters</span>
              </button>

              <select
                value={activeSort}
                onChange={(e) => updateParam({ sort: e.target.value })}
                aria-label="Sort products"
                className="bg-paper border border-hairline px-3.5 py-2.5 text-xs text-charcoal focus:outline-none focus:border-charcoal"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    Sort: {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Active filter chips */}
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-2 mt-5">
            {activeGender !== 'All' && (
              <FilterChip label={activeGender} onRemove={() => updateParam({ gender: 'All' })} />
            )}
            {activeCategory !== 'All' && (
              <FilterChip label={activeCategory} onRemove={() => updateParam({ category: 'All' })} />
            )}
            {activeCollection && (
              <FilterChip label={activeCollection} onRemove={() => updateParam({ collection: '' })} />
            )}
            {activeNewArrivals === 'true' && (
              <FilterChip label="New Arrivals" onRemove={() => updateParam({ newArrivals: '' })} />
            )}
            {activeSize !== 'All' && (
              <FilterChip label={`Size: ${activeSize}`} onRemove={() => updateParam({ size: 'All' })} />
            )}
            {activeColor !== 'All' && (
              <FilterChip label={`Colour: ${activeColor}`} onRemove={() => updateParam({ color: 'All' })} />
            )}
            {(activeMinPrice || activeMaxPrice) && (
              <FilterChip
                label={`${activeMinPrice ? formatINR(activeMinPrice) : '₹0'} – ${
                  activeMaxPrice ? formatINR(activeMaxPrice) : 'Any'
                }`}
                onRemove={() => updateParam({ minPrice: '', maxPrice: '' })}
              />
            )}
            <button
              type="button"
              onClick={clearAllFilters}
              className="text-xs text-muted underline hover:text-charcoal ml-2"
            >
              Clear all
            </button>
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 pr-4 border-r border-hairline/70">
          {FilterPanel}
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {error ? (
            <div className="border border-terracotta/40 bg-paper p-8 text-center">
              <p className="text-sm text-terracotta mb-3">{error}</p>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="text-xs uppercase tracking-widest border border-charcoal px-4 py-2"
              >
                Retry
              </button>
            </div>
          ) : loading ? (
            <ProductSkeleton count={8} />
          ) : products.length === 0 ? (
            <div className="border border-hairline bg-paper p-12 text-center">
              <p className="font-serif text-2xl text-charcoal mb-2">
                No garments match those filters
              </p>
              <p className="text-sm text-muted mb-6">
                Try clearing a size, colour, or price constraint to view more of the collection.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="bg-charcoal text-paper px-6 py-3 text-xs uppercase tracking-[0.18em] hover:bg-olive transition-colors"
              >
                Reset Catalogue Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-9 sm:gap-x-6 sm:gap-y-11">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>

              {/* Pagination */}
              {meta.pages > 1 && (
                <div className="mt-14 pt-8 border-t border-hairline flex items-center justify-between">
                  <button
                    type="button"
                    disabled={meta.page <= 1}
                    onClick={() => updateParam({ page: meta.page - 1 }, false)}
                    className="px-4 py-2 border border-hairline bg-paper text-xs uppercase tracking-[0.14em] disabled:opacity-40 hover:border-charcoal"
                  >
                    Previous
                  </button>
                  <div className="flex items-center gap-1.5">
                    {Array.from({ length: meta.pages }).map((_, i) => {
                      const pNum = i + 1;
                      return (
                        <button
                          key={pNum}
                          type="button"
                          onClick={() => updateParam({ page: pNum }, false)}
                          className={`w-8 h-8 text-xs tabular-nums border ${
                            pNum === meta.page
                              ? 'bg-charcoal text-paper border-charcoal'
                              : 'bg-paper text-charcoal border-hairline hover:border-charcoal'
                          }`}
                        >
                          {pNum}
                        </button>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    disabled={meta.page >= meta.pages}
                    onClick={() => updateParam({ page: meta.page + 1 }, false)}
                    className="px-4 py-2 border border-hairline bg-paper text-xs uppercase tracking-[0.14em] disabled:opacity-40 hover:border-charcoal"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
          <div
            className="fixed inset-0 bg-charcoal/50"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <aside className="relative w-full max-w-xs bg-ivory h-full z-10 flex flex-col border-l border-hairline">
            <div className="px-6 h-16 border-b border-hairline flex items-center justify-between">
              <span className="font-serif text-xl text-charcoal">Filter Catalogue</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="p-1.5 text-charcoal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6">{FilterPanel}</div>
            <div className="p-4 border-t border-hairline bg-paper">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-full bg-charcoal text-paper py-3 text-xs uppercase tracking-[0.18em]"
              >
                Show {meta.total} Results
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};

const FilterChip = ({ label, onRemove }) => (
  <span className="inline-flex items-center gap-1.5 bg-paper border border-hairline px-2.5 py-1 text-xs text-charcoal">
    <span>{label}</span>
    <button type="button" onClick={onRemove} aria-label={`Remove ${label} filter`}>
      <X className="w-3 h-3 text-muted hover:text-charcoal" />
    </button>
  </span>
);

export default ShopPage;
