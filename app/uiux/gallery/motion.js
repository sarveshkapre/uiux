import { useEffect, useRef, useState } from 'react';

// Retarget from the last painted value, including when the user reverses a gesture.
export function useTween(target, duration = 500) {
  const current = useRef(target);
  const [value, setValue] = useState(target);
  useEffect(() => {
    const from = current.current;
    if (from === target) return;
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const start = performance.now();
    let frame;
    function tick(now) {
      const t = media.matches ? 1 : Math.max(0, Math.min(1, (now - start) / duration));
      current.current = from + (target - from) * t * t * (3 - 2 * t);
      setValue(current.current);
      if (t < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);
  return value;
}

export function useInterval(callback, period) {
  const latest = useRef(callback);
  useEffect(() => { latest.current = callback; });
  useEffect(() => {
    if (!period) return;
    const timer = setInterval(() => latest.current(), period);
    return () => clearInterval(timer);
  }, [period]);
}
