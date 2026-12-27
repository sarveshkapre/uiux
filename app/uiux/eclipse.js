// One reversible timeline keeps the lens, shadow and fabric in sync on rapid taps.
function ramp(a, b, t) {
  const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return x * x * (3 - 2 * x);
}

export function eclipse(t) {
  const dusk = ramp(.16, .42, t);
  const reveal = ramp(.62, .81, t);
  return {
    travel: .39 * ramp(0, .45, t) + .22 * ramp(.18, .82, t) + .39 * ramp(.55, 1, t),
    dusk,
    sun: ramp(.76, .98, t),
    moon: 1 - ramp(.03, .21, t),
    diskSize: 10.5 + 10 * ramp(.055, .38, t),
    ray: 1 - ramp(.29, .38, t),
    rayLight: ramp(.205, .29, t),
    halo: ramp(.26, .4, t) * (1 - ramp(.62, .77, t)),
    glint: ramp(.35, .48, t) * (1 - ramp(.48, .62, t)),
    crescent: ramp(.61, .65, t),
    shadow: 10.75 * reveal,
    core: 1 - ramp(.65, .81, t),
    reflection: 1 - ramp(.1, .42, t) + ramp(.66, .94, t)
  };
}
