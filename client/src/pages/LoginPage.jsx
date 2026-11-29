import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { clearAuthError, loginUser } from '../store/authSlice';
import { showToast } from '../store/uiSlice';
import Spinner from '../components/common/Spinner';

const LoginPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/account';

  const { user, loading, error } = useSelector((state) => state.auth);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    if (user) {
      navigate(user.role === 'admin' && redirect === '/account' ? '/admin' : redirect, {
        replace: true,
      });
    }
  }, [user, navigate, redirect]);

  useEffect(() => {
    return () => {
      dispatch(clearAuthError());
    };
  }, [dispatch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await dispatch(loginUser({ email, password }));
    if (res.meta.requestStatus === 'fulfilled') {
      dispatch(showToast({ message: `Welcome back, ${res.payload.user.name}.`, type: 'success' }));
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14 sm:py-20">
      <div className="bg-paper border border-hairline p-7 sm:p-10">
        <p className="text-[11px] uppercase tracking-[0.2em] text-olive mb-2">
          ATELIER 09 · Client Access
        </p>
        <h1 className="font-serif text-3xl text-charcoal mb-2">Sign In</h1>
        <p className="text-xs text-muted mb-7 leading-relaxed">
          Access your saved bag, order tracking, wishlist, and express checkout.
        </p>

        {error && (
          <div className="mb-5 bg-terracotta/10 border border-terracotta/35 px-3.5 py-2.5 text-xs text-terracotta">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs uppercase tracking-[0.14em] text-muted mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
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
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-ivory border border-hairline px-3.5 py-3 text-sm text-charcoal focus:outline-none focus:border-charcoal"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 bg-charcoal text-paper py-3.5 text-xs uppercase tracking-[0.18em] hover:bg-olive transition-colors disabled:opacity-50 mt-2"
          >
            {loading && <Spinner size="xs" />}
            <span>{loading ? 'Signing In...' : 'Sign In'}</span>
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-hairline text-center text-xs text-muted">
          New to Atelier 09?{' '}
          <Link
            to={`/register${redirect !== '/account' ? `?redirect=${encodeURIComponent(redirect)}` : ''}`}
            className="text-charcoal font-medium underline underline-offset-4 hover:text-olive"
          >
            Create an Account
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
