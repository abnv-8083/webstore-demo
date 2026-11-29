import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { X, ArrowRight, ShieldCheck, Heart, ShoppingBag, User } from 'lucide-react';
import { setMobileMenuOpen, setCartDrawerOpen } from '../../store/uiSlice';
import BrandLogo from '../common/BrandLogo';

const DRAWER_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Shop All', to: '/shop' },
  { label: "Men's Collection", to: '/shop?gender=Men' },
  { label: "Women's Collection", to: '/shop?gender=Women' },
  { label: 'New Arrivals', to: '/shop?newArrivals=true' },
  { label: 'Everyday Essentials', to: '/shop?collection=Everyday%20Essentials' },
  { label: 'About Atelier 09', to: '/about' },
];

const MobileDrawer = () => {
  const dispatch = useDispatch();
  const isOpen = useSelector((state) => state.ui.isMobileMenuOpen);
  const { user } = useSelector((state) => state.auth);
  const wishlistCount = useSelector((state) => state.wishlist.items.length);

  if (!isOpen) return null;

  const close = () => dispatch(setMobileMenuOpen(false));

  return (
    <div className="fixed inset-0 z-50 lg:hidden flex">
      <div
        className="fixed inset-0 bg-charcoal/50 backdrop-blur-[2px]"
        onClick={close}
        aria-hidden="true"
      />
      <aside className="relative w-full max-w-xs bg-ivory h-full shadow-2xl flex flex-col justify-between z-10 border-r border-hairline">
        <div>
          <div className="px-6 h-16 border-b border-hairline flex items-center justify-between">
            <BrandLogo size="sm" to="/" />
            <button
              type="button"
              onClick={close}
              aria-label="Close menu"
              className="p-2 -mr-2 text-charcoal hover:text-olive"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="px-6 py-6 flex flex-col divide-y divide-hairline">
            {DRAWER_LINKS.map((link) => (
              <Link
                key={link.label}
                to={link.to}
                onClick={close}
                className="py-3.5 flex items-center justify-between text-sm tracking-[0.12em] uppercase text-charcoal hover:text-olive transition-colors"
              >
                <span>{link.label}</span>
                <ArrowRight className="w-4 h-4 text-muted" />
              </Link>
            ))}
          </nav>
        </div>

        <div className="p-6 border-t border-hairline bg-paper space-y-3">
          {user?.role === 'admin' && (
            <Link
              to="/admin"
              onClick={close}
              className="flex items-center gap-2.5 text-xs uppercase tracking-[0.14em] text-olive font-medium py-1.5"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Admin Studio Dashboard</span>
            </Link>
          )}
          <Link
            to={user ? '/account' : '/login'}
            onClick={close}
            className="flex items-center gap-2.5 text-xs uppercase tracking-[0.14em] text-charcoal py-1.5"
          >
            <User className="w-4 h-4" />
            <span>{user ? `Account (${user.name.split(' ')[0]})` : 'Sign In / Register'}</span>
          </Link>
          <Link
            to="/account?tab=wishlist"
            onClick={close}
            className="flex items-center gap-2.5 text-xs uppercase tracking-[0.14em] text-charcoal py-1.5"
          >
            <Heart className="w-4 h-4" />
            <span>Wishlist ({wishlistCount})</span>
          </Link>
          <button
            type="button"
            onClick={() => {
              close();
              dispatch(setCartDrawerOpen(true));
            }}
            className="w-full flex items-center justify-center gap-2 bg-charcoal text-paper py-3 text-xs uppercase tracking-[0.18em] mt-2"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Open Shopping Bag</span>
          </button>
        </div>
      </aside>
    </div>
  );
};

export default MobileDrawer;
