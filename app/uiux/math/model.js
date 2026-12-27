import { stepSpring } from '../gallery/physics.js';

export const topics = {
  geometry: 'Geometry', spacing: 'Spacing', typography: 'Typography',
  springs: 'Springs', glass: 'Glass', arcs: 'Arcs'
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

// Coordinates are percentages of the frame width on both axes.
export function arcPoint(slot, radius, step) {
  const angle = slot * step;
  const radians = angle * Math.PI / 180;
  return {
    x: 50 + radius * Math.sin(radians),
    y: 13 + radius * (1 - Math.cos(radians)),
    angle
  };
}

// Wrap the photos out of view, keeping the spring's position continuous.
export function photoOffset(index, position, count) {
  const delta = index - position;
  return delta - count * Math.round(delta / count);
}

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
