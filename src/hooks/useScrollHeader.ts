import { useEffect, useState } from 'react';

interface UseScrollHeaderOptions {
  enterThreshold?: number;
  exitThreshold?: number;
}

/**
 * Tracks scroll position with hysteresis and rAF throttling to keep
 * the sticky header transition buttery smooth without flicker.
 */
export function useScrollHeader({
  enterThreshold = 42,
  exitThreshold = 16,
}: UseScrollHeaderOptions = {}): boolean {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    let rafId: number | null = null;

    const update = () => {
      rafId = null;
      const y = window.scrollY;
      setIsScrolled((prev) => {
        if (!prev && y >= enterThreshold) return true;
        if (prev && y <= exitThreshold) return false;
        return prev;
      });
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [enterThreshold, exitThreshold]);

  return isScrolled;
}
