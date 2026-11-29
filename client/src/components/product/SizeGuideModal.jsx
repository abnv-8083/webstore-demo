import { X, Ruler } from 'lucide-react';
import { SIZE_GUIDE_DATA } from '../../utils/constants';

const SizeGuideModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-charcoal/55 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Size Guide"
        className="relative bg-paper border border-hairline max-w-lg w-full z-10 p-6 sm:p-8 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-hairline pb-4 mb-5">
          <div className="flex items-center gap-2.5">
            <Ruler className="w-4 h-4 text-olive" />
            <h2 className="font-serif text-2xl text-charcoal">Atelier Size Guide</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close size guide"
            className="p-1.5 text-muted hover:text-charcoal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-muted mb-4 leading-relaxed">
          All garment measurements are listed in inches. Our silhouettes follow a relaxed contemporary
          block—take your usual size or size down for a closer tailored line.
        </p>

        <div className="overflow-x-auto border border-hairline">
          <table className="w-full text-left text-xs">
            <thead className="bg-linen text-charcoal uppercase tracking-[0.12em]">
              <tr>
                <th className="px-3 py-2.5 font-medium">Size</th>
                <th className="px-3 py-2.5 font-medium">Chest (in)</th>
                <th className="px-3 py-2.5 font-medium">Waist (in)</th>
                <th className="px-3 py-2.5 font-medium">Shoulder</th>
                <th className="px-3 py-2.5 font-medium">Length</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline tabular-nums">
              {SIZE_GUIDE_DATA.map((row) => (
                <tr key={row.size} className="bg-paper">
                  <td className="px-3 py-2.5 font-semibold text-charcoal">{row.size}</td>
                  <td className="px-3 py-2.5 text-muted">{row.chest}</td>
                  <td className="px-3 py-2.5 text-muted">{row.waist}</td>
                  <td className="px-3 py-2.5 text-muted">{row.shoulder}</td>
                  <td className="px-3 py-2.5 text-muted">{row.length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="mt-4 text-[11px] text-muted">
          Denim & tailored waist sizes (26–36) correspond directly to garment waist circumference in inches.
        </p>
      </div>
    </div>
  );
};

export default SizeGuideModal;
