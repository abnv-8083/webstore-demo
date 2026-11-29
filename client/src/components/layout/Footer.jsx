import { Link } from 'react-router-dom';
import { Instagram, Mail, MapPin, Phone, Twitter } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';

const Footer = () => {
  return (
    <footer className="bg-charcoal text-ivory border-t border-hairline/20 print:hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">
          {/* Brand */}
          <div className="space-y-4">
            <BrandLogo variant="light" />
            <p className="text-sm text-ivory/75 leading-relaxed max-w-xs">
              Contemporary everyday garments crafted with natural fibres, thoughtful proportions,
              and enduring restraint for modern wardrobes.
            </p>
            <div className="flex items-center gap-4 pt-2">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Atelier 09 Instagram"
                className="text-ivory/70 hover:text-paper transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Atelier 09 X"
                className="text-ivory/70 hover:text-paper transition-colors"
              >
                <Twitter className="w-4 h-4" />
              </a>
              <a
                href="mailto:concierge@atelier09.demo"
                aria-label="Email Atelier 09"
                className="text-ivory/70 hover:text-paper transition-colors"
              >
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Shop */}
          <div>
            <h3 className="text-[11px] uppercase tracking-[0.2em] text-ivory/55 mb-4">Shop</h3>
            <ul className="space-y-2.5 text-sm text-ivory/80">
              <li>
                <Link to="/shop" className="hover:text-paper transition-colors">
                  All Collection
                </Link>
              </li>
              <li>
                <Link to="/shop?gender=Men" className="hover:text-paper transition-colors">
                  Men's Collection
                </Link>
              </li>
              <li>
                <Link to="/shop?gender=Women" className="hover:text-paper transition-colors">
                  Women's Collection
                </Link>
              </li>
              <li>
                <Link to="/shop?newArrivals=true" className="hover:text-paper transition-colors">
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link
                  to="/shop?collection=Everyday%20Essentials"
                  className="hover:text-paper transition-colors"
                >
                  Everyday Essentials
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Support */}
          <div>
            <h3 className="text-[11px] uppercase tracking-[0.2em] text-ivory/55 mb-4">
              Client Care
            </h3>
            <ul className="space-y-2.5 text-sm text-ivory/80">
              <li>
                <Link to="/about" className="hover:text-paper transition-colors">
                  Our Story & Craft
                </Link>
              </li>
              <li>
                <Link to="/shipping-returns" className="hover:text-paper transition-colors">
                  Shipping & Returns
                </Link>
              </li>
              <li>
                <Link to="/account" className="hover:text-paper transition-colors">
                  Orders & Account
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy" className="hover:text-paper transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-paper transition-colors">
                  Terms & Conditions
                </Link>
              </li>
            </ul>
          </div>

          {/* Demo Contact Info */}
          <div>
            <h3 className="text-[11px] uppercase tracking-[0.2em] text-ivory/55 mb-4">
              Demo Studio Contact
            </h3>
            <ul className="space-y-3 text-sm text-ivory/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 mt-0.5 text-ivory/55 shrink-0" />
                <span>
                  14 Rope Walk Lane, Kala Ghoda,
                  <br />
                  Mumbai 400001 (Fictional Demo Studio)
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-ivory/55 shrink-0" />
                <span>+91 22 0000 0909 (Demo)</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-ivory/55 shrink-0" />
                <span>concierge@atelier09.demo</span>
              </li>
            </ul>
            <p className="mt-4 text-[11px] text-ivory/50">
              Demo codes: <span className="text-ivory/80">WELCOME10</span> ·{' '}
              <span className="text-ivory/80">FIRST15</span>
            </p>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-ivory/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ivory/55">
          <p>© {new Date().getFullYear()} ATELIER 09. Working E-Commerce Business Demo.</p>
          <p>Prices shown in Indian Rupees (INR) · Razorpay Test Mode Ready</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
