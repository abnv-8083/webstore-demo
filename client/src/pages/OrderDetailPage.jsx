import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  CreditCard,
  Mail,
  MapPin,
  Package,
  Phone,
  Printer,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import { orderService } from '../services/orderService';
import { showToast } from '../store/uiSlice';
import { useOrderRealtime } from '../hooks/useOrderRealtime';
import SmartImage from '../components/common/SmartImage';
import AtelierLoader from '../components/common/AtelierLoader';
import { ORDER_STATUS_STEPS } from '../utils/constants';
import { formatDate, formatINR } from '../utils/format';

const STEP_DETAILS = {
  'Order placed': {
    subtitle: 'Logged with our studio',
    icon: Check,
  },
  Processing: {
    subtitle: 'Pressed & quality checked',
    icon: Sparkles,
  },
  Shipped: {
    subtitle: 'Handed to courier',
    icon: Truck,
  },
  Delivered: {
    subtitle: 'Received by customer',
    icon: Package,
  },
};

const getFirstName = (fullName = '') => {
  const cleaned = String(fullName).replace(/\(.*?\)/g, '').trim();
  const first = cleaned.split(/\s+/)[0];
  return first || 'Guest';
};

const formatEstimatedDelivery = (createdAt) => {
  const base = new Date(createdAt || Date.now());
  const start = new Date(base);
  const end = new Date(base);
  start.setDate(start.getDate() + 3);
  end.setDate(end.getDate() + 6);

  const fmt = (d) =>
    d.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
    });

  return `${fmt(start)} – ${fmt(end)}`;
};

const getPaymentBadge = (order) => {
  if (order.paymentStatus === 'paid') {
    return {
      label: order.paymentMethod === 'razorpay' ? 'Paid · Razorpay' : 'Paid',
      tone: 'border-olive/40 bg-olive/10 text-olive',
    };
  }
  if (order.paymentStatus === 'failed') {
    return {
      label: 'Payment Failed',
      tone: 'border-terracotta/40 bg-terracotta/10 text-terracotta',
    };
  }
  return {
    label: order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Payment Pending',
    tone: 'border-hairline bg-linen text-charcoal',
  };
};

const OrderDetailPage = () => {
  const { id } = useParams();
  const location = useLocation();
  const dispatch = useDispatch();
  const isConfirmation = location.pathname.includes('order-confirmation');

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copiedRef, setCopiedRef] = useState(false);

  const { status: wsStatus } = useOrderRealtime({
    enabled: Boolean(order?._id),
    onOrderEvent: ({ order: updated }) => {
      if (!order || String(updated?._id) !== String(order._id)) return;
      const statusChanged = updated.orderStatus !== order.orderStatus;
      const paymentChanged = updated.paymentStatus !== order.paymentStatus;
      setOrder(updated);
      if (statusChanged) {
        dispatch(
          showToast({
            message: `Order ${updated.orderNumber} is now ${updated.orderStatus}`,
            type: updated.orderStatus === 'Cancelled' ? 'error' : 'success',
          })
        );
      } else if (paymentChanged) {
        dispatch(
          showToast({
            message: `Payment status updated to ${String(updated.paymentStatus).toUpperCase()}`,
            type: updated.paymentStatus === 'failed' ? 'error' : 'success',
          })
        );
      }
    },
  });

  useEffect(() => {
    let active = true;
    setLoading(true);
    orderService
      .getOrderById(id)
      .then((res) => {
        if (active) setOrder(res.order);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleCopyOrderNumber = async () => {
    if (!order?.orderNumber || !navigator?.clipboard) return;
    try {
      await navigator.clipboard.writeText(order.orderNumber);
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 2000);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  };

  if (loading) {
    return <AtelierLoader label="Loading order details" minHeight="min-h-[55vh]" />;
  }

  if (error || !order) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <h1 className="font-serif text-3xl text-charcoal mb-3">Order Unavailable</h1>
        <p className="text-sm text-muted mb-6">{error || 'Unable to locate this order.'}</p>
        <Link
          to="/account?tab=orders"
          className="inline-block bg-charcoal text-paper px-6 py-3 text-xs uppercase tracking-[0.16em]"
        >
          Back to Orders
        </Link>
      </div>
    );
  }

  const currentStepIdx = ORDER_STATUS_STEPS.indexOf(order.orderStatus);
  const isCancelled = order.orderStatus === 'Cancelled';
  const progressPercent = isCancelled
    ? 0
    : (Math.max(0, currentStepIdx) / (ORDER_STATUS_STEPS.length - 1)) * 100;

  const totalUnits = order.items.reduce((sum, item) => sum + (item.quantity || 1), 0);
  const paymentBadge = getPaymentBadge(order);
  const firstName = getFirstName(order.shippingAddress?.fullName);

  const historyByStatus = (order.statusHistory || []).reduce((acc, entry) => {
    acc[entry.status] = entry;
    return acc;
  }, {});

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Print-only Studio Letterhead */}
      <div className="hidden print:flex items-center justify-between border-b border-charcoal pb-4 mb-6">
        <div>
          <p className="font-serif text-2xl tracking-brand text-charcoal">ATELIER 09</p>
          <p className="text-[11px] uppercase tracking-[0.18em] text-muted">
            Studio Dispatch & Tax Receipt
          </p>
        </div>
        <div className="text-right text-xs text-muted">
          <p>{order.orderNumber}</p>
          <p>{formatDate(order.createdAt)}</p>
        </div>
      </div>

      {/* Breadcrumb on Order Detail route */}
      {!isConfirmation && (
        <div className="flex items-center justify-between gap-4 mb-6 print:hidden">
          <Link
            to="/account?tab=orders"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-muted hover:text-charcoal transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Order History</span>
          </Link>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-muted hover:text-charcoal border border-hairline bg-paper px-3 py-1.5 transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Receipt</span>
          </button>
        </div>
      )}

      {/* Editorial Confirmation / Order Masthead */}
      <section className="bg-paper border border-hairline mb-8">
        <div className="p-6 sm:p-8 lg:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4 sm:gap-5">
            {isConfirmation && (
              <div className="w-11 h-11 sm:w-12 sm:h-12 bg-charcoal text-paper flex items-center justify-center shrink-0 mt-0.5">
                <Check className="w-5 h-5" />
              </div>
            )}
            <div className="space-y-1.5">
              <p className="text-[11px] uppercase tracking-[0.22em] text-olive font-medium">
                {isConfirmation ? 'Order Confirmed' : 'Order Record'}
              </p>
              <h1 className="font-serif text-3xl sm:text-5xl text-charcoal leading-[0.98]">
                {isConfirmation
                  ? `Thank you, ${firstName}.`
                  : order.orderNumber}
              </h1>
              <p className="text-sm text-muted max-w-xl leading-relaxed">
                {isConfirmation
                  ? `Your pieces are reserved and logged with our Kala Ghoda studio. A digital confirmation has been recorded for ${order.shippingAddress.email}.`
                  : `Placed on ${formatDate(order.createdAt)} · ${totalUnits} curated piece${
                      totalUnits === 1 ? '' : 's'
                    }.`}
              </p>
            </div>
          </div>

          {isConfirmation && (
            <div className="flex flex-wrap items-center gap-2.5 lg:self-start print:hidden">
              <button
                type="button"
                onClick={handleCopyOrderNumber}
                className="inline-flex items-center gap-1.5 border border-hairline bg-ivory hover:border-charcoal px-3.5 py-2 text-[11px] uppercase tracking-[0.15em] text-charcoal transition-colors"
              >
                {copiedRef ? <Check className="w-3.5 h-3.5 text-olive" /> : <Copy className="w-3.5 h-3.5 text-muted" />}
                <span>{copiedRef ? 'Copied Reference' : 'Copy Order #'}</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 border border-hairline bg-ivory hover:border-charcoal px-3.5 py-2 text-[11px] uppercase tracking-[0.15em] text-charcoal transition-colors"
              >
                <Printer className="w-3.5 h-3.5 text-muted" />
                <span>Print Receipt</span>
              </button>
            </div>
          )}
        </div>

        {/* Clean 4-Column Reference Strip */}
        <div className="border-t border-hairline bg-linen/35 grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-hairline">
          <div className="px-6 py-4">
            <p className="text-[10px] uppercase tracking-[0.18em] text-muted">Order Number</p>
            <p className="text-sm font-medium text-charcoal mt-1 tracking-wide">{order.orderNumber}</p>
          </div>
          <div className="px-6 py-4">
            <p className="text-[10px] uppercase tracking-[0.18em] text-muted">Order Date</p>
            <p className="text-sm text-charcoal mt-1">{formatDate(order.createdAt)}</p>
          </div>
          <div className="px-6 py-4">
            <p className="text-[10px] uppercase tracking-[0.18em] text-muted">
              {isCancelled ? 'Order State' : 'Est. Studio Delivery'}
            </p>
            <p className="text-sm text-charcoal mt-1">
              {isCancelled ? 'Cancelled' : formatEstimatedDelivery(order.createdAt)}
            </p>
          </div>
          <div className="px-6 py-4">
            <p className="text-[10px] uppercase tracking-[0.18em] text-muted">Payment & Status</p>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <span
                className={`text-[10px] uppercase tracking-[0.14em] px-2 py-0.5 border font-medium ${paymentBadge.tone}`}
              >
                {paymentBadge.label}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Connected Fulfillment Stepper */}
      <section className="bg-paper border border-hairline p-6 sm:p-8 mb-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-7">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-muted">
              Fulfillment Progress
            </p>
            <h2 className="font-serif text-xl sm:text-2xl text-charcoal mt-0.5">
              {isCancelled ? 'Order Cancelled' : order.orderStatus}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {wsStatus === 'connected' && !isCancelled && (
              <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-muted border border-hairline bg-ivory px-2.5 py-1 print:hidden">
                <span className="w-1.5 h-1.5 rounded-full bg-olive animate-pulse" />
                <span>Live Updates</span>
              </span>
            )}
            <span
              className={`text-[11px] uppercase tracking-[0.16em] px-3 py-1 border font-medium ${
                isCancelled
                  ? 'border-terracotta/40 bg-terracotta/10 text-terracotta'
                  : 'border-olive/40 bg-olive/10 text-olive'
              }`}
            >
              {order.orderStatus}
            </span>
          </div>
        </div>

        {isCancelled ? (
          <div className="border border-terracotta/40 bg-terracotta/10 p-4 text-xs text-terracotta leading-relaxed">
            This order was cancelled. Any reserved garment stock has been restored to our catalogue.
          </div>
        ) : (
          <>
            {/* Desktop Horizontal Track */}
            <div className="hidden sm:block relative pt-1">
              <div className="absolute top-[19px] left-[12%] right-[12%] h-[2px] bg-hairline">
                <div
                  className="h-full bg-charcoal transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <div className="grid grid-cols-4 gap-4 relative z-10">
                {ORDER_STATUS_STEPS.map((step, idx) => {
                  const completed = currentStepIdx > idx;
                  const active = currentStepIdx === idx;
                  const meta = STEP_DETAILS[step] || { subtitle: '', icon: Check };
                  const StepIcon = meta.icon;
                  const historyEntry = historyByStatus[step];

                  return (
                    <div key={step} className="flex flex-col items-center text-center px-2">
                      <div
                        className={`w-9 h-9 flex items-center justify-center border transition-colors ${
                          completed
                            ? 'bg-charcoal border-charcoal text-paper'
                            : active
                            ? 'bg-paper border-2 border-charcoal text-charcoal shadow-sm'
                            : 'bg-ivory border-hairline text-muted/60'
                        }`}
                      >
                        {completed ? (
                          <Check className="w-4 h-4" />
                        ) : (
                          <StepIcon className="w-4 h-4" />
                        )}
                      </div>
                      <p
                        className={`mt-3 text-xs uppercase tracking-[0.12em] ${
                          completed || active
                            ? 'text-charcoal font-medium'
                            : 'text-muted'
                        }`}
                      >
                        {step}
                      </p>
                      <p className="text-[11px] text-muted mt-0.5">{meta.subtitle}</p>
                      {historyEntry?.updatedAt && (
                        <p className="text-[10px] text-olive mt-1">
                          {formatDate(historyEntry.updatedAt)}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Mobile Vertical Timeline */}
            <div className="sm:hidden space-y-4">
              {ORDER_STATUS_STEPS.map((step, idx) => {
                const completed = currentStepIdx > idx;
                const active = currentStepIdx === idx;
                const meta = STEP_DETAILS[step] || { subtitle: '', icon: Check };
                const StepIcon = meta.icon;

                return (
                  <div key={step} className="flex items-start gap-3.5">
                    <div
                      className={`w-7 h-7 flex items-center justify-center border shrink-0 mt-0.5 ${
                        completed
                          ? 'bg-charcoal border-charcoal text-paper'
                          : active
                          ? 'bg-paper border-2 border-charcoal text-charcoal'
                          : 'bg-ivory border-hairline text-muted/60'
                      }`}
                    >
                      {completed ? <Check className="w-3.5 h-3.5" /> : <StepIcon className="w-3.5 h-3.5" />}
                    </div>
                    <div className="flex-1 pb-3 border-b border-hairline last:border-b-0 last:pb-0">
                      <p
                        className={`text-xs uppercase tracking-[0.12em] ${
                          completed || active ? 'text-charcoal font-medium' : 'text-muted'
                        }`}
                      >
                        {step}
                      </p>
                      <p className="text-[11px] text-muted mt-0.5">{meta.subtitle}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </section>

      {/* Main 2-Column Manifest & Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Items Ordered + What Happens Next */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-paper border border-hairline">
            <div className="px-6 py-4 border-b border-hairline flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Package className="w-4 h-4 text-olive" />
                <h2 className="text-xs uppercase tracking-[0.18em] text-charcoal font-medium">
                  Items Ordered ({totalUnits})
                </h2>
              </div>
              <span className="text-[11px] text-muted tabular-nums">
                {order.items.length} line{order.items.length === 1 ? '' : 's'}
              </span>
            </div>

            <div className="divide-y divide-hairline">
              {order.items.map((item, idx) => {
                const productHref = item.product ? `/product/${item.product}` : '/shop';
                return (
                  <div key={idx} className="p-5 sm:p-6 flex items-start gap-4 sm:gap-5">
                    <Link
                      to={productHref}
                      className="w-20 sm:w-24 aspect-[3/4] bg-linen shrink-0 overflow-hidden group"
                    >
                      <SmartImage
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                      />
                    </Link>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3">
                        <Link
                          to={productHref}
                          className="font-serif text-lg sm:text-xl text-charcoal hover:text-olive transition-colors leading-snug"
                        >
                          {item.name}
                        </Link>
                        <p className="text-sm font-medium text-charcoal tabular-nums shrink-0">
                          {formatINR(item.price * item.quantity)}
                        </p>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                        <span>
                          Colour: <strong className="font-normal text-charcoal">{item.color}</strong>
                        </span>
                        <span>
                          Size: <strong className="font-normal text-charcoal">{item.size}</strong>
                        </span>
                        <span className="tabular-nums">
                          Qty: <strong className="font-normal text-charcoal">{item.quantity}</strong>{' '}
                          × {formatINR(item.price)}
                        </span>
                      </div>

                      <p className="text-[11px] text-muted/80 mt-2 tracking-wider">SKU: {item.sku}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* What Happens Next Strip */}
          <div className="bg-paper border border-hairline p-6 print:hidden">
            <p className="text-[11px] uppercase tracking-[0.18em] text-muted mb-4">
              Studio Dispatch Protocol
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 text-xs">
              <div className="space-y-1.5">
                <p className="text-[10px] uppercase tracking-[0.16em] text-olive font-medium">
                  01 · Garment Inspection
                </p>
                <p className="text-muted leading-relaxed">
                  Every garment is brushed, steamed, and packed in plastic-free archival tissue.
                </p>
              </div>
              <div className="space-y-1.5">
                <p className="text-[10px] uppercase tracking-[0.16em] text-olive font-medium">
                  02 · Tracked Dispatch
                </p>
                <p className="text-muted leading-relaxed">
                  Parcels ship within 24–48 studio hours with status updates reflected in your account.
                </p>
              </div>
              <div className="space-y-1.5">
                <p className="text-[10px] uppercase tracking-[0.16em] text-olive font-medium flex items-center gap-1">
                  <RotateCcw className="w-3 h-3" />
                  <span>03 · 14-Day Exchanges</span>
                </p>
                <p className="text-muted leading-relaxed">
                  Unworn pieces with intact studio tags qualify for effortless size exchanges or returns.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Shipping, Payment Breakdown & Actions */}
        <aside className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
          {/* Shipping Address */}
          <div className="bg-paper border border-hairline p-6 space-y-3 text-xs">
            <div className="flex items-center gap-2 text-charcoal font-medium uppercase tracking-[0.16em] border-b border-hairline pb-3">
              <MapPin className="w-3.5 h-3.5 text-olive" />
              <span>Dispatch Address</span>
            </div>
            <p className="text-sm font-medium text-charcoal pt-1">
              {order.shippingAddress.fullName}
            </p>
            <p className="text-muted leading-relaxed">{order.shippingAddress.street}</p>
            <p className="text-muted">
              {order.shippingAddress.city}, {order.shippingAddress.state} —{' '}
              {order.shippingAddress.pinCode}
            </p>
            <div className="pt-2 border-t border-hairline space-y-1.5 text-muted">
              <p className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-olive shrink-0" />
                <span>{order.shippingAddress.phone}</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-olive shrink-0" />
                <span className="truncate">{order.shippingAddress.email}</span>
              </p>
            </div>
          </div>

          {/* Payment Summary */}
          <div className="bg-paper border border-hairline p-6 space-y-4 text-xs tabular-nums">
            <div className="flex items-center justify-between gap-2 border-b border-hairline pb-3">
              <div className="flex items-center gap-2 text-charcoal font-medium uppercase tracking-[0.16em]">
                <CreditCard className="w-3.5 h-3.5 text-olive" />
                <span>Payment Summary</span>
              </div>
              <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 border ${paymentBadge.tone}`}>
                {order.paymentStatus}
              </span>
            </div>

            <div className="space-y-2.5">
              <div className="flex justify-between text-muted">
                <span>Subtotal ({totalUnits} items)</span>
                <span className="text-charcoal">{formatINR(order.subtotal)}</span>
              </div>
              {order.discountAmount > 0 && (
                <div className="flex justify-between text-olive">
                  <span>Promo ({order.couponCode})</span>
                  <span>-{formatINR(order.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-muted">
                <span>Shipping</span>
                <span className="text-charcoal">
                  {order.shippingAmount === 0 ? 'Complimentary' : formatINR(order.shippingAmount)}
                </span>
              </div>
              <div className="flex justify-between text-base font-semibold text-charcoal border-t border-hairline pt-3 mt-1">
                <span>{order.paymentStatus === 'paid' ? 'Total Paid' : 'Total Payable'}</span>
                <span>{formatINR(order.totalAmount)}</span>
              </div>
            </div>

            <div className="bg-ivory border border-hairline p-3 space-y-1.5">
              <div className="flex items-center gap-1.5 text-charcoal font-medium">
                <ShieldCheck className="w-3.5 h-3.5 text-olive shrink-0" />
                <span>
                  {order.paymentMethod === 'razorpay'
                    ? 'Razorpay Online Checkout'
                    : 'Cash on Delivery'}
                </span>
              </div>
              {order.razorpayPaymentId && (
                <p className="text-[11px] text-muted break-all">
                  Payment Ref: <span className="text-charcoal">{order.razorpayPaymentId}</span>
                </p>
              )}
              {order.razorpayOrderId && !order.razorpayPaymentId && (
                <p className="text-[11px] text-muted break-all">
                  Gateway Order: <span className="text-charcoal">{order.razorpayOrderId}</span>
                </p>
              )}
              {order.paymentMethod === 'cod' && order.paymentStatus === 'pending' && (
                <p className="text-[11px] text-muted">
                  Pay {formatINR(order.totalAmount)} via UPI, card, or cash upon studio courier arrival.
                </p>
              )}
            </div>
          </div>

          {/* Primary Actions */}
          <div className="space-y-3 print:hidden">
            <Link
              to="/shop"
              className="w-full inline-flex items-center justify-center gap-2 bg-charcoal text-paper py-4 px-6 text-xs uppercase tracking-[0.18em] hover:bg-olive transition-colors"
            >
              <span>Continue Shopping</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              to="/account?tab=orders"
              className="w-full inline-flex items-center justify-center border border-charcoal bg-paper text-charcoal py-3.5 px-6 text-xs uppercase tracking-[0.16em] hover:bg-linen transition-colors"
            >
              View All Orders
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default OrderDetailPage;
