import { useEffect, useState } from 'react';
import { getRecentlyViewed } from '../../utils/format';
import ProductCard from './ProductCard';

const RecentlyViewed = ({ excludeProductId }) => {
  const [items, setItems] = useState([]);

  useEffect(() => {
    const list = getRecentlyViewed().filter((p) => p._id !== excludeProductId);
    setItems(list.slice(0, 4));
  }, [excludeProductId]);

  if (items.length === 0) return null;

  return (
    <section className="py-12 sm:py-16 border-t border-hairline">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-muted mb-1">
              Your Browsing History
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl text-charcoal">Recently Viewed</h2>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6">
          {items.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default RecentlyViewed;
