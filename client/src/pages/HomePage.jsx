import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { productService } from '../services/productService';
import { newsletterService } from '../services/newsletterService';
import SmartImage from '../components/common/SmartImage';
import ProductCard from '../components/product/ProductCard';
import ProductSkeleton from '../components/common/ProductSkeleton';
import Spinner from '../components/common/Spinner';
import RecentlyViewed from '../components/product/RecentlyViewed';
import { showToast } from '../store/uiSlice';
import { resetLoggedOut } from '../store/authSlice';

const FEATURED_CATEGORIES = [
  {
    title: "Men's Collection",
    subtitle: 'Relaxed tailoring & breathable cottons',
    image: '/images/editorial/cat-mens.jpg',
    to: '/shop?gender=Men',
  },
  {
    title: "Women's Collection",
    subtitle: 'Fluid silhouettes & refined layers',
    image: '/images/editorial/cat-womens.jpg',
    to: '/shop?gender=Women',
  },
  {
    title: 'Everyday Essentials',
    subtitle: 'Foundational pieces built for daily wear',
    image: '/images/editorial/cat-essentials.jpg',
    to: '/shop?collection=Everyday%20Essentials',
  },
];

const HomePage = () => {
  const dispatch = useDispatch();
  const [bestsellers, setBestsellers] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [loading, setLoading] = useState(true);

  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [subscribedMsg, setSubscribedMsg] = useState('');
  const [newsletterError, setNewsletterError] = useState('');

  useEffect(() => {
    dispatch(resetLoggedOut());
    let active = true;
    const loadHomeCollections = async () => {
      try {
        setLoading(true);
        const [bestRes, newRes] = await Promise.all([
          productService.getProducts({ bestseller: 'true', limit: 8 }),
          productService.getProducts({ isNewArrival: 'true', limit: 4, sort: 'newest' }),
        ]);
        if (!active) return;
        setBestsellers(bestRes.products || []);
        setNewArrivals(newRes.products || []);
      } catch (err) {
        if (active) {
          dispatch(showToast({ message: err.message, type: 'error' }));
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadHomeCollections();
    return () => {
      active = false;
    };
  }, [dispatch]);

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    setNewsletterError('');
    setSubscribedMsg('');
    const trimmed = email.trim();
    if (!trimmed || !/^\S+@\S+\.\S+$/.test(trimmed)) {
      setNewsletterError('Please enter a valid email address.');
      return;
    }
    try {
      setSubmitting(true);
      const data = await newsletterService.subscribe(trimmed);
      setSubscribedMsg(data.message);
      setEmail('');
      dispatch(showToast({ message: data.message, type: 'success' }));
    } catch (err) {
      setNewsletterError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section className="relative bg-linen border-b border-hairline overflow-hidden">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 min-h-[78vh] lg:min-h-[84vh]">
          {/* Editorial Copy Column */}
          <div className="lg:col-span-6 flex flex-col justify-center px-5 sm:px-8 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))] lg:pr-14 py-14 sm:py-20 order-2 lg:order-1 animate-editorial-in">
            <p className="text-[11px] uppercase tracking-[0.24em] text-olive font-medium mb-4">
              Atelier 09 · Autumn / Winter Archive
            </p>
            <h1 className="font-serif text-5xl sm:text-6xl lg:text-[76px] leading-[0.98] tracking-[0.01em] text-charcoal mb-5">
              WEAR YOUR OWN STORY.
            </h1>
            <p className="text-base sm:text-lg text-muted max-w-md leading-relaxed mb-9">
              Thoughtfully selected essentials. Designed for everyday expression.
            </p>
            <div className="flex flex-wrap items-center gap-3.5">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2.5 bg-charcoal text-paper px-7 py-3.5 text-xs uppercase tracking-[0.18em] hover:bg-olive transition-colors"
              >
                <span>Explore Collection</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/shop?newArrivals=true"
                className="inline-flex items-center gap-2.5 border border-charcoal text-charcoal px-7 py-3.5 text-xs uppercase tracking-[0.18em] hover:bg-paper transition-colors"
              >
                <span>Shop New Arrivals</span>
              </Link>
            </div>
            <div className="mt-10 pt-6 border-t border-hairline/90 grid grid-cols-3 gap-4 max-w-md text-xs text-muted">
              <div>
                <p className="text-charcoal font-medium">Natural Fibres</p>
                <p className="mt-0.5">Organic cotton & linen</p>
              </div>
              <div>
                <p className="text-charcoal font-medium">Free Shipping</p>
                <p className="mt-0.5">Above ₹1,999 pan-India</p>
              </div>
              <div>
                <p className="text-charcoal font-medium">14-Day Returns</p>
                <p className="mt-0.5">Effortless studio pickup</p>
              </div>
            </div>
          </div>

          {/* Editorial Photography Column */}
          <div className="lg:col-span-6 relative h-[360px] sm:h-[480px] lg:h-auto lg:min-h-full order-1 lg:order-2">
            <SmartImage
              src="/images/editorial/hero-campaign.jpg"
              alt="ATELIER 09 campaign models in tailored ivory and sage suiting"
              eager
              className="w-full h-full object-cover object-top"
            />
            <div className="absolute bottom-5 left-5 bg-paper/90 backdrop-blur-sm border border-hairline px-4 py-2.5 hidden sm:block">
              <p className="text-[10px] uppercase tracking-[0.2em] text-muted">Campaign Look 01</p>
              <p className="text-xs font-medium text-charcoal mt-0.5">
                Contemporary Suiting & Everyday Layers
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FEATURED CATEGORIES */}
      <section className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-muted mb-1.5">
              Curated Edits
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-charcoal">
              Shop by Wardrobe
            </h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-charcoal hover:text-olive border-b border-charcoal pb-0.5 self-start sm:self-auto"
          >
            <span>View Full Catalogue</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {FEATURED_CATEGORIES.map((cat) => (
            <Link
              key={cat.title}
              to={cat.to}
              className="group relative aspect-[4/5] bg-linen overflow-hidden block"
            >
              <SmartImage
                src={cat.image}
                alt={cat.title}
                className="w-full h-full object-cover object-top group-hover:scale-[1.04] transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal/75 via-charcoal/15 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-7 text-paper">
                <p className="text-xs text-paper/80 mb-1">{cat.subtitle}</p>
                <h3 className="font-serif text-2xl sm:text-3xl mb-3">{cat.title}</h3>
                <span className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] border-b border-paper/70 pb-0.5 group-hover:gap-3 transition-all">
                  <span>Shop Collection</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. BESTSELLERS */}
      <section className="py-16 sm:py-20 bg-paper border-y border-hairline">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-olive mb-1.5">
                Most Requested
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl text-charcoal">
                Signature Bestsellers
              </h2>
            </div>
            <Link
              to="/shop?sort=popularity"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-charcoal hover:text-olive border-b border-charcoal pb-0.5 self-start sm:self-auto"
            >
              <span>Shop All Bestsellers</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <ProductSkeleton count={8} />
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-9 sm:gap-x-6 sm:gap-y-12">
              {bestsellers.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. PROMOTIONAL BANNER: THE EVERYDAY EDIT */}
      <section className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 border border-hairline bg-linen/70 overflow-hidden">
          <div className="lg:col-span-7 relative min-h-[300px] sm:min-h-[420px]">
            <SmartImage
              src="/images/editorial/promo-everyday.jpg"
              alt="THE EVERYDAY EDIT — Tailored camel outerwear detail"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-5 flex flex-col justify-center p-8 sm:p-12 lg:p-14">
            <p className="text-[11px] uppercase tracking-[0.22em] text-olive font-medium mb-3">
              Capsule Release
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-charcoal leading-tight mb-4">
              THE EVERYDAY EDIT
            </h2>
            <p className="text-sm sm:text-base text-muted leading-relaxed mb-8">
              Less, but better. Discover the pieces you'll reach for every day.
            </p>
            <div>
              <Link
                to="/shop?collection=Everyday%20Essentials"
                className="inline-flex items-center gap-2.5 bg-charcoal text-paper px-7 py-3.5 text-xs uppercase tracking-[0.18em] hover:bg-olive transition-colors"
              >
                <span>Shop The Edit</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. NEW ARRIVALS */}
      <section className="py-16 sm:py-20 bg-paper border-y border-hairline">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-muted mb-1.5">
                Just Landed
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl text-charcoal">New Arrivals</h2>
            </div>
            <Link
              to="/shop?newArrivals=true"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-charcoal hover:text-olive border-b border-charcoal pb-0.5 self-start sm:self-auto"
            >
              <span>Explore New Season</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <ProductSkeleton count={4} />
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-9 sm:gap-x-6">
              {newArrivals.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 6. BRAND STORY */}
      <section className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            <div className="aspect-[3/4] bg-linen overflow-hidden">
              <SmartImage
                src="/images/editorial/brand-story-atelier.jpg"
                alt="Atelier 09 pattern design studio"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="aspect-[3/4] bg-linen overflow-hidden mt-8">
              <SmartImage
                src="/images/editorial/brand-story-rack.jpg"
                alt="Curated garments in neutral palette"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <p className="text-[11px] uppercase tracking-[0.22em] text-olive font-medium">
              Our Philosophy
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-charcoal leading-tight">
              Quiet tailoring made to outlast seasonal noise.
            </h2>
            <p className="text-sm sm:text-base text-muted leading-relaxed">
              Founded as a modern design studio, ATELIER 09 develops restrained everyday clothing
              built around natural Indian and Belgian cottons, breathable linen weaves, and honest
              drape. Every stitch, horn button, and collar proportion is tested to move seamlessly
              between focused workdays and unhurried weekends.
            </p>
            <div className="pt-2 flex flex-wrap gap-6 border-t border-hairline text-xs">
              <div>
                <p className="font-serif text-2xl text-charcoal">260 GSM+</p>
                <p className="text-muted mt-0.5">Combed jersey & twills</p>
              </div>
              <div>
                <p className="font-serif text-2xl text-charcoal">Small Batch</p>
                <p className="text-muted mt-0.5">Numbered seasonal drops</p>
              </div>
              <div>
                <p className="font-serif text-2xl text-charcoal">Transparent</p>
                <p className="text-muted mt-0.5">Fair studio pricing</p>
              </div>
            </div>
            <div className="pt-2">
              <Link
                to="/about"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-charcoal border-b border-charcoal pb-1 hover:text-olive hover:border-olive transition-colors"
              >
                <span>Read Our Story</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* RECENTLY VIEWED */}
      <RecentlyViewed />

      {/* 7. NEWSLETTER */}
      <section className="py-16 sm:py-20 bg-linen border-t border-hairline">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center">
          <p className="text-[11px] uppercase tracking-[0.22em] text-olive mb-2">
            The Atelier Journal
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl text-charcoal mb-3">
            Early access to new editions.
          </h2>
          <p className="text-sm text-muted mb-7">
            Receive seasonal lookbooks, private restock alerts, and studio notes. Plus enjoy 10% off
            your first order with code <strong className="text-charcoal font-medium">WELCOME10</strong>.
          </p>

          <form
            onSubmit={handleNewsletterSubmit}
            noValidate
            className="flex flex-col sm:flex-row gap-3 max-w-lg mx-auto"
          >
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              aria-label="Email address for newsletter"
              className="flex-1 bg-paper border border-hairline px-4 py-3.5 text-sm text-charcoal placeholder:text-muted/70 focus:outline-none focus:border-charcoal"
            />
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 bg-charcoal text-paper px-7 py-3.5 text-xs uppercase tracking-[0.18em] hover:bg-olive transition-colors disabled:opacity-60"
            >
              {submitting && <Spinner size="xs" />}
              <span>{submitting ? 'Joining...' : 'Subscribe'}</span>
            </button>
          </form>

          {newsletterError && (
            <p className="mt-3 text-xs text-terracotta">{newsletterError}</p>
          )}
          {subscribedMsg && (
            <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-olive font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{subscribedMsg}</span>
            </p>
          )}
        </div>
      </section>
    </div>
  );
};

export default HomePage;
