import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { X, Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { setCartDrawerOpen } from '../../store/uiSlice';
import {
  computeCartTotals,
  getCartItemKey,
  removeFromCart,
  updateCartQty,
} from '../../store/cartSlice';
import SmartImage from '../common/SmartImage';
import FreeShippingBar from '../common/FreeShippingBar';
import { formatINR } from '../../utils/format';

const CartDrawer = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const isOpen = useSelector((state) => state.ui.isCartDrawerOpen);
  const { items, coupon } = useSelector((state) => state.cart);
  const { subtotal, shippingAmount, totalCount } = computeCartTotals(items, coupon);

  if (!isOpen) return null;

  const close = () => dispatch(setCartDrawerOpen(false));

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-charcoal/50 backdrop-blur-[2px]"
        onClick={close}
        aria-hidden="true"
      />
      <aside
        aria-label="Shopping Bag"
        className="relative w-full max-w-md bg-paper h-full shadow-2xl z-10 flex flex-col border-l border-hairline"
      >
        {/* Header */}
        <div className="px-6 h-16 border-b border-hairline flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <h2 className="font-serif text-xl tracking-wide text-charcoal">Your Bag</h2>
            <span className="text-xs text-muted tabular-nums">({totalCount})</span>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Close bag"
            className="p-2 -mr-2 text-charcoal hover:text-olive transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free shipping indicator */}
        <div className="px-6 pt-4">
          <FreeShippingBar subtotal={subtotal} />
        </div>

        {/* Items list */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-5">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-10 h-10 text-muted/60 mb-3" strokeWidth={1.3} />
              <p className="font-serif text-xl text-charcoal mb-1.5">Your bag is empty</p>
              <p className="text-sm text-muted max-w-xs mb-6">
                Explore contemporary essentials designed in breathable natural fabrics.
              </p>
              <Link
                to="/shop"
                onClick={close}
                className="inline-flex items-center gap-2 bg-charcoal text-paper px-6 py-3 text-xs uppercase tracking-[0.18em] hover:bg-olive transition-colors"
              >
                <span>Browse Collection</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            items.map((item) => {
              const key = getCartItemKey(item);
              return (
                <div key={key} className="flex gap-4 pb-5 border-b border-hairline last:border-b-0">
                  <Link
                    to={`/product/${item.slug}`}
                    onClick={close}
                    className="w-20 aspect-[3/4] bg-linen shrink-0 overflow-hidden"
                  >
                    <SmartImage
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover object-top"
                    />
                  </Link>
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/product/${item.slug}`}
                          onClick={close}
                          className="text-sm font-medium text-charcoal hover:text-olive leading-snug line-clamp-2"
                        >
                          {item.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => dispatch(removeFromCart(key))}
                          aria-label={`Remove ${item.name}`}
                          className="text-muted hover:text-terracotta transition-colors p-0.5"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-muted mt-1">
                        Size: <span className="text-charcoal">{item.size}</span> · Colour:{' '}
                        <span className="text-charcoal">{item.color}</span>
                      </p>
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      <div className="inline-flex items-center border border-hairline bg-ivory">
                        <button
                          type="button"
                          onClick={() =>
                            dispatch(updateCartQty({ key, quantity: item.quantity - 1 }))
                          }
                          aria-label="Decrease quantity"
                          className="w-7 h-7 flex items-center justify-center text-charcoal hover:bg-linen"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-7 text-center text-xs tabular-nums font-medium">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            dispatch(updateCartQty({ key, quantity: item.quantity + 1 }))
                          }
                          disabled={item.quantity >= item.stock}
                          aria-label="Increase quantity"
                          className="w-7 h-7 flex items-center justify-center text-charcoal hover:bg-linen disabled:opacity-40"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <span className="text-sm font-medium text-charcoal tabular-nums">
                        {formatINR(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="p-6 border-t border-hairline bg-ivory space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted">Subtotal</span>
              <span className="font-medium text-charcoal tabular-nums">{formatINR(subtotal)}</span>
            </div>
            <div className="flex items-center justify-between text-xs text-muted">
              <span>Estimated Shipping</span>
              <span className="tabular-nums">
                {shippingAmount === 0 ? 'Complimentary' : formatINR(shippingAmount)}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <Link
                to="/cart"
                onClick={close}
                className="text-center border border-charcoal text-charcoal py-3 text-xs uppercase tracking-[0.16em] hover:bg-linen transition-colors"
              >
                View Bag
              </Link>
              <button
                type="button"
                onClick={() => {
                  close();
                  navigate('/checkout');
                }}
                className="bg-charcoal text-paper py-3 text-xs uppercase tracking-[0.16em] hover:bg-olive transition-colors"
              >
                Checkout
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};

export default CartDrawer;
