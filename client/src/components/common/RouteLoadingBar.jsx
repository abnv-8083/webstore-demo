import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Minimal top hairline progress indicator that sweeps cleanly on route changes.
 */
const RouteLoadingBar = () => {
  const { pathname, search } = useLocation();
  const isFirstRender = useRef(true);
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    setVisible(true);
    setProgress(28);

    const midTimer = setTimeout(() => setProgress(78), 70);
    const doneTimer = setTimeout(() => setProgress(100), 210);
    const hideTimer = setTimeout(() => {
      setVisible(false);
      setProgress(0);
    }, 390);

    return () => {
      clearTimeout(midTimer);
      clearTimeout(doneTimer);
      clearTimeout(hideTimer);
    };
  }, [pathname, search]);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 inset-x-0 h-[2px] z-[100] pointer-events-none"
    >
      <div
        className="h-full bg-charcoal transition-all duration-200 ease-out"
        style={{
          width: `${progress}%`,
          opacity: progress >= 100 ? 0 : 1,
        }}
      />
    </div>
  );
};

export default RouteLoadingBar;
