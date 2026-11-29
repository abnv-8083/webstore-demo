import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { IndianRupee, Package, ShoppingBag, Users, AlertTriangle } from 'lucide-react';
import { adminService } from '../../services/adminService';
import AdminSkeleton from '../../components/common/AdminSkeleton';
import { formatDate, formatINR } from '../../utils/format';

const AdminOverviewPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService
      .getStats()
      .then((res) => setData(res))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <AdminSkeleton variant="overview" />;
  }

  const stats = data?.stats || {};
  const cards = [
    {
      label: 'Confirmed Paid Revenue',
      value: formatINR(stats.totalRevenue || 0),
      sub: `${stats.paidOrdersCount || 0} verified paid orders`,
      icon: IndianRupee,
    },
    {
      label: 'Total Orders',
      value: stats.totalOrders ?? 0,
      sub: 'All statuses combined',
      icon: Package,
    },
    {
      label: 'Registered Customers',
      value: stats.totalCustomers ?? 0,
      sub: 'Active storefront accounts',
      icon: Users,
    },
    {
      label: 'Catalogue Products',
      value: stats.totalProducts ?? 0,
      sub: 'Across 8 garment categories',
      icon: ShoppingBag,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-5">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-olive mb-1">
            Executive Overview
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-charcoal">
            Atelier Operations
          </h1>
        </div>
        <Link
          to="/admin/products"
          className="bg-charcoal text-paper px-5 py-2.5 text-xs uppercase tracking-[0.16em] hover:bg-olive transition-colors"
        >
          Manage Catalogue
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="bg-paper border border-hairline p-6">
              <div className="flex items-center justify-between text-muted mb-3">
                <span className="text-[11px] uppercase tracking-[0.16em]">{card.label}</span>
                <Icon className="w-4 h-4 text-olive" />
              </div>
              <p className="font-serif text-3xl text-charcoal tabular-nums">{card.value}</p>
              <p className="text-xs text-muted mt-1">{card.sub}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        {/* Recent Orders */}
        <div className="xl:col-span-8 bg-paper border border-hairline p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-2xl text-charcoal">Recent Orders</h2>
            <Link
              to="/admin/orders"
              className="text-xs uppercase tracking-[0.14em] text-olive hover:underline"
            >
              View All
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-hairline text-muted uppercase tracking-[0.14em]">
                <tr>
                  <th className="py-2.5 pr-4">Order</th>
                  <th className="py-2.5 pr-4">Customer</th>
                  <th className="py-2.5 pr-4">Date</th>
                  <th className="py-2.5 pr-4">Payment</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {(data?.recentOrders || []).map((order) => (
                  <tr key={order._id}>
                    <td className="py-3 pr-4 font-medium text-charcoal">{order.orderNumber}</td>
                    <td className="py-3 pr-4 text-muted">
                      {order.user?.name || order.shippingAddress?.fullName}
                    </td>
                    <td className="py-3 pr-4 text-muted">{formatDate(order.createdAt)}</td>
                    <td className="py-3 pr-4">
                      <span
                        className={`uppercase px-2 py-0.5 text-[10px] ${
                          order.paymentStatus === 'paid'
                            ? 'bg-olive/15 text-olive'
                            : order.paymentStatus === 'failed'
                            ? 'bg-terracotta/15 text-terracotta'
                            : 'bg-linen text-muted'
                        }`}
                      >
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-charcoal">{order.orderStatus}</td>
                    <td className="py-3 text-right font-medium tabular-nums">
                      {formatINR(order.totalAmount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock Alert */}
        <div className="xl:col-span-4 bg-paper border border-hairline p-6">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="w-4 h-4 text-terracotta" />
            <h2 className="font-serif text-2xl text-charcoal">Low Stock Watch</h2>
          </div>
          {!data?.lowStockProducts?.length ? (
            <p className="text-xs text-muted">All catalogue pieces are well stocked.</p>
          ) : (
            <div className="divide-y divide-hairline text-xs">
              {data.lowStockProducts.map((p) => (
                <div key={p._id} className="py-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-medium text-charcoal truncate">{p.name}</p>
                    <p className="text-muted">{p.sku}</p>
                  </div>
                  <span className="px-2 py-0.5 bg-terracotta/10 text-terracotta font-medium shrink-0">
                    {p.stock} left
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminOverviewPage;
