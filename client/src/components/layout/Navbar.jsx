import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Search, User, Heart, ShoppingBag, Menu, ShieldCheck } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import {
  setCartDrawerOpen,
  setMobileMenuOpen,
  setSearchOpen,
} from '../../store/uiSlice';
import { computeCartTotals } from '../../store/cartSlice';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/shop' },
  { label: 'Men', to: '/shop?gender=Men' },
  { label: 'Women', to: '/shop?gender=Women' },
  { label: 'New Arrivals', to: '/shop?newArrivals=true' },
  { label: 'About', to: '/about' },
];

const Navbar = () => {
  const dispatch = useDispatch();
  const [scrolled, setScrolled] = useState(false);

  const { user } = useSelector((state) => state.auth);
  const cartItems = useSelector((state) => state.cart.items);
  const wishlistItems = useSelector((state) => state.wishlist.items);
  const { totalCount } = computeCartTotals(cartItems, null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-300 border-b print:hidden ${
        scrolled
          ? 'bg-paper/95 backdrop-blur-md border-hairline shadow-sm'
          : 'bg-ivory/95 backdrop-blur-sm border-hairline/70'
      }`}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-2 sm:gap-4">
        {/* Mobile menu trigger */}
        <div className="flex items-center lg:hidden">
          <button
            type="button"
            onClick={() => dispatch(setMobileMenuOpen(true))}
            aria-label="Open navigation menu"
            className="p-1.5 -ml-1 text-charcoal hover:text-olive transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>

        {/* Wordmark */}
        <div className="shrink-0">
          <BrandLogo />
        </div>

        {/* Desktop navigation */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-7">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.label}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `text-xs uppercase tracking-[0.16em] transition-colors py-1 border-b ${
                  isActive && item.to === '/'
                    ? 'text-charcoal border-charcoal font-medium'
                    : 'text-muted hover:text-charcoal border-transparent'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Utility Icons */}
        <div className="flex items-center gap-0.5 sm:gap-2.5">
          {user?.role === 'admin' && (
            <Link
              to="/admin"
              title="Admin Dashboard"
              className="hidden sm:inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] px-2.5 py-1.5 border border-olive/40 text-olive hover:bg-olive hover:text-paper transition-colors mr-1"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin</span>
            </Link>
          )}

          <button
            type="button"
            onClick={() => dispatch(setSearchOpen(true))}
            aria-label="Search products"
            className="p-1.5 sm:p-2 text-charcoal hover:text-olive transition-colors"
          >
            <Search className="w-[18px] h-[18px]" strokeWidth={1.6} />
          </button>

          <Link
            to={user ? '/account' : '/login'}
            aria-label={user ? 'My Account' : 'Sign In'}
            className="p-1.5 sm:p-2 text-charcoal hover:text-olive transition-colors relative"
          >
            <User className="w-[18px] h-[18px]" strokeWidth={1.6} />
            {user && (
              <span
                title={`Signed in as ${user.name}`}
                className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-olive"
              />
            )}
          </Link>

          <Link
            to="/account?tab=wishlist"
            aria-label="Wishlist"
            className="p-1.5 sm:p-2 text-charcoal hover:text-olive transition-colors relative"
          >
            <Heart className="w-[18px] h-[18px]" strokeWidth={1.6} />
            {wishlistItems.length > 0 && (
              <span className="absolute top-0.5 right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-olive text-paper text-[10px] font-medium flex items-center justify-center tabular-nums">
                {wishlistItems.length}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => dispatch(setCartDrawerOpen(true))}
            aria-label="Shopping Bag"
            className="p-1.5 sm:p-2 text-charcoal hover:text-olive transition-colors relative inline-flex items-center gap-1"
          >
            <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.6} />
            <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-charcoal text-paper text-[10px] font-medium flex items-center justify-center tabular-nums">
              {totalCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
