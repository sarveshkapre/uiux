import { clamp } from './physics.js';

const radius = 46;
const arc = Math.PI * radius / 2;
export const road = 'M0 420V0A46 46 0 0 1 46 -46H190A46 46 0 0 0 236 -92V-500';

// Move the camera behind the vehicle. The heading follows the tangent, so the
// arrow leads into the bend and the street grid catches up after the turn.
export function vehicle(t) {
  const distance = -82 + 460 * clamp(t);
  const a = clamp(distance / arc) * Math.PI / 2;
  const b = clamp((distance - arc - 144) / arc) * Math.PI / 2;
  const x = radius * (1 - Math.cos(a) + Math.sin(b)) + clamp(distance - arc, 0, 144);
  const y = -Math.min(0, distance) - radius * (Math.sin(a) + 1 - Math.cos(b)) - Math.max(0, distance - 2 * arc - 144);
  const turn = clamp((t - .31) / .36);
  const heading = (a - b) * 180 / Math.PI;
  return { x, y, heading, rotation:-90 * turn * turn * (3 - 2 * turn), traveled:420 + distance };
}

export const destinations = ['Porto', 'Courtyard', 'Citrus', 'Amalfi', 'Blossoms', 'Hoops', 'Alpine lake', 'Tulips'];
export function photoPage(page, extra) {
  return Array.from({length: extra ? 4 : 3}, (_, i) => (page * 3 + i) % destinations.length);
}
