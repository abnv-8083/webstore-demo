import { useEffect, useState } from 'react';
import { adminService } from '../../services/adminService';
import AdminSkeleton from '../../components/common/AdminSkeleton';
import { formatDate, formatINR } from '../../utils/format';

const AdminCustomersPage = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService
      .getAllCustomers()
      .then((res) => setCustomers(res.customers || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="border-b border-hairline pb-5">
        <p className="text-[11px] uppercase tracking-[0.2em] text-olive mb-1">Clientele</p>
        <h1 className="font-serif text-3xl sm:text-4xl text-charcoal">
          Registered Customers ({customers.length})
        </h1>
      </div>

      {loading ? (
        <AdminSkeleton variant="table" rows={6} />
      ) : (
        <div className="bg-paper border border-hairline overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-linen border-b border-hairline text-muted uppercase tracking-[0.14em]">
              <tr>
                <th className="p-4">Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">Phone</th>
                <th className="p-4">Joined</th>
                <th className="p-4 text-right">Orders</th>
                <th className="p-4 text-right">Paid Spend</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {customers.map((c) => (
                <tr key={c._id} className="hover:bg-ivory/60">
                  <td className="p-4 font-medium text-charcoal text-sm">{c.name}</td>
                  <td className="p-4 text-muted">{c.email}</td>
                  <td className="p-4 text-muted">{c.phone}</td>
                  <td className="p-4 text-muted">{formatDate(c.createdAt)}</td>
                  <td className="p-4 text-right tabular-nums">{c.ordersCount}</td>
                  <td className="p-4 text-right font-medium tabular-nums">
                    {formatINR(c.totalSpent)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminCustomersPage;
