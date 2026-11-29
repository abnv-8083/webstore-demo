import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Heart, Plus } from 'lucide-react';
import SmartImage from '../common/SmartImage';
import { addToCart } from '../../store/cartSlice';
import { toggleWishlist } from '../../store/wishlistSlice';
import { setCartDrawerOpen, showToast } from '../../store/uiSlice';
import { formatINR, getDiscountPercent } from '../../utils/format';

const ProductCard = ({ product }) => {
  const dispatch = useDispatch();
  const wishlistItems = useSelector((state) => state.wishlist.items);
  const isWishlisted = wishlistItems.some((item) => item._id === product._id);

  const [selectedColor, setSelectedColor] = useState(
    product.colors?.[0]?.name || ''
  );
  const [showMobileQuickSizes, setShowMobileQuickSizes] = useState(false);

  const discount = getDiscountPercent(product.price, product.originalPrice);
  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;
  const hasSecondImage = product.images?.length > 1;

  const handleQuickAdd = (e, size) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;
    const colorToUse = selectedColor || product.colors?.[0]?.name;
    if (!colorToUse) {
      dispatch(showToast({ message: 'Select a colour on the product page.', type: 'info' }));
      return;
    }
    dispatch(addToCart({ product, size, color: colorToUse, quantity: 1 }));
    dispatch(
      showToast({
        message: `Added ${product.name} (${size}, ${colorToUse}) to bag`,
        type: 'success',
      })
    );
    setShowMobileQuickSizes(false);
    dispatch(setCartDrawerOpen(true));
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(toggleWishlist(product));
  };

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[3/4] w-full bg-linen overflow-hidden mb-3">
        <Link to={`/product/${product.slug}`} className="block w-full h-full relative">
          <SmartImage
            src={product.images?.[0]}
            alt={product.name}
            className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
          />
          {hasSecondImage && (
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none">
              <SmartImage
                src={product.images[1]}
                alt={`${product.name} alternate view`}
                className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-700"
              />
            </div>
          )}
        </Link>

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
          {discount > 0 && (
            <span className="bg-paper/95 text-terracotta text-[10px] font-medium uppercase tracking-[0.14em] px-2 py-0.5 border border-hairline">
              -{discount}%
            </span>
          )}
          {product.isNewArrival && discount === 0 && (
            <span className="bg-paper/95 text-olive text-[10px] font-medium uppercase tracking-[0.14em] px-2 py-0.5 border border-hairline">
              New
            </span>
          )}
          {isOutOfStock && (
            <span className="bg-charcoal text-paper text-[10px] uppercase tracking-[0.14em] px-2 py-0.5">
              Sold Out
            </span>
          )}
          {isLowStock && (
            <span className="bg-paper/95 text-terracotta text-[10px] uppercase tracking-[0.12em] px-2 py-0.5 border border-terracotta/30">
              Only {product.stock} left
            </span>
          )}
        </div>

        {/* Wishlist Toggle */}
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className="absolute top-2.5 right-2.5 w-8 h-8 bg-paper/90 hover:bg-paper flex items-center justify-center border border-hairline/70 transition-colors"
        >
          <Heart
            className={`w-4 h-4 transition-colors ${
              isWishlisted ? 'fill-olive text-olive' : 'text-charcoal'
            }`}
            strokeWidth={1.6}
          />
        </button>

        {/* Desktop Quick Size Selection Hover Bar */}
        {!isOutOfStock && (
          <div className="hidden lg:block absolute inset-x-0 bottom-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300 bg-gradient-to-t from-charcoal/70 via-charcoal/40 to-transparent">
            <div className="bg-paper/95 backdrop-blur-sm border border-hairline p-2">
              <p className="text-[10px] uppercase tracking-[0.16em] text-muted text-center mb-1.5">
                Quick Add · {selectedColor || product.colors?.[0]?.name}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-1">
                {product.sizes?.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={(e) => handleQuickAdd(e, size)}
                    className="min-w-[30px] px-2 py-1 text-[11px] font-medium text-charcoal hover:bg-charcoal hover:text-paper border border-hairline transition-colors"
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Mobile Quick-Add Toggle */}
        {!isOutOfStock && (
          <div className="lg:hidden absolute bottom-2.5 right-2.5 left-2.5 flex flex-col items-end">
            {showMobileQuickSizes ? (
              <div className="w-full bg-paper/95 backdrop-blur-sm border border-hairline p-2 shadow-md">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] uppercase tracking-[0.14em] text-muted">
                    Select Size
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      setShowMobileQuickSizes(false);
                    }}
                    className="text-[10px] uppercase text-muted"
                  >
                    Close
                  </button>
                </div>
                <div className="flex flex-wrap gap-1">
                  {product.sizes?.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={(e) => handleQuickAdd(e, size)}
                      className="flex-1 min-w-[32px] py-1.5 text-[11px] font-medium text-charcoal border border-hairline bg-ivory active:bg-charcoal active:text-paper"
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  setShowMobileQuickSizes(true);
                }}
                aria-label={`Quick add ${product.name}`}
                className="w-8 h-8 bg-paper/90 border border-hairline flex items-center justify-center text-charcoal shadow-sm"
              >
                <Plus className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="flex-1 flex flex-col justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.15em] text-muted mb-1">
            {product.category}
          </p>
          <Link
            to={`/product/${product.slug}`}
            className="text-sm font-medium text-charcoal hover:text-olive transition-colors line-clamp-1"
          >
            {product.name}
          </Link>
        </div>

        <div className="mt-1.5 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2 tabular-nums">
            <span className="text-sm font-medium text-charcoal">{formatINR(product.price)}</span>
            {product.originalPrice > product.price && (
              <span className="text-xs text-muted line-through">
                {formatINR(product.originalPrice)}
              </span>
            )}
          </div>

          {/* Interactive colour swatches */}
          <div className="flex items-center gap-1.5">
            {product.colors?.slice(0, 4).map((col) => {
              const active = selectedColor === col.name;
              return (
                <button
                  key={col.name}
                  type="button"
                  title={col.name}
                  aria-label={`Select ${col.name} colour`}
                  onClick={() => setSelectedColor(col.name)}
                  className={`w-3.5 h-3.5 rounded-full border transition-transform ${
                    active ? 'border-charcoal scale-110 ring-1 ring-charcoal ring-offset-1' : 'border-hairline'
                  }`}
                  style={{ backgroundColor: col.hex }}
                />
              );
            })}
          </div>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
