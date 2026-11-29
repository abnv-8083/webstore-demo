import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Eye, X } from 'lucide-react';
import { adminService } from '../../services/adminService';
import AdminSkeleton from '../../components/common/AdminSkeleton';
import { useOrderRealtime } from '../../hooks/useOrderRealtime';
import { showToast } from '../../store/uiSlice';
import { formatDate, formatINR } from '../../utils/format';

const AdminOrdersPage = () => {
  const dispatch = useDispatch();
  const [orders, setOrders] = useState([]);
  const [statuses, setStatuses] = useState([
    'Order placed',
    'Processing',
    'Shipped',
    'Delivered',
    'Cancelled',
  ]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const data = await adminService.getAllOrders({ status: statusFilter });
      setOrders(data.orders || []);
      if (data.statuses) setStatuses(data.statuses);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [statusFilter]);

  const { status: wsStatus } = useOrderRealtime({
    enabled: true,
    onOrderEvent: ({ type, order: updated }) => {
      if (!updated?._id) return;
      setOrders((prev) => {
        const exists = prev.some((o) => String(o._id) === String(updated._id));
        const matchesFilter = statusFilter === 'All' || updated.orderStatus === statusFilter;
        if (!exists) {
          return type === 'order:created' && matchesFilter ? [updated, ...prev] : prev;
        }
        if (!matchesFilter) {
          return prev.filter((o) => String(o._id) !== String(updated._id));
        }
        return prev.map((o) => (String(o._id) === String(updated._id) ? updated : o));
      });
      setSelectedOrder((prev) =>
        prev && String(prev._id) === String(updated._id) ? updated : prev
      );
    },
  });

  const handleUpdateOrder = async (orderId, updates) => {
    try {
      const res = await adminService.updateOrderStatus(orderId, updates);
      setOrders((prev) => prev.map((o) => (o._id === orderId ? res.order : o)));
      if (selectedOrder?._id === orderId) setSelectedOrder(res.order);
      dispatch(showToast({ message: `Order ${res.order.orderNumber} updated.`, type: 'success' }));
    } catch (err) {
      dispatch(showToast({ message: err.message, type: 'error' }));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-5">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-olive mb-1">Fulfillment</p>
          <h1 className="font-serif text-3xl sm:text-4xl text-charcoal">
            Orders ({orders.length})
          </h1>
        </div>
        <div className="flex items-center gap-3">
          {wsStatus === 'connected' && (
            <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-muted border border-hairline bg-paper px-2.5 py-2">
              <span className="w-1.5 h-1.5 rounded-full bg-olive animate-pulse" />
              <span>Live Sync</span>
            </span>
          )}
          <select
            value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-paper border border-hairline px-3.5 py-2 text-xs text-charcoal"
        >
          <option value="All">Status: All Orders</option>
          {statuses.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        </div>
      </div>

      {loading ? (
        <AdminSkeleton variant="table" rows={6} />
      ) : (
        <div className="bg-paper border border-hairline overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-linen border-b border-hairline text-muted uppercase tracking-[0.14em]">
              <tr>
                <th className="p-4">Order #</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Date</th>
                <th className="p-4">Method / Payment</th>
                <th className="p-4">Order Status</th>
                <th className="p-4 text-right">Total</th>
                <th className="p-4 text-right">View</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {orders.map((order) => (
                <tr key={order._id} className="hover:bg-ivory/60">
                  <td className="p-4 font-medium text-charcoal">{order.orderNumber}</td>
                  <td className="p-4">
                    <p className="text-charcoal font-medium">
                      {order.user?.name || order.shippingAddress?.fullName}
                    </p>
                    <p className="text-muted">{order.shippingAddress?.city}</p>
                  </td>
                  <td className="p-4 text-muted">{formatDate(order.createdAt)}</td>
                  <td className="p-4">
                    <span className="uppercase text-[10px] tracking-wider block text-muted">
                      {order.paymentMethod}
                    </span>
                    <span
                      className={`inline-block mt-0.5 uppercase px-2 py-0.5 text-[10px] ${
                        order.paymentStatus === 'paid'
                          ? 'bg-olive/15 text-olive'
                          : order.paymentStatus === 'failed'
                          ? 'bg-terracotta/15 text-terracotta'
                          : 'bg-linen text-charcoal'
                      }`}
                    >
                      {order.paymentStatus}
                    </span>
                  </td>
                  <td className="p-4">
                    <select
                      value={order.orderStatus}
                      onChange={(e) =>
                        handleUpdateOrder(order._id, { orderStatus: e.target.value })
                      }
                      aria-label={`Update status for ${order.orderNumber}`}
                      className="bg-ivory border border-hairline px-2.5 py-1.5 text-xs"
                    >
                      {statuses.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="p-4 text-right font-medium tabular-nums">
                    {formatINR(order.totalAmount)}
                  </td>
                  <td className="p-4 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedOrder(order)}
                      aria-label={`Inspect order ${order.orderNumber}`}
                      className="p-1.5 border border-hairline hover:border-charcoal text-charcoal"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-charcoal/55"
            onClick={() => setSelectedOrder(null)}
          />
          <div className="relative bg-paper border border-hairline max-w-2xl w-full max-h-[90vh] overflow-y-auto z-10 p-6 sm:p-8 shadow-2xl space-y-5 text-xs">
            <div className="flex items-center justify-between border-b border-hairline pb-4">
              <div>
                <p className="uppercase tracking-[0.16em] text-muted">Order Details</p>
                <h2 className="font-serif text-2xl text-charcoal">{selectedOrder.orderNumber}</h2>
              </div>
              <button type="button" onClick={() => setSelectedOrder(null)}>
                <X className="w-5 h-5 text-muted hover:text-charcoal" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-ivory border border-hairline p-4">
              <div>
                <p className="uppercase tracking-wider text-muted mb-1">Shipping To</p>
                <p className="font-medium text-charcoal text-sm">
                  {selectedOrder.shippingAddress.fullName}
                </p>
                <p className="text-muted">{selectedOrder.shippingAddress.street}</p>
                <p className="text-muted">
                  {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state} —{' '}
                  {selectedOrder.shippingAddress.pinCode}
                </p>
                <p className="text-muted mt-1">{selectedOrder.shippingAddress.phone}</p>
              </div>

              <div className="space-y-2">
                <p className="uppercase tracking-wider text-muted">Payment Controls</p>
                <p>
                  Method:{' '}
                  <strong className="uppercase">{selectedOrder.paymentMethod}</strong> · Current:{' '}
                  <strong className="uppercase">{selectedOrder.paymentStatus}</strong>
                </p>
                {selectedOrder.razorpayPaymentId && (
                  <p className="text-muted">Razorpay Payment ID: {selectedOrder.razorpayPaymentId}</p>
                )}
                {selectedOrder.paymentMethod === 'cod' && selectedOrder.paymentStatus !== 'paid' && (
                  <button
                    type="button"
                    onClick={() =>
                      handleUpdateOrder(selectedOrder._id, {
                        paymentStatus: 'paid',
                        note: 'COD amount marked collected by admin',
                      })
                    }
                    className="px-3 py-1.5 bg-olive text-paper uppercase tracking-wider"
                  >
                    Mark COD Collected (Paid)
                  </button>
                )}
              </div>
            </div>

            <div className="divide-y divide-hairline border border-hairline">
              {selectedOrder.items.map((item, i) => (
                <div key={i} className="p-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-medium text-charcoal text-sm">{item.name}</p>
                    <p className="text-muted">
                      Size {item.size} · {item.color} · Qty {item.quantity} · SKU {item.sku}
                    </p>
                  </div>
                  <p className="font-medium tabular-nums">{formatINR(item.price * item.quantity)}</p>
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center border-t border-hairline pt-3 text-sm font-semibold">
              <span>Order Total</span>
              <span className="tabular-nums">{formatINR(selectedOrder.totalAmount)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrdersPage;
