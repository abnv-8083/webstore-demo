import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Lock,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  CreditCard,
  Truck,
  ArrowLeft,
} from 'lucide-react';
import { orderService } from '../services/orderService';
import { authService } from '../services/authService';
import { setUserAddresses } from '../store/authSlice';
import { clearCartAll, clearCartLocal, computeCartTotals } from '../store/cartSlice';
import { showToast } from '../store/uiSlice';
import SmartImage from '../components/common/SmartImage';
import Spinner from '../components/common/Spinner';
import { formatINR } from '../utils/format';
import { loadCachedTheme } from '../utils/themes';

const CheckoutPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user } = useSelector((state) => state.auth);
  const { items, coupon } = useSelector((state) => state.cart);
  const { subtotal, discountAmount, shippingAmount, totalAmount } = computeCartTotals(
    items,
    coupon
  );

  const defaultAddr =
    user?.addresses?.find((a) => a.isDefault) || user?.addresses?.[0] || null;

  const [form, setForm] = useState({
    fullName: defaultAddr?.fullName || user?.name || '',
    phone: defaultAddr?.phone || user?.phone || '',
    email: defaultAddr?.email || user?.email || '',
    street: defaultAddr?.street || '',
    city: defaultAddr?.city || '',
    state: defaultAddr?.state || '',
    pinCode: defaultAddr?.pinCode || '',
  });
  const [saveAddress, setSaveAddress] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [fieldErrors, setFieldErrors] = useState({});
  const [checkoutError, setCheckoutError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [paymentConfig, setPaymentConfig] = useState({
    razorpayConfigured: false,
    loading: true,
  });

  useEffect(() => {
    orderService
      .getConfig()
      .then((cfg) => {
        setPaymentConfig({
          razorpayConfigured: Boolean(cfg.razorpayConfigured),
          loading: false,
        });
      })
      .catch(() => {
        setPaymentConfig({ razorpayConfigured: false, loading: false });
      });
  }, []);

  const applySavedAddress = (addr) => {
    setForm({
      fullName: addr.fullName,
      phone: addr.phone,
      email: addr.email,
      street: addr.street,
      city: addr.city,
      state: addr.state,
      pinCode: addr.pinCode,
    });
    setFieldErrors({});
  };

  const validateForm = () => {
    const errs = {};
    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      errs.fullName = 'Enter recipient full name.';
    }
    const cleanPhone = form.phone.replace(/\s+/g, '');
    if (!/^(\+91)?[6-9]\d{9}$/.test(cleanPhone) && !/^\d{10,12}$/.test(cleanPhone)) {
      errs.phone = 'Enter a valid 10-digit phone number.';
    }
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      errs.email = 'Enter a valid email address.';
    }
    if (!form.street.trim() || form.street.trim().length < 5) {
      errs.street = 'Enter complete house / street address.';
    }
    if (!form.city.trim() || form.city.trim().length < 2) {
      errs.city = 'Enter city name.';
    }
    if (!form.state.trim() || form.state.trim().length < 2) {
      errs.state = 'Enter state name.';
    }
    if (!/^\d{6}$/.test(form.pinCode.trim())) {
      errs.pinCode = 'Enter a valid 6-digit PIN code.';
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setCheckoutError('');
    if (items.length === 0) {
      setCheckoutError('Your shopping bag is empty.');
      return;
    }
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      if (saveAddress) {
        try {
          const addrRes = await authService.addAddress({
            label: 'Checkout Address',
            ...form,
            isDefault: !user?.addresses?.length,
          });
          dispatch(setUserAddresses(addrRes.addresses));
        } catch {
          // Do not block checkout if optional address save fails
        }
      }

      const payload = {
        items: items.map((i) => ({
          productId: i.productId,
          size: i.size,
          color: i.color,
          quantity: i.quantity,
        })),
        shippingAddress: form,
        paymentMethod,
        couponCode: coupon?.code || null,
      };

      const data = await orderService.createCheckoutOrder(payload);

      if (paymentMethod === 'cod') {
        dispatch(clearCartAll());
        dispatch(
          showToast({
            message: `Order ${data.order.orderNumber} placed via Cash on Delivery.`,
            type: 'success',
          })
        );
        navigate(`/order-confirmation/${data.order._id}`, { replace: true });
        return;
      }

      // Razorpay Test Mode Checkout
      if (!window.Razorpay) {
        setCheckoutError(
          'Razorpay checkout script failed to load. Please check your internet connection or select Cash on Delivery.'
        );
        setSubmitting(false);
        return;
      }

      const options = {
        key: data.razorpayOrder.keyId,
        amount: data.razorpayOrder.amount,
        currency: data.razorpayOrder.currency,
        name: 'ATELIER 09',
        description: `Order ${data.order.orderNumber}`,
        order_id: data.razorpayOrder.id,
        prefill: {
          name: form.fullName,
          email: form.email,
          contact: form.phone,
        },
        theme: { color: loadCachedTheme().theme.charcoal || '#191816' },
        handler: async (response) => {
          try {
            const verifyRes = await orderService.verifyRazorpayPayment({
              orderId: data.order._id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            dispatch(clearCartLocal());
            dispatch(
              showToast({
                message: 'Payment verified and order confirmed.',
                type: 'success',
              })
            );
            navigate(`/order-confirmation/${verifyRes.order._id}`, { replace: true });
          } catch (verifyErr) {
            setCheckoutError(verifyErr.message);
            dispatch(showToast({ message: verifyErr.message, type: 'error' }));
          } finally {
            setSubmitting(false);
          }
        },
        modal: {
          ondismiss: async () => {
            try {
              await orderService.recordRazorpayFailure({
                orderId: data.order._id,
                reason: 'Customer cancelled Razorpay checkout modal.',
              });
            } catch {
              // ignore logging failure
            }
            setCheckoutError(
              'Payment was cancelled before completion. Your shopping bag is preserved so you can retry.'
            );
            setSubmitting(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', async (resp) => {
        const desc = resp.error?.description || 'Payment declined by Razorpay gateway.';
        try {
          await orderService.recordRazorpayFailure({
            orderId: data.order._id,
            reason: desc,
          });
        } catch {
          // ignore
        }
        setCheckoutError(`Payment failed: ${desc}. Please try again or use Cash on Delivery.`);
        setSubmitting(false);
      });
      rzp.open();
    } catch (err) {
      setCheckoutError(err.message);
      dispatch(showToast({ message: err.message, type: 'error' }));
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h1 className="font-serif text-3xl text-charcoal mb-3">Your bag is empty</h1>
        <p className="text-sm text-muted mb-6">Add garments to your bag before proceeding to checkout.</p>
        <Link
          to="/shop"
          className="inline-block bg-charcoal text-paper px-6 py-3 text-xs uppercase tracking-[0.18em]"
        >
          Return to Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="mb-8">
        <Link
          to="/cart"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-muted hover:text-charcoal mb-4"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Bag</span>
        </Link>
        <h1 className="font-serif text-3xl sm:text-4xl text-charcoal">Checkout</h1>
      </div>

      {checkoutError && (
        <div
          role="alert"
          className="mb-8 bg-terracotta/10 border border-terracotta/40 p-4 flex items-start gap-3 text-sm text-terracotta"
        >
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-medium">Could not complete checkout</p>
            <p className="text-xs mt-1">{checkoutError}</p>
          </div>
        </div>
      )}

      <form onSubmit={handlePlaceOrder} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left: Customer Info, Address, Payment */}
        <div className="lg:col-span-7 space-y-8">
          {/* 1. Customer Information */}
          <section className="bg-paper border border-hairline p-6 sm:p-8">
            <div className="flex items-center justify-between border-b border-hairline pb-3 mb-5">
              <h2 className="font-serif text-2xl text-charcoal">1. Customer Information</h2>
              <span className="text-[11px] uppercase tracking-widest text-muted">Required</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs uppercase tracking-[0.14em] text-muted mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  className="w-full bg-ivory border border-hairline px-3.5 py-2.5 text-sm focus:outline-none focus:border-charcoal"
                />
                {fieldErrors.fullName && (
                  <p className="text-xs text-terracotta mt-1">{fieldErrors.fullName}</p>
                )}
              </div>

              <div>
                <label className="block text-xs uppercase tracking-[0.14em] text-muted mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full bg-ivory border border-hairline px-3.5 py-2.5 text-sm focus:outline-none focus:border-charcoal"
                />
                {fieldErrors.email && (
                  <p className="text-xs text-terracotta mt-1">{fieldErrors.email}</p>
                )}
              </div>

              <div>
                <label className="block text-xs uppercase tracking-[0.14em] text-muted mb-1.5">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="98XXXXXXXX"
                  className="w-full bg-ivory border border-hairline px-3.5 py-2.5 text-sm focus:outline-none focus:border-charcoal"
                />
                {fieldErrors.phone && (
                  <p className="text-xs text-terracotta mt-1">{fieldErrors.phone}</p>
                )}
              </div>
            </div>
          </section>

          {/* 2. Shipping Address */}
          <section className="bg-paper border border-hairline p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3 mb-5">
              <h2 className="font-serif text-2xl text-charcoal">2. Shipping Address</h2>
              {user?.addresses?.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {user.addresses.map((addr) => (
                    <button
                      key={addr._id}
                      type="button"
                      onClick={() => applySavedAddress(addr)}
                      className="text-[11px] px-2.5 py-1 border border-hairline bg-ivory hover:border-charcoal text-charcoal"
                    >
                      Use {addr.label} ({addr.pinCode})
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs uppercase tracking-[0.14em] text-muted mb-1.5">
                  House / Flat / Street Address
                </label>
                <input
                  type="text"
                  value={form.street}
                  onChange={(e) => setForm({ ...form, street: e.target.value })}
                  placeholder="Apartment, street, landmark"
                  className="w-full bg-ivory border border-hairline px-3.5 py-2.5 text-sm focus:outline-none focus:border-charcoal"
                />
                {fieldErrors.street && (
                  <p className="text-xs text-terracotta mt-1">{fieldErrors.street}</p>
                )}
              </div>

              <div>
                <label className="block text-xs uppercase tracking-[0.14em] text-muted mb-1.5">
                  City
                </label>
                <input
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="w-full bg-ivory border border-hairline px-3.5 py-2.5 text-sm focus:outline-none focus:border-charcoal"
                />
                {fieldErrors.city && (
                  <p className="text-xs text-terracotta mt-1">{fieldErrors.city}</p>
                )}
              </div>

              <div>
                <label className="block text-xs uppercase tracking-[0.14em] text-muted mb-1.5">
                  State
                </label>
                <input
                  type="text"
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  className="w-full bg-ivory border border-hairline px-3.5 py-2.5 text-sm focus:outline-none focus:border-charcoal"
                />
                {fieldErrors.state && (
                  <p className="text-xs text-terracotta mt-1">{fieldErrors.state}</p>
                )}
              </div>

              <div>
                <label className="block text-xs uppercase tracking-[0.14em] text-muted mb-1.5">
                  PIN Code
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={form.pinCode}
                  onChange={(e) => setForm({ ...form, pinCode: e.target.value })}
                  placeholder="400001"
                  className="w-full bg-ivory border border-hairline px-3.5 py-2.5 text-sm tabular-nums focus:outline-none focus:border-charcoal"
                />
                {fieldErrors.pinCode && (
                  <p className="text-xs text-terracotta mt-1">{fieldErrors.pinCode}</p>
                )}
              </div>

              <div className="flex items-end pb-2">
                <label className="inline-flex items-center gap-2 text-xs text-muted cursor-pointer">
                  <input
                    type="checkbox"
                    checked={saveAddress}
                    onChange={(e) => setSaveAddress(e.target.checked)}
                    className="accent-olive"
                  />
                  <span>Save address to my profile</span>
                </label>
              </div>
            </div>
          </section>

          {/* 3. Payment Method */}
          <section className="bg-paper border border-hairline p-6 sm:p-8">
            <h2 className="font-serif text-2xl text-charcoal border-b border-hairline pb-3 mb-5">
              3. Payment Method
            </h2>

            <div className="space-y-4">
              {/* Razorpay Option */}
              <label
                className={`block border p-4 cursor-pointer transition-colors ${
                  paymentMethod === 'razorpay'
                    ? 'border-charcoal bg-ivory'
                    : 'border-hairline bg-paper hover:border-charcoal/50'
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'razorpay'}
                    onChange={() => setPaymentMethod('razorpay')}
                    className="mt-1 accent-charcoal"
                  />
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-medium text-charcoal flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-olive" />
                        <span>Razorpay Online Payment (Test Mode)</span>
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 text-[10px] uppercase tracking-wider px-2 py-0.5 border ${
                          paymentConfig.razorpayConfigured
                            ? 'border-olive text-olive bg-olive/10'
                            : 'border-terracotta/40 text-terracotta bg-terracotta/10'
                        }`}
                      >
                        {paymentConfig.loading ? (
                          <>
                            <Spinner size="xs" />
                            <span>Checking...</span>
                          </>
                        ) : paymentConfig.razorpayConfigured ? (
                          'Test Keys Active'
                        ) : (
                          'Test Keys Not Configured'
                        )}
                      </span>
                    </div>
                    <p className="text-xs text-muted mt-1">
                      UPI, Cards, NetBanking & Wallets verified via HMAC SHA-256 server signature check.
                    </p>

                    {!paymentConfig.loading && !paymentConfig.razorpayConfigured && (
                      <div className="mt-3 bg-linen border border-hairline p-3 text-xs text-charcoal space-y-1">
                        <p className="font-medium text-terracotta">
                          Demo Configuration Notice — Razorpay Test Keys Missing
                        </p>
                        <p className="text-muted leading-relaxed">
                          <code>RAZORPAY_KEY_ID</code> and <code>RAZORPAY_KEY_SECRET</code> are not
                          currently set in <code>server/.env</code>. To test live Razorpay Test Mode,
                          add your Razorpay Dashboard test keys to <code>server/.env</code> and restart
                          the API server, or select <strong>Cash on Delivery (Demo)</strong> below to
                          complete a verified demo order right away.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </label>

              {/* Cash on Delivery Option */}
              <label
                className={`block border p-4 cursor-pointer transition-colors ${
                  paymentMethod === 'cod'
                    ? 'border-charcoal bg-ivory'
                    : 'border-hairline bg-paper hover:border-charcoal/50'
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'cod'}
                    onChange={() => setPaymentMethod('cod')}
                    className="mt-1 accent-charcoal"
                  />
                  <div className="flex-1">
                    <span className="text-sm font-medium text-charcoal flex items-center gap-2">
                      <Truck className="w-4 h-4 text-olive" />
                      <span>Cash on Delivery (Demo Order Flow)</span>
                    </span>
                    <p className="text-xs text-muted mt-1">
                      Pay upon studio delivery. Stock is atomically reserved and an order number is
                      immediately generated.
                    </p>
                  </div>
                </div>
              </label>
            </div>
          </section>
        </div>

        {/* Right: Order Summary */}
        <aside className="lg:col-span-5">
          <div className="bg-paper border border-hairline p-6 sm:p-8 sticky top-24 space-y-5">
            <h2 className="font-serif text-2xl text-charcoal border-b border-hairline pb-3">
              4. Order Summary
            </h2>

            <div className="max-h-72 overflow-y-auto divide-y divide-hairline pr-1">
              {items.map((item) => (
                <div
                  key={`${item.productId}-${item.size}-${item.color}`}
                  className="py-3 flex items-center gap-3.5"
                >
                  <div className="w-14 aspect-[3/4] bg-linen shrink-0 overflow-hidden">
                    <SmartImage
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-charcoal truncate">{item.name}</p>
                    <p className="text-[11px] text-muted mt-0.5">
                      {item.size} · {item.color} · Qty {item.quantity}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-charcoal tabular-nums">
                    {formatINR(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-hairline pt-4 space-y-2.5 text-sm tabular-nums">
              <div className="flex justify-between text-muted">
                <span>Subtotal</span>
                <span className="text-charcoal">{formatINR(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-olive">
                  <span>Promo ({coupon?.code})</span>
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
                <span>Payable Total</span>
                <span>{formatINR(totalAmount)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 bg-charcoal text-paper py-4 text-xs uppercase tracking-[0.18em] hover:bg-olive transition-colors disabled:opacity-50"
            >
              {submitting && <Spinner size="sm" />}
              <span>
                {submitting
                  ? 'Processing Order...'
                  : paymentMethod === 'razorpay'
                  ? `Pay Now · ${formatINR(totalAmount)}`
                  : `Place Order (COD) · ${formatINR(totalAmount)}`}
              </span>
            </button>

            <div className="pt-2 space-y-2 text-[11px] text-muted border-t border-hairline">
              <div className="flex items-center gap-2">
                <Lock className="w-3.5 h-3.5 text-olive" />
                <span>Prices & stock validated on backend server prior to confirmation.</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-olive" />
                <span>Razorpay orders require cryptographic HMAC verification.</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-olive" />
                <span>14-day easy studio returns & exchanges included.</span>
              </div>
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
};

export default CheckoutPage;
