import { eclipse } from '../app/uiux/eclipse.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
test('UI/UX exports six studies, attribution and all album covers',()=>{
 const page=readFileSync('out/uiux/index.html','utf8');
 for(const text of ['Safe area','Adaptive layout','4 px grid','Spacing scale','Space tokens','24 columns','2136754550472056863'])assert.ok(page.includes(text),text);
 for(const id of ['ember','tidal','jade'])assert.ok(statSync('out/uiux/'+id+'.webp').size>1000);
});

test('The theme study has a direct link, accessible switch and both fabric textures',()=>{
 const page=readFileSync('out/uiux/index.html','utf8');
 for(const text of ['href="#theme-toggle"','id="theme-toggle"','role="switch"','aria-label="Dark theme"','2135163406701547539'])assert.ok(page.includes(text),text);
 for(const id of [0,1])assert.ok(statSync('out/uiux/silk-'+id+'.webp').size>1000);
});

test('The moving lens reaches totality before revealing the crescent', () => {
  const day = eclipse(0), ring = eclipse(.5), night = eclipse(1);
  assert.deepEqual([day.moon, day.ray, day.shadow, day.travel], [1, 1, 0, 0]);
  assert.deepEqual([day.crescent, ring.crescent, night.crescent], [0, 0, 1]);
  assert.ok(ring.diskSize > day.diskSize && ring.glint > .8);
  assert.deepEqual([ring.travel, ring.sun, ring.moon, ring.ray, ring.halo, ring.shadow], [.5, 0, 0, 0, 1, 0]);
  assert.ok(eclipse(.29).rayLight > .95 && eclipse(.29).ray > .95);
  assert.ok(eclipse(.71).shadow > 0 && eclipse(.71).sun === 0);
  assert.deepEqual([night.sun, night.halo, night.core, night.travel], [1, 0, 0, 1]);
  for (let i = 1; i <= 100; i++) {
    const a = eclipse((i - 1) / 100), b = eclipse(i / 100);
    assert.ok(b.travel >= a.travel && b.travel - a.travel < .025);
    assert.ok(b.shadow >= a.shadow);
  }
});
test('The new gallery opens before both deep links and includes the public source', () => {
  const page = readFileSync('out/uiux/index.html', 'utf8');
  const first = page.indexOf('aria-label="Interactive widgets"');
  assert.ok(first > 0 && first < page.indexOf('id="theme-toggle"') && first < page.indexOf('id="music-player"'));
  for (const label of ['Replay all widgets', 'Gallery speed', 'Smart navigation', 'Shared', 'Cloud storage', 'Photo pages', 'Add fourth photo',
    'Weekly revenue', 'Play audio note', 'Mug temperature', 'Start countdown', 'After hours room preview',
    'June 2025', 'Control center demo', 'Live heart rate preview', 'Resume upload demo', 'Next postcard',
    'Active users period', 'Advance flight to Porto', 'Font size', 'Weekly focus', 'Shoot a three', 'Say hello',
    '2136863080235868256', 'https://github.com/sarveshkapre/uiux']) assert.ok(page.includes(label), label);
  assert.ok(statSync('out/uiux/photos.webp').size > 1000);
});
