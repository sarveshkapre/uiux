import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { springs, stepSpring, clamp } from './physics';

export const Playback = createContext({ rate: 1, bus: null, playing: false });
export const usePlayback = () => useContext(Playback);

export function useCue(name, action) {
  const { bus } = usePlayback();
  const latest = useRef(action);
  useEffect(() => { latest.current = action; });
  useEffect(() => {
    if (!bus) return;
    const run = event => latest.current(event.detail);
    bus.addEventListener(name, run);
    return () => bus.removeEventListener(name, run);
  }, [bus, name]);
}

export function useSpring(target, kind = 'tab') {
  const { rate } = usePlayback();
  const state = useRef([target, 0]);
  const [value, render] = useState(target);
  useEffect(() => {
    if (state.current[0] === target && !state.current[1]) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let last = performance.now(), frame;
    const tolerance = Math.max(.0005, Math.abs(target - state.current[0]) * .0007);
    function tick(now) {
      const [x,v] = stepSpring(state.current, target, Math.max(0, now-last)*rate/1000, springs[kind]);
      last = now;
      if (reduced.matches || (Math.abs(x-target) < tolerance && Math.abs(v) < tolerance*12)) {
        state.current = [target, 0];
      } else {
        state.current = [x,v];
        frame = requestAnimationFrame(tick);
      }
      render(state.current[0]);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, kind, rate]);
  return value;
}

// Continuous time for routes and flights. Keep the current frame through rate changes.
export function useProgress(run, duration, initial = 0) {
  const {rate} = usePlayback();
  const [value, render] = useState(initial);
  const current = useRef({run:0, value:initial});
  useEffect(() => {
    if (!run) return;
    if (run !== current.current.run) current.current = {run, value:0};
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let frame, last = performance.now();
    function tick(now) {
      const t = reduced.matches ? 1 : clamp(current.current.value + Math.max(0,now-last)*rate/duration);
      current.current.value = t;
      last = now;
      render(t);
      if (t < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [run, duration, rate]);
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
