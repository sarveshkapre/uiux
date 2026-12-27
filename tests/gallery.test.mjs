import test from 'node:test';
import assert from 'node:assert/strict';
import { vehicle, photoPage, destinations } from '../app/uiux/gallery/travel.js';
import { stepSpring, springs, cues } from '../app/uiux/gallery/physics.js';

test('The map travels continuously and follows the arrow through both bends', () => {
  const first = vehicle(0), last = vehicle(1);
  assert.equal(first.heading, 0);
  assert.equal(last.heading, 0);
  assert.equal(last.rotation, -90);
  assert.ok(vehicle(.35).heading > 80 && vehicle(.35).rotation > -10);
  for (let i = 1; i <= 1000; ++i) {
    const a = vehicle((i-1)/1000), b = vehicle(i/1000);
    const length = Math.hypot(b.x-a.x, b.y-a.y);
    assert.ok(Math.abs(length-.46) < .00001);
    assert.ok(Math.abs(b.heading-a.heading) < .58 && b.traveled > a.traveled);
  }
});

test('Springs keep momentum on interruption and converge independently of frame rate', () => {
  for (const spring of Object.values(springs)) {
    const a = stepSpring([0,0], 1, .06, spring);
    assert.deepEqual(stepSpring(a, 0, 0, spring), a);
    assert.ok(stepSpring(a, 0, .001, spring)[0] > a[0]);
    const once = stepSpring(a, 0, .2, spring);
    let many = a;
    for (let i=0; i<24; ++i) many = stepSpring(many, 0, 1/120, spring);
    assert.ok(Math.abs(once[0]-many[0]) < 1e-9);
    assert.ok(Math.abs(stepSpring(many, 0, 2, spring)[0]) < .00001);
  }
  assert.ok(stepSpring([0,0], 1, .18, springs.tab)[0] > 1);
  assert.ok(stepSpring([0,0], 1, .18, springs.gauge)[0] < 1);
});

test('The silent replay reaches each group before its end', () => {
  assert.ok(cues.every(([time], i) => !i || time >= cues[i-1][0]));
  assert.equal(cues.at(-1)[1], 'end');
  for (const name of ['map','storage','page','photo','revenue','audio','mug','countdown','room',
    'date','levels','moon','pulse','upload','postcard','users','flight','italic','focus','basket','hello']) {
    assert.ok(cues.some(([,id]) => id === name), name);
  }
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
