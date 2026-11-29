import { Truck, Check } from 'lucide-react';
import { FREE_SHIPPING_THRESHOLD } from '../../utils/constants';
import { formatINR } from '../../utils/format';

const FreeShippingBar = ({ subtotal }) => {
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progress = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));
  const unlocked = subtotal >= FREE_SHIPPING_THRESHOLD;

  return (
    <div className="bg-linen/70 border border-hairline px-4 py-3">
      <div className="flex items-center gap-2 text-xs tracking-wide text-charcoal mb-2">
        {unlocked ? (
          <>
            <Check className="w-3.5 h-3.5 text-olive shrink-0" />
            <span>
              Complimentary express shipping unlocked on your order.
            </span>
          </>
        ) : (
          <>
            <Truck className="w-3.5 h-3.5 text-olive shrink-0" />
            <span>
              Add <strong className="font-semibold tabular-nums">{formatINR(remaining)}</strong> more
              for complimentary shipping above {formatINR(FREE_SHIPPING_THRESHOLD)}.
            </span>
          </>
        )}
      </div>
      <div className="w-full h-1 bg-hairline overflow-hidden">
        <div
          className="h-full bg-olive transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
};

export default FreeShippingBar;
