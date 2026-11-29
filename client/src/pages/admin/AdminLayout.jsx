import { Link, NavLink, Outlet } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  Settings,
  ArrowLeft,
  LogOut,
} from 'lucide-react';
import BrandLogo from '../../components/common/BrandLogo';
import { logoutUser } from '../../store/authSlice';

const ADMIN_NAV = [
  { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Products', to: '/admin/products', icon: ShoppingBag },
  { label: 'Orders', to: '/admin/orders', icon: Package },
  { label: 'Customers', to: '/admin/customers', icon: Users },
  { label: 'Settings', to: '/admin/settings', icon: Settings },
];

const AdminLayout = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  return (
    <div className="min-h-screen bg-ivory flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto bg-charcoal text-ivory shrink-0 flex flex-col justify-between">
        <div>
          <div className="px-6 py-5 border-b border-ivory/15 flex items-center justify-between lg:block">
            <BrandLogo variant="light" size="sm" to="/" />
            <p className="text-[10px] uppercase tracking-[0.2em] text-ivory/60 mt-1.5">
              Atelier Admin Studio
            </p>
          </div>

          <nav className="p-4 flex lg:flex-col gap-1.5 overflow-x-auto">
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-2.5 text-xs uppercase tracking-[0.14em] transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-olive text-paper font-medium'
                        : 'text-ivory/75 hover:bg-ivory/10 hover:text-paper'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="px-4 py-3 lg:p-5 border-t border-ivory/15 flex items-center justify-between lg:block lg:space-y-3 text-xs">
          <div className="hidden lg:block">
            <p className="text-paper font-medium truncate">{user?.name}</p>
            <p className="text-ivory/55 truncate">{user?.email}</p>
          </div>
          <div className="flex lg:flex-col gap-4 lg:gap-2">
            <Link
              to="/"
              className="flex items-center gap-2 text-ivory/80 hover:text-paper py-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Storefront</span>
            </Link>
            <button
              type="button"
              onClick={() => dispatch(logoutUser())}
              className="flex items-center gap-2 text-ivory/80 hover:text-paper py-1"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 sm:p-8 lg:p-10">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
