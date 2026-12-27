// Closed form of a damped spring. Re-target without dropping the existing velocity.
export const springs = {
  control: [2*Math.PI/.35, .80], slide: [2*Math.PI/.45, .86], island: [2*Math.PI/.55, .76],
  lens: [2*Math.PI/.44, .82], rim: [2*Math.PI/.57, .77], callout: [16, .72],
  tab: [24, .69], gauge: [12, .82], dial: [10, .81], chart: [14, .78], lift: [21, .55]
};

export function stepSpring([x, velocity], goal, seconds, [frequency, damping]) {
  const offset = x - goal;
  const decay = frequency * damping;
  const omega = frequency * Math.sqrt(1 - damping * damping);
  const envelope = Math.exp(-decay * seconds);
  const cos = Math.cos(omega * seconds);
  const sin = Math.sin(omega * seconds) / omega;
  return [
    goal + envelope * (offset * cos + (velocity + decay * offset) * sin),
    envelope * (velocity * cos - (decay * velocity + frequency * frequency * offset) * sin)
  ];
}

export const clamp = (value, low = 0, high = 1) => Math.max(low, Math.min(value, high));

// Milliseconds on the reference timeline. Values are local demo inputs.
export const cues = [
  [0, 'map'], [0, 'countdown'], [3500, 'revenue'], [4120, 'audio'], [5680, 'storage', 2],
  [6710, 'revenue'], [8260, 'page', 3], [9000, 'photo'], [9610, 'storage', 0],
  [10010, 'mug', 48], [10600, 'page', 1], [11700, 'room', 1], [13000, 'room', 2],
  [13900, 'room', 0], [13900, 'mug', 40], [15550, 'date', 3], [15900, 'flight'],
  [16600, 'levels', 1], [17120, 'moon'], [17650, 'users', 2], [19500, 'levels', 2],
  [20120, 'italic'], [20860, 'date', 1], [21300, 'levels', 0], [22100, 'pulse'],
  [23100, 'upload'], [23800, 'compact'], [24400, 'postcard'], [24750, 'focus'],
  [25350, 'pulse'], [25500, 'basket'], [26550, 'hello'], [28700, 'end']
];
