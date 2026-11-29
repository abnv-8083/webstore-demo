import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Heart,
  Minus,
  Plus,
  Ruler,
  ShieldCheck,
  Truck,
  RotateCcw,
  ChevronRight,
  AlertCircle,
} from 'lucide-react';
import { productService } from '../services/productService';
import { addToCart } from '../store/cartSlice';
import { toggleWishlist } from '../store/wishlistSlice';
import { setCartDrawerOpen, showToast } from '../store/uiSlice';
import SmartImage from '../components/common/SmartImage';
import ProductCard from '../components/product/ProductCard';
import SizeGuideModal from '../components/product/SizeGuideModal';
import RecentlyViewed from '../components/product/RecentlyViewed';
import {
  formatINR,
  getDiscountPercent,
  pushRecentlyViewed,
} from '../utils/format';

const ProductDetailsPage = () => {
  const { idOrSlug } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const wishlistItems = useSelector((state) => state.wishlist.items);

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeImage, setActiveImage] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [validationMsg, setValidationMsg] = useState('');
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);

  useEffect(() => {
    let active = true;
    const loadProduct = async () => {
      try {
        setLoading(true);
        setError('');
        setValidationMsg('');
        setSelectedSize('');
        setSelectedColor('');
        setQuantity(1);
        const data = await productService.getProduct(idOrSlug);
        if (!active) return;
        setProduct(data.product);
        setRelatedProducts(data.relatedProducts || []);
        setActiveImage(data.product.images?.[0] || '');
        if (data.product.colors?.length === 1) {
          setSelectedColor(data.product.colors[0].name);
        }
        pushRecentlyViewed(data.product);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadProduct();
    return () => {
      active = false;
    };
  }, [idOrSlug]);

  if (loading) {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-label="Loading garment details"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10"
      >
        <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4">
          <div className="flex sm:flex-col gap-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="w-16 sm:w-20 aspect-[3/4] animate-shimmer shrink-0" />
            ))}
          </div>
          <div className="flex-1 aspect-[3/4] animate-shimmer" />
        </div>
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-3">
            <div className="h-3 w-28 animate-shimmer" />
            <div className="h-9 w-4/5 animate-shimmer" />
            <div className="h-6 w-36 animate-shimmer" />
          </div>
          <div className="space-y-2 pt-2">
            <div className="h-3.5 w-full animate-shimmer" />
            <div className="h-3.5 w-5/6 animate-shimmer" />
            <div className="h-3.5 w-2/3 animate-shimmer" />
          </div>
          <div className="space-y-2.5 pt-2">
            <div className="h-3 w-20 animate-shimmer" />
            <div className="flex gap-2.5">
              <span className="w-7 h-7 rounded-full animate-shimmer" />
              <span className="w-7 h-7 rounded-full animate-shimmer" />
              <span className="w-7 h-7 rounded-full animate-shimmer" />
            </div>
          </div>
          <div className="space-y-2.5 pt-1">
            <div className="h-3 w-16 animate-shimmer" />
            <div className="grid grid-cols-5 gap-2">
              {Array.from({ length: 5 }).map((_, idx) => (
                <div key={idx} className="h-10 animate-shimmer" />
              ))}
            </div>
          </div>
          <div className="h-12 w-full animate-shimmer mt-4" />
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h1 className="font-serif text-3xl text-charcoal mb-3">Garment Not Found</h1>
        <p className="text-sm text-muted mb-6">{error || 'This product could not be located.'}</p>
        <Link
          to="/shop"
          className="inline-block bg-charcoal text-paper px-6 py-3 text-xs uppercase tracking-[0.18em]"
        >
          Return to Shop
        </Link>
      </div>
    );
  }

  const isWishlisted = wishlistItems.some((item) => item._id === product._id);
  const discount = getDiscountPercent(product.price, product.originalPrice);
  const outOfStock = product.stock <= 0;

  const validateSelections = () => {
    if (outOfStock) {
      setValidationMsg('This garment is currently sold out.');
      return false;
    }
    if (product.colors?.length > 0 && !selectedColor) {
      setValidationMsg('Please select a colour before adding to your bag.');
      return false;
    }
    if (product.sizes?.length > 0 && !selectedSize) {
      setValidationMsg('Please select a size before adding to your bag.');
      return false;
    }
    setValidationMsg('');
    return true;
  };

  const handleAddToCart = () => {
    if (!validateSelections()) return;
    dispatch(addToCart({ product, size: selectedSize, color: selectedColor, quantity }));
    dispatch(
      showToast({
        message: `Added ${product.name} (${selectedSize}, ${selectedColor}) to bag`,
        type: 'success',
      })
    );
    dispatch(setCartDrawerOpen(true));
  };

  const handleBuyNow = () => {
    if (!validateSelections()) return;
    dispatch(addToCart({ product, size: selectedSize, color: selectedColor, quantity }));
    navigate('/checkout');
  };

  return (
    <div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-muted mb-7">
          <Link to="/" className="hover:text-charcoal">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link to="/shop" className="hover:text-charcoal">
            Shop
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link to={`/shop?category=${encodeURIComponent(product.category)}`} className="hover:text-charcoal">
            {product.category}
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-charcoal truncate">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          {/* Gallery */}
          <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4">
            {/* Thumbnails */}
            {product.images?.length > 1 && (
              <div className="flex sm:flex-col gap-3 sm:w-20 shrink-0 overflow-x-auto">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImage(img)}
                    className={`w-16 sm:w-20 aspect-[3/4] bg-linen overflow-hidden border transition-colors shrink-0 ${
                      activeImage === img ? 'border-charcoal' : 'border-hairline opacity-75 hover:opacity-100'
                    }`}
                  >
                    <SmartImage
                      src={img}
                      alt={`${product.name} thumbnail ${idx + 1}`}
                      className="w-full h-full object-cover object-top"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Main Image */}
            <div className="flex-1 aspect-[3/4] bg-linen overflow-hidden relative">
              <SmartImage
                src={activeImage || product.images?.[0]}
                alt={product.name}
                eager
                className="w-full h-full object-cover object-top"
              />
              {discount > 0 && (
                <span className="absolute top-4 left-4 bg-paper/95 text-terracotta text-xs uppercase tracking-[0.16em] px-3 py-1 border border-hairline">
                  Save {discount}%
                </span>
              )}
            </div>
          </div>

          {/* Product Details & Controls */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="border-b border-hairline pb-6">
              <p className="text-[11px] uppercase tracking-[0.2em] text-muted mb-2">
                {product.gender} · {product.category} · SKU {product.sku}
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl text-charcoal leading-tight mb-3">
                {product.name}
              </h1>

              <div className="flex items-baseline gap-3 tabular-nums">
                <span className="text-2xl font-medium text-charcoal">
                  {formatINR(product.price)}
                </span>
                {product.originalPrice > product.price && (
                  <>
                    <span className="text-base text-muted line-through">
                      {formatINR(product.originalPrice)}
                    </span>
                    <span className="text-xs font-medium text-terracotta uppercase tracking-wider">
                      {discount}% Off
                    </span>
                  </>
                )}
              </div>
              <p className="text-xs text-muted mt-1">Inclusive of all taxes.</p>
            </div>

            <p className="text-sm text-charcoal/85 leading-relaxed py-6 border-b border-hairline">
              {product.description}
            </p>

            {/* Colour Selector */}
            <div className="pt-6">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs uppercase tracking-[0.16em] text-charcoal font-medium">
                  Colour:{' '}
                  <span className="text-muted font-normal">
                    {selectedColor || 'Select a shade'}
                  </span>
                </span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {product.colors?.map((col) => {
                  const active = selectedColor === col.name;
                  return (
                    <button
                      key={col.name}
                      type="button"
                      onClick={() => {
                        setSelectedColor(col.name);
                        setValidationMsg('');
                      }}
                      className={`inline-flex items-center gap-2 px-3 py-2 border text-xs transition-colors ${
                        active
                          ? 'border-charcoal bg-paper text-charcoal font-medium'
                          : 'border-hairline bg-ivory text-muted hover:border-charcoal'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-hairline"
                        style={{ backgroundColor: col.hex }}
                      />
                      <span>{col.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Size Selector */}
            <div className="pt-6">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs uppercase tracking-[0.16em] text-charcoal font-medium">
                  Size:{' '}
                  <span className="text-muted font-normal">
                    {selectedSize || 'Select your size'}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => setIsSizeGuideOpen(true)}
                  className="inline-flex items-center gap-1.5 text-xs text-olive hover:text-charcoal underline underline-offset-4"
                >
                  <Ruler className="w-3.5 h-3.5" />
                  <span>Size Guide</span>
                </button>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {product.sizes?.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => {
                        setSelectedSize(size);
                        setValidationMsg('');
                      }}
                      className={`py-2.5 text-xs font-medium border transition-colors ${
                        active
                          ? 'bg-charcoal text-paper border-charcoal'
                          : 'bg-paper text-charcoal border-hairline hover:border-charcoal'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity & Stock */}
            <div className="pt-6 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-xs uppercase tracking-[0.16em] text-charcoal font-medium">
                  Qty
                </span>
                <div className="inline-flex items-center border border-hairline bg-paper">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1 || outOfStock}
                    aria-label="Decrease quantity"
                    className="w-9 h-9 flex items-center justify-center text-charcoal hover:bg-linen disabled:opacity-40"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-9 text-center text-sm tabular-nums">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                    disabled={quantity >= product.stock || outOfStock}
                    aria-label="Increase quantity"
                    className="w-9 h-9 flex items-center justify-center text-charcoal hover:bg-linen disabled:opacity-40"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="text-xs">
                {outOfStock ? (
                  <span className="text-terracotta font-medium">Out of Stock</span>
                ) : product.stock <= 5 ? (
                  <span className="text-terracotta font-medium">
                    Low stock — Only {product.stock} remaining
                  </span>
                ) : (
                  <span className="text-olive font-medium">In Stock · Ready to dispatch</span>
                )}
              </div>
            </div>

            {/* Validation Message */}
            {validationMsg && (
              <div
                role="alert"
                className="mt-4 flex items-center gap-2 bg-terracotta/10 border border-terracotta/35 px-3.5 py-2.5 text-xs text-terracotta"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{validationMsg}</span>
              </div>
            )}

            {/* Action Buttons */}
            <div className="pt-6 space-y-3">
              <div className="flex gap-3">
                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={handleAddToCart}
                  className="flex-1 bg-charcoal text-paper py-4 text-xs uppercase tracking-[0.18em] hover:bg-olive transition-colors disabled:opacity-50"
                >
                  {outOfStock ? 'Sold Out' : 'Add to Bag'}
                </button>
                <button
                  type="button"
                  onClick={() => dispatch(toggleWishlist(product))}
                  aria-label="Save to wishlist"
                  className="w-14 border border-charcoal bg-paper flex items-center justify-center hover:bg-linen transition-colors"
                >
                  <Heart
                    className={`w-4 h-4 ${
                      isWishlisted ? 'fill-olive text-olive' : 'text-charcoal'
                    }`}
                  />
                </button>
              </div>
              {!outOfStock && (
                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="w-full border border-charcoal text-charcoal py-3.5 text-xs uppercase tracking-[0.18em] hover:bg-paper transition-colors"
                >
                  Buy Now
                </button>
              )}
            </div>

            {/* Product Details & Shipping Ledger */}
            <div className="mt-8 border-t border-hairline divide-y divide-hairline text-xs">
              <div className="py-4">
                <p className="uppercase tracking-[0.16em] text-charcoal font-medium mb-1">
                  Fabric & Care
                </p>
                <p className="text-muted leading-relaxed">{product.fabricCare}</p>
              </div>
              <div className="py-4">
                <p className="uppercase tracking-[0.16em] text-charcoal font-medium mb-1">
                  Fit & Sizing
                </p>
                <p className="text-muted leading-relaxed">{product.fitNote}</p>
              </div>
              <div className="py-4 space-y-2.5 text-muted">
                <div className="flex items-center gap-2.5">
                  <Truck className="w-4 h-4 text-olive shrink-0" />
                  <span>Complimentary express shipping on orders above ₹1,999 (₹149 flat below).</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <RotateCcw className="w-4 h-4 text-olive shrink-0" />
                  <span>Easy 14-day returns and size exchanges from your studio door.</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-olive shrink-0" />
                  <span>Verified checkout via Razorpay & Cash on Delivery.</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-20 pt-14 border-t border-hairline">
            <div className="flex items-end justify-between mb-8">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-muted mb-1">
                  Pair With
                </p>
                <h2 className="font-serif text-3xl text-charcoal">Related Pieces</h2>
              </div>
              <Link
                to={`/shop?category=${encodeURIComponent(product.category)}`}
                className="text-xs uppercase tracking-[0.16em] border-b border-charcoal pb-0.5 hover:text-olive"
              >
                View All {product.category}
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6">
              {relatedProducts.map((rel) => (
                <ProductCard key={rel._id} product={rel} />
              ))}
            </div>
          </section>
        )}
      </div>

      <RecentlyViewed excludeProductId={product._id} />
      <SizeGuideModal isOpen={isSizeGuideOpen} onClose={() => setIsSizeGuideOpen(false)} />
    </div>
  );
};

export default ProductDetailsPage;
