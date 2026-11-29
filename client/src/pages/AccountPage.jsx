import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  LogOut,
  Package,
  Heart,
  User as UserIcon,
  MapPin,
  Plus,
  Trash2,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';
import { authService } from '../services/authService';
import { orderService } from '../services/orderService';
import { logoutUser, setUser, setUserAddresses } from '../store/authSlice';
import { showToast } from '../store/uiSlice';
import ProductCard from '../components/product/ProductCard';
import Spinner from '../components/common/Spinner';
import AtelierLoader from '../components/common/AtelierLoader';
import { useOrderRealtime } from '../hooks/useOrderRealtime';
import { formatDate, formatINR } from '../utils/format';

const AccountPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'profile';

  const { user } = useSelector((state) => state.auth);
  const wishlistItems = useSelector((state) => state.wishlist.items);

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addressForm, setAddressForm] = useState({
    label: 'Home',
    fullName: user?.name || '',
    phone: user?.phone || '',
    email: user?.email || '',
    street: '',
    city: '',
    state: '',
    pinCode: '',
    isDefault: true,
  });

  useEffect(() => {
    if (user) {
      setProfileForm({ name: user.name || '', phone: user.phone || '' });
    }
  }, [user]);

  useEffect(() => {
    if (activeTab === 'orders') {
      let mounted = true;
      setOrdersLoading(true);
      orderService
        .getMyOrders()
        .then((res) => {
          if (mounted) setOrders(res.orders || []);
        })
        .catch(() => {})
        .finally(() => {
          if (mounted) setOrdersLoading(false);
        });
      return () => {
        mounted = false;
      };
    }
  }, [activeTab]);

  const { status: wsStatus } = useOrderRealtime({
    enabled: Boolean(user),
    onOrderEvent: ({ type, order: updated }) => {
      if (!updated?._id) return;
      setOrders((prev) => {
        const idx = prev.findIndex((o) => String(o._id) === String(updated._id));
        if (idx === -1) {
          return type === 'order:created' ? [updated, ...prev] : prev;
        }
        const next = [...prev];
        next[idx] = updated;
        return next;
      });
      if (type === 'order:status_updated') {
        dispatch(
          showToast({
            message: `Order ${updated.orderNumber} updated to ${updated.orderStatus}`,
            type: updated.orderStatus === 'Cancelled' ? 'error' : 'success',
          })
        );
      }
    },
  });

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      setSavingProfile(true);
      const data = await authService.updateProfile(profileForm);
      dispatch(setUser(data.user));
      dispatch(showToast({ message: 'Profile details updated.', type: 'success' }));
    } catch (err) {
      dispatch(showToast({ message: err.message, type: 'error' }));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      const data = await authService.addAddress(addressForm);
      dispatch(setUserAddresses(data.addresses));
      setShowAddressForm(false);
      setAddressForm({
        label: 'Home',
        fullName: user?.name || '',
        phone: user?.phone || '',
        email: user?.email || '',
        street: '',
        city: '',
        state: '',
        pinCode: '',
        isDefault: false,
      });
      dispatch(showToast({ message: 'Shipping address saved.', type: 'success' }));
    } catch (err) {
      dispatch(showToast({ message: err.message, type: 'error' }));
    }
  };

  const handleDeleteAddress = async (id) => {
    try {
      const data = await authService.deleteAddress(id);
      dispatch(setUserAddresses(data.addresses));
      dispatch(showToast({ message: 'Address removed.', type: 'info' }));
    } catch (err) {
      dispatch(showToast({ message: err.message, type: 'error' }));
    }
  };

  const handleLogout = () => {
    dispatch(logoutUser());
    dispatch(showToast({ message: 'Signed out successfully.', type: 'info' }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      {/* Header */}
      <div className="border-b border-hairline pb-6 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-olive mb-1.5">
            Client Account
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-charcoal">
            Welcome, {user?.name}
          </h1>
          <p className="text-xs text-muted mt-1">{user?.email}</p>
        </div>

        <div className="flex items-center gap-3">
          {user?.role === 'admin' && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-olive text-olive text-xs uppercase tracking-[0.14em] hover:bg-olive hover:text-paper transition-colors"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Admin Dashboard</span>
            </Link>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-hairline bg-paper text-xs uppercase tracking-[0.14em] text-charcoal hover:border-charcoal"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-hairline pb-4 mb-8">
        {[
          { key: 'profile', label: 'Profile & Addresses', icon: UserIcon },
          { key: 'orders', label: 'Order History', icon: Package },
          { key: 'wishlist', label: `Wishlist (${wishlistItems.length})`, icon: Heart },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setSearchParams({ tab: tab.key })}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs uppercase tracking-[0.14em] border transition-colors ${
                active
                  ? 'bg-charcoal text-paper border-charcoal'
                  : 'bg-paper text-charcoal border-hairline hover:border-charcoal'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Profile Details */}
          <div className="lg:col-span-5 bg-paper border border-hairline p-6">
            <h2 className="font-serif text-2xl text-charcoal mb-4">Profile Details</h2>
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-[0.14em] text-muted mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  className="w-full bg-ivory border border-hairline px-3.5 py-2.5 text-sm text-charcoal focus:outline-none focus:border-charcoal"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.14em] text-muted mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  disabled
                  value={user?.email || ''}
                  className="w-full bg-linen border border-hairline px-3.5 py-2.5 text-sm text-muted"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.14em] text-muted mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  className="w-full bg-ivory border border-hairline px-3.5 py-2.5 text-sm text-charcoal focus:outline-none focus:border-charcoal"
                />
              </div>
              <button
                type="submit"
                disabled={savingProfile}
                className="inline-flex items-center justify-center gap-2 bg-charcoal text-paper px-6 py-3 text-xs uppercase tracking-[0.16em] hover:bg-olive transition-colors disabled:opacity-50"
              >
                {savingProfile && <Spinner size="xs" />}
                <span>{savingProfile ? 'Saving...' : 'Save Changes'}</span>
              </button>
            </form>
          </div>

          {/* Saved Addresses */}
          <div className="lg:col-span-7 bg-paper border border-hairline p-6">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-olive" />
                <h2 className="font-serif text-2xl text-charcoal">Saved Addresses</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowAddressForm(!showAddressForm)}
                className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] border border-charcoal px-3 py-1.5 hover:bg-linen"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{showAddressForm ? 'Cancel' : 'Add Address'}</span>
              </button>
            </div>

            {showAddressForm && (
              <form
                onSubmit={handleAddAddress}
                className="mb-6 p-4 bg-ivory border border-hairline grid grid-cols-1 sm:grid-cols-2 gap-3"
              >
                <input
                  type="text"
                  placeholder="Label (Home / Studio)"
                  value={addressForm.label}
                  onChange={(e) => setAddressForm({ ...addressForm, label: e.target.value })}
                  className="bg-paper border border-hairline px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  required
                  placeholder="Recipient Full Name"
                  value={addressForm.fullName}
                  onChange={(e) => setAddressForm({ ...addressForm, fullName: e.target.value })}
                  className="bg-paper border border-hairline px-3 py-2 text-xs"
                />
                <input
                  type="tel"
                  required
                  placeholder="Phone (10 digits)"
                  value={addressForm.phone}
                  onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                  className="bg-paper border border-hairline px-3 py-2 text-xs"
                />
                <input
                  type="email"
                  required
                  placeholder="Email"
                  value={addressForm.email}
                  onChange={(e) => setAddressForm({ ...addressForm, email: e.target.value })}
                  className="bg-paper border border-hairline px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  required
                  placeholder="House / Street Address"
                  value={addressForm.street}
                  onChange={(e) => setAddressForm({ ...addressForm, street: e.target.value })}
                  className="sm:col-span-2 bg-paper border border-hairline px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  required
                  placeholder="City"
                  value={addressForm.city}
                  onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                  className="bg-paper border border-hairline px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  required
                  placeholder="State"
                  value={addressForm.state}
                  onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                  className="bg-paper border border-hairline px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  required
                  placeholder="6-digit PIN Code"
                  value={addressForm.pinCode}
                  onChange={(e) => setAddressForm({ ...addressForm, pinCode: e.target.value })}
                  className="bg-paper border border-hairline px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="bg-charcoal text-paper py-2 text-xs uppercase tracking-[0.16em]"
                >
                  Save Address
                </button>
              </form>
            )}

            {!user?.addresses?.length ? (
              <p className="text-sm text-muted">
                No saved shipping addresses yet. Add one here or during checkout.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {user.addresses.map((addr) => (
                  <div
                    key={addr._id}
                    className="border border-hairline bg-ivory p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="uppercase tracking-[0.14em] font-semibold text-olive">
                          {addr.label}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDeleteAddress(addr._id)}
                          aria-label="Delete address"
                          className="text-muted hover:text-terracotta"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="font-medium text-charcoal text-sm">{addr.fullName}</p>
                      <p className="text-muted">{addr.street}</p>
                      <p className="text-muted">
                        {addr.city}, {addr.state} — {addr.pinCode}
                      </p>
                      <p className="text-muted">{addr.phone}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="space-y-4">
          {!ordersLoading && orders.length > 0 && wsStatus === 'connected' && (
            <div className="flex items-center justify-end">
              <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-muted border border-hairline bg-paper px-2.5 py-1">
                <span className="w-1.5 h-1.5 rounded-full bg-olive animate-pulse" />
                <span>Live Order Updates</span>
              </span>
            </div>
          )}
          {ordersLoading ? (
            <AtelierLoader
              label="Loading orders"
              showWordmark={false}
              minHeight="min-h-[240px]"
              className="bg-paper border border-hairline"
            />
          ) : orders.length === 0 ? (
            <div className="bg-paper border border-hairline p-10 text-center">
              <p className="font-serif text-2xl text-charcoal mb-2">No orders placed yet</p>
              <p className="text-sm text-muted mb-5">
                When you complete a purchase, your tracking status and receipt will appear here.
              </p>
              <Link
                to="/shop"
                className="inline-block bg-charcoal text-paper px-6 py-3 text-xs uppercase tracking-[0.16em]"
              >
                Explore Collection
              </Link>
            </div>
          ) : (
            <div className="bg-paper border border-hairline divide-y divide-hairline">
              {orders.map((order) => (
                <div
                  key={order._id}
                  className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <p className="text-xs font-semibold tracking-wider text-charcoal">
                      {order.orderNumber}
                    </p>
                    <p className="text-xs text-muted">
                      Placed on {formatDate(order.createdAt)} · {order.items.length} item
                      {order.items.length === 1 ? '' : 's'}
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <span className="text-[11px] uppercase tracking-wider px-2 py-0.5 bg-linen text-charcoal">
                        {order.orderStatus}
                      </span>
                      <span
                        className={`text-[11px] uppercase tracking-wider px-2 py-0.5 ${
                          order.paymentStatus === 'paid'
                            ? 'bg-olive/15 text-olive'
                            : order.paymentStatus === 'failed'
                            ? 'bg-terracotta/15 text-terracotta'
                            : 'bg-linen text-muted'
                        }`}
                      >
                        Payment: {order.paymentStatus} ({order.paymentMethod.toUpperCase()})
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-6">
                    <div className="text-left sm:text-right tabular-nums">
                      <p className="text-xs text-muted">Total</p>
                      <p className="text-base font-semibold text-charcoal">
                        {formatINR(order.totalAmount)}
                      </p>
                    </div>
                    <Link
                      to={`/orders/${order._id}`}
                      className="inline-flex items-center gap-1.5 border border-charcoal px-4 py-2 text-xs uppercase tracking-[0.14em] hover:bg-charcoal hover:text-paper transition-colors"
                    >
                      <span>Details</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'wishlist' && (
        <div>
          {wishlistItems.length === 0 ? (
            <div className="bg-paper border border-hairline p-10 text-center">
              <p className="font-serif text-2xl text-charcoal mb-2">Your wishlist is empty</p>
              <p className="text-sm text-muted mb-5">
                Tap the heart icon on any piece to save it here for later.
              </p>
              <Link
                to="/shop"
                className="inline-block bg-charcoal text-paper px-6 py-3 text-xs uppercase tracking-[0.16em]"
              >
                Discover Pieces
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6">
              {wishlistItems.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AccountPage;
