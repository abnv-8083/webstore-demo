import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Minus,
  Plus,
  Trash2,
  Tag,
  X,
  ArrowRight,
  ShoppingBag,
  ShieldCheck,
  Lock,
  RotateCcw,
} from 'lucide-react';
import {
  applyCouponCode,
  clearCouponError,
  computeCartTotals,
  getCartItemKey,
  removeCoupon,
  removeFromCart,
  updateCartQty,
  updateCartVariant,
} from '../store/cartSlice';
import Spinner from '../components/common/Spinner';
import SmartImage from '../components/common/SmartImage';
import FreeShippingBar from '../components/common/FreeShippingBar';
import { formatINR } from '../utils/format';

const CartPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { items, coupon, couponLoading, couponError } = useSelector((state) => state.cart);
  const { user } = useSelector((state) => state.auth);
  const [couponInput, setCouponInput] = useState('');

  const { subtotal, discountAmount, shippingAmount, totalAmount, totalCount } =
    computeCartTotals(items, coupon);

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    dispatch(applyCouponCode(couponInput)).then((res) => {
      if (res.meta.requestStatus === 'fulfilled') {
        setCouponInput('');
      }
    });
  };

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center">
        <ShoppingBag className="w-12 h-12 text-muted/60 mx-auto mb-4" strokeWidth={1.2} />
        <h1 className="font-serif text-4xl text-charcoal mb-3">Your Shopping Bag is Empty</h1>
        <p className="text-sm text-muted max-w-md mx-auto mb-8 leading-relaxed">
          Discover breathable organic tees, tailored linen shirting, and structured outerwear crafted
          for daily longevity.
        </p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2.5 bg-charcoal text-paper px-8 py-4 text-xs uppercase tracking-[0.18em] hover:bg-olive transition-colors"
        >
          <span>Explore Collection</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="border-b border-hairline pb-6 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-olive mb-1.5">
            ATELIER 09 · Bag
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-charcoal">
            Shopping Bag ({totalCount})
          </h1>
        </div>
        <Link
          to="/shop"
          className="text-xs uppercase tracking-[0.16em] text-muted hover:text-charcoal underline underline-offset-4"
        >
          Continue Shopping
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Cart Items */}
        <div className="lg:col-span-8 space-y-5">
          <FreeShippingBar subtotal={subtotal} />

          <div className="bg-paper border border-hairline divide-y divide-hairline">
            {items.map((item) => {
              const key = getCartItemKey(item);
              return (
                <div key={key} className="p-4 sm:p-6 flex flex-col sm:flex-row gap-5">
                  <Link
                    to={`/product/${item.slug}`}
                    className="w-24 sm:w-28 aspect-[3/4] bg-linen shrink-0 overflow-hidden"
                  >
                    <SmartImage
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover object-top"
                    />
                  </Link>

                  <div className="flex-1 flex flex-col justify-between gap-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.16em] text-muted mb-1">
                          SKU {item.sku}
                        </p>
                        <Link
                          to={`/product/${item.slug}`}
                          className="font-serif text-xl text-charcoal hover:text-olive transition-colors"
                        >
                          {item.name}
                        </Link>
                        <p className="text-sm font-medium text-charcoal tabular-nums mt-1">
                          {formatINR(item.price)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => dispatch(removeFromCart(key))}
                        aria-label={`Remove ${item.name}`}
                        className="text-muted hover:text-terracotta p-1 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Variant & Qty Selectors */}
                    <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-hairline/70">
                      <div className="flex flex-wrap items-center gap-3">
                        {/* Change Size */}
                        <label className="flex items-center gap-1.5 text-xs text-muted">
                          <span>Size</span>
                          <select
                            value={item.size}
                            onChange={(e) =>
                              dispatch(
                                updateCartVariant({
                                  key,
                                  size: e.target.value,
                                  color: item.color,
                                })
                              )
                            }
                            aria-label={`Change size for ${item.name}`}
                            className="bg-ivory border border-hairline px-2 py-1 text-xs text-charcoal focus:outline-none focus:border-charcoal"
                          >
                            {(item.sizes?.length ? item.sizes : [item.size]).map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </label>

                        {/* Change Colour */}
                        <label className="flex items-center gap-1.5 text-xs text-muted">
                          <span>Colour</span>
                          <select
                            value={item.color}
                            onChange={(e) =>
                              dispatch(
                                updateCartVariant({
                                  key,
                                  size: item.size,
                                  color: e.target.value,
                                })
                              )
                            }
                            aria-label={`Change colour for ${item.name}`}
                            className="bg-ivory border border-hairline px-2 py-1 text-xs text-charcoal focus:outline-none focus:border-charcoal"
                          >
                            {(item.colors?.length
                              ? item.colors.map((c) => c.name)
                              : [item.color]
                            ).map((cName) => (
                              <option key={cName} value={cName}>
                                {cName}
                              </option>
                            ))}
                          </select>
                        </label>

                        {/* Qty Stepper */}
                        <div className="inline-flex items-center border border-hairline bg-ivory">
                          <button
                            type="button"
                            onClick={() =>
                              dispatch(updateCartQty({ key, quantity: item.quantity - 1 }))
                            }
                            aria-label="Decrease quantity"
                            className="w-7 h-7 flex items-center justify-center hover:bg-linen"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-8 text-center text-xs tabular-nums font-medium">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              dispatch(updateCartQty({ key, quantity: item.quantity + 1 }))
                            }
                            disabled={item.quantity >= item.stock}
                            aria-label="Increase quantity"
                            className="w-7 h-7 flex items-center justify-center hover:bg-linen disabled:opacity-40"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      <div className="text-right tabular-nums">
                        <p className="text-xs text-muted">Item Total</p>
                        <p className="text-sm font-semibold text-charcoal">
                          {formatINR(item.price * item.quantity)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Summary & Coupon Sidebar */}
        <div className="lg:col-span-4 space-y-5">
          <div className="bg-paper border border-hairline p-6 space-y-5">
            <h2 className="font-serif text-2xl text-charcoal border-b border-hairline pb-3">
              Order Summary
            </h2>

            {/* Coupon Box */}
            <div>
              <label className="block text-[11px] uppercase tracking-[0.16em] text-muted mb-2">
                Promo / Privilege Code
              </label>
              {coupon ? (
                <div className="flex items-center justify-between bg-olive/10 border border-olive/30 px-3.5 py-2.5 text-xs">
                  <div className="flex items-center gap-2 text-olive font-medium">
                    <Tag className="w-3.5 h-3.5" />
                    <span>
                      {coupon.code} ({coupon.discountPercent}% off applied)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => dispatch(removeCoupon())}
                    aria-label="Remove coupon"
                    className="text-muted hover:text-charcoal"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => {
                      setCouponInput(e.target.value.toUpperCase());
                      if (couponError) dispatch(clearCouponError());
                    }}
                    placeholder="WELCOME10 or FIRST15"
                    className="flex-1 bg-ivory border border-hairline px-3 py-2 text-xs uppercase text-charcoal focus:outline-none focus:border-charcoal"
                  />
                  <button
                    type="submit"
                    disabled={couponLoading}
                    className="inline-flex items-center justify-center gap-1.5 bg-charcoal text-paper px-4 py-2 text-xs uppercase tracking-[0.14em] hover:bg-olive transition-colors disabled:opacity-50"
                  >
                    {couponLoading ? <Spinner size="xs" /> : 'Apply'}
                  </button>
                </form>
              )}
              {couponError && <p className="text-xs text-terracotta mt-2">{couponError}</p>}
              {!coupon && (
                <p className="text-[11px] text-muted mt-2">
                  Available demo codes: <span className="text-charcoal font-medium">WELCOME10</span>{' '}
                  (10% off) · <span className="text-charcoal font-medium">FIRST15</span> (15% off on ₹1,499+)
                </p>
              )}
            </div>

            {/* Totals Breakdown */}
            <div className="border-t border-hairline pt-4 space-y-2.5 text-sm tabular-nums">
              <div className="flex justify-between text-muted">
                <span>Subtotal</span>
                <span className="text-charcoal">{formatINR(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-olive">
                  <span>Discount ({coupon?.code})</span>
                  <span>-{formatINR(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-muted">
                <span>Shipping</span>
                <span className="text-charcoal">
                  {shippingAmount === 0 ? 'Complimentary' : formatINR(shippingAmount)}
                </span>
              </div>
              <div className="flex justify-between text-base font-semibold text-charcoal border-t border-hairline pt-3">
                <span>Total</span>
                <span>{formatINR(totalAmount)}</span>
              </div>
              <p className="text-[11px] text-muted">Inclusive of GST. Final total verified at checkout.</p>
            </div>

            <button
              type="button"
              onClick={() => navigate(user ? '/checkout' : '/login?redirect=%2Fcheckout')}
              className="w-full bg-charcoal text-paper py-4 text-xs uppercase tracking-[0.18em] hover:bg-olive transition-colors flex items-center justify-center gap-2"
            >
              <span>{user ? 'Proceed to Checkout' : 'Sign In to Checkout'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {/* Trust Indicators */}
            <div className="pt-2 space-y-2 text-[11px] text-muted border-t border-hairline">
              <div className="flex items-center gap-2">
                <Lock className="w-3.5 h-3.5 text-olive" />
                <span>256-bit encrypted checkout & Razorpay verification</span>
              </div>
              <div className="flex items-center gap-2">
                <RotateCcw className="w-3.5 h-3.5 text-olive" />
                <span>14-day complimentary size exchange & return window</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-olive" />
                <span>Cash on Delivery available across serviceable PIN codes</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
