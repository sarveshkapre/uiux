import test from 'node:test';
import assert from 'node:assert/strict';
import { vehicle, photoPage, destinations } from '../app/uiux/gallery/travel.js';

test('The route arrow stays on the street and turns at each corner', () => {
  assert.deepEqual(vehicle(0), [-8,153,90]);
  assert.deepEqual(vehicle(102), [94,153,0]);
  assert.deepEqual(vehicle(153), [94,102,90]);
  assert.deepEqual(vehicle(255), [196,102,0]);
  assert.deepEqual(vehicle(335), [196,22,0]);
  for (let i = 1; i <= 335; i++) {
    const [x,y] = vehicle(i), [lastX,lastY] = vehicle(i-1);
    assert.equal(Math.abs(x-lastX) + Math.abs(y-lastY), 1);
  }
  // The first turn must clear the instruction inset on compact desktop maps.
  const [x,y] = vehicle(233);
  assert.ok(x >= 170 && y >= 100);
});

test('Every photo page can add a fourth unique image without moving the first three', () => {
  for (let p = 0; p < 5; p++) {
    const photos = photoPage(p, true);
    assert.equal(new Set(photos).size, 4);
    assert.deepEqual(photos.slice(0,3), photoPage(p, false));
    for (const index of photos) assert.ok(destinations[index]);
    assert.notDeepEqual(photos, photoPage((p+1)%5, true));
  }
});
