import { useDispatch, useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { removeToast } from '../../store/uiSlice';

const ToastContainer = () => {
  const toasts = useSelector((state) => state.ui.toasts);
  const dispatch = useDispatch();
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith('/admin');

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className={`fixed bottom-5 z-[90] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] ${
        isAdmin ? 'right-5' : 'left-5'
      }`}
    >
      {toasts.map((toast) => {
        const Icon =
          toast.type === 'success'
            ? CheckCircle2
            : toast.type === 'error'
            ? AlertCircle
            : Info;
        const borderAccent =
          toast.type === 'error'
            ? 'border-l-terracotta'
            : toast.type === 'success'
            ? 'border-l-olive'
            : 'border-l-charcoal';

        return (
          <div
            key={toast.id}
            className={`bg-paper border border-hairline border-l-4 ${borderAccent} shadow-lg px-4 py-3 flex items-start gap-3 text-sm text-charcoal animate-editorial-in`}
          >
            <Icon className="w-4 h-4 mt-0.5 shrink-0 text-charcoal" />
            <p className="flex-1 leading-snug">{toast.message}</p>
            <button
              type="button"
              onClick={() => dispatch(removeToast(toast.id))}
              aria-label="Dismiss notification"
              className="text-muted hover:text-charcoal transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default ToastContainer;
