// Screen coordinates along the turns of Oak Avenue.
const turns = [[-8, 153], [94, 153], [94, 102], [196, 102], [196, 22]];
export const road = 'M' + turns.map(p => p.join(' ')).join('L');
export function vehicle(distance) {
  for (let i = 1; i < turns.length; i++) {
    const [x,y] = turns[i - 1], [endX,endY] = turns[i];
    const length = Math.abs(endX - x) + Math.abs(endY - y);
    if (distance < length || i === turns.length - 1) {
      const step = Math.max(0, Math.min(length, distance));
      return [x + step * Math.sign(endX - x), y + step * Math.sign(endY - y), x === endX ? 0 : 90];
    }
    distance -= length;
  }
}

export const destinations = ['Porto', 'Courtyard', 'Citrus', 'Amalfi', 'Blossoms', 'Hoops', 'Alpine lake', 'Tulips'];
export function photoPage(page, extra) {
  return Array.from({length: extra ? 4 : 3}, (_, i) => (page * 3 + i) % destinations.length);
}
