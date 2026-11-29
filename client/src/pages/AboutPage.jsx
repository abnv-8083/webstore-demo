import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import SmartImage from '../components/common/SmartImage';

const AboutPage = () => {
  return (
    <div>
      <section className="bg-linen border-b border-hairline py-16 sm:py-24">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
          <p className="text-[11px] uppercase tracking-[0.22em] text-olive mb-3">
            The Studio · Mumbai
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-charcoal leading-tight mb-5">
            Designed for quiet confidence, built for daily life.
          </h1>
          <p className="text-base sm:text-lg text-muted max-w-2xl mx-auto leading-relaxed">
            ATELIER 09 is a contemporary menswear and womenswear house focused on tactile natural
            textiles, timeless earth tones, and precise studio tailoring.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6 aspect-[4/5] bg-linen overflow-hidden">
          <SmartImage
            src="/images/editorial/brand-story-atelier.jpg"
            alt="Atelier 09 pattern drafting studio"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="lg:col-span-6 space-y-6">
          <h2 className="font-serif text-3xl sm:text-4xl text-charcoal">
            Every silhouette begins with fabric weight and movement.
          </h2>
          <p className="text-sm sm:text-base text-muted leading-relaxed">
            Rather than chasing micro-trends, our pattern studio refines foundational silhouettes—a
            260 GSM drop-shoulder tee, a breathable Belgian linen camp shirt, or double-pleated wide
            trousers—until each garment drapes naturally from morning commute to evening gallery.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-hairline">
            <div>
              <h3 className="text-xs uppercase tracking-[0.16em] text-charcoal font-semibold mb-1.5">
                Considered Materials
              </h3>
              <p className="text-xs text-muted leading-relaxed">
                Long-staple combed organic cottons, European flax linen, and brushed wool-blend meltons.
              </p>
            </div>
            <div>
              <h3 className="text-xs uppercase tracking-[0.16em] text-charcoal font-semibold mb-1.5">
                Small-Batch Drops
              </h3>
              <p className="text-xs text-muted leading-relaxed">
                Produced in measured runs to avoid deadstock waste and ensure meticulous finishing.
              </p>
            </div>
          </div>
          <div className="pt-2">
            <Link
              to="/shop"
              className="inline-flex items-center gap-2.5 bg-charcoal text-paper px-7 py-3.5 text-xs uppercase tracking-[0.18em] hover:bg-olive transition-colors"
            >
              <span>Explore the Collection</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
