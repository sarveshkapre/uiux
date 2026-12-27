import { stepSpring } from '../gallery/physics.js';

export const topics = {
  geometry: 'Geometry', spacing: 'Spacing', typography: 'Typography',
  springs: 'Springs', glass: 'Glass'
};

export function topicForHash(hash) {
  if (hash === '#math') return 'geometry';
  return Object.keys(topics).find(key => hash === '#math-' + key);
}

export function switchSize(inset) {
  return { radius: 16 - inset, height: 32 - 2 * inset, travel: 62 - 37 - 2 * inset };
}

export const separation = (padding, gutter) => padding * 2 + gutter;
export const typeSize = (ratio, step) => 16 * ratio ** step;
export const lensSpan = (diameter, zoom) => diameter / zoom;

// Unit step, initially at rest. Period is the undamped period in milliseconds.
export function response(ms, period, ratio) {
  const omega = 2 * Math.PI * 1000 / period;
  const time = ms / 1000;
  if (ratio === 1) return 1 - (1 + omega*time) * Math.exp(-omega*time);
  return stepSpring([0, 0], 1, time, [omega, ratio])[0];
}

export function overshoot(ratio) {
  return ratio === 1 ? 0 : 100 * Math.exp(-Math.PI * ratio / Math.sqrt(1 - ratio ** 2));
}
