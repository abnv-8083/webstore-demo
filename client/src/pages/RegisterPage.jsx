import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { clearAuthError, registerUser } from '../store/authSlice';
import { showToast } from '../store/uiSlice';
import Spinner from '../components/common/Spinner';

const RegisterPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/account';

  const { user, loading, error } = useSelector((state) => state.auth);
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    if (user) {
      navigate(redirect, { replace: true });
    }
  }, [user, navigate, redirect]);

  useEffect(() => {
    return () => {
      dispatch(clearAuthError());
    };
  }, [dispatch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    if (form.password.length < 6) {
      setLocalError('Password must be at least 6 characters.');
      return;
    }
    const res = await dispatch(registerUser(form));
    if (res.meta.requestStatus === 'fulfilled') {
      dispatch(showToast({ message: 'Account created. Welcome to ATELIER 09.', type: 'success' }));
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14 sm:py-20">
      <div className="bg-paper border border-hairline p-7 sm:p-10">
        <p className="text-[11px] uppercase tracking-[0.2em] text-olive mb-2">
          ATELIER 09 · Membership
        </p>
        <h1 className="font-serif text-3xl text-charcoal mb-2">Create Account</h1>
        <p className="text-xs text-muted mb-7 leading-relaxed">
          Save your shipping details, curate your wishlist, and track every order.
        </p>

        {(localError || error) && (
          <div className="mb-5 bg-terracotta/10 border border-terracotta/35 px-3.5 py-2.5 text-xs text-terracotta">
            {localError || error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs uppercase tracking-[0.14em] text-muted mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Aarav Sharma"
              className="w-full bg-ivory border border-hairline px-3.5 py-3 text-sm text-charcoal focus:outline-none focus:border-charcoal"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-[0.14em] text-muted mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="name@example.com"
              className="w-full bg-ivory border border-hairline px-3.5 py-3 text-sm text-charcoal focus:outline-none focus:border-charcoal"
            />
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
              className="w-full bg-ivory border border-hairline px-3.5 py-3 text-sm text-charcoal focus:outline-none focus:border-charcoal"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-[0.14em] text-muted mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Minimum 6 characters"
              className="w-full bg-ivory border border-hairline px-3.5 py-3 text-sm text-charcoal focus:outline-none focus:border-charcoal"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 bg-charcoal text-paper py-3.5 text-xs uppercase tracking-[0.18em] hover:bg-olive transition-colors disabled:opacity-50 mt-2"
          >
            {loading && <Spinner size="xs" />}
            <span>{loading ? 'Creating Account...' : 'Create Account'}</span>
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-hairline text-center text-xs text-muted">
          Already have an account?{' '}
          <Link
            to={`/login${redirect !== '/account' ? `?redirect=${encodeURIComponent(redirect)}` : ''}`}
            className="text-charcoal font-medium underline underline-offset-4 hover:text-olive"
          >
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
