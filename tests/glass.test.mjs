import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { dates, sequence, wrap, clock, findPhoto, images } from '../app/uiux/glass/model.js';
import { stepSpring, springs } from '../app/uiux/gallery/physics.js';

test('Glass controls, the phone and the previous collections have separate entry points', () => {
  const html=readFileSync('out/uiux/index.html','utf8');
  const glass=html.indexOf('aria-label="Glass controls"');
  assert.ok(glass>0 && glass<html.indexOf('aria-label="Interactive widgets"'));
  for(const id of ['widgets','phone','theme-toggle','music-player']) {
    assert.ok(html.includes('href="#'+id+'"') && html.includes('id="'+id+'"'),id);
  }
  for(const label of ['2136770507726872718','Glass speed','Replay glass controls','Replay all widgets',
    'Search landscapes','Expand player','Open Share project','Press side button','Publish preview'])assert.ok(html.includes(label),label);
  for(const [name] of images)assert.ok(statSync('out/uiux/'+name+'.jpg').size>10000);
});

test('The glass sequence keeps the player change inside the expansion and searches after selecting Alerts', () => {
  const at=(name,value)=>sequence.findIndex(([,n,v])=>name===n && value===v);
  assert.ok(sequence.every(([time],i)=>i===0 || sequence[i-1][0]<=time));
  assert.ok(at('island','open')>=0 && at('island','open')<at('island','next'));
  assert.ok(at('island','next')<at('island','close') && at('island','close')<at('island','timer'));
  assert.ok(at('dock',3)>0 && at('dock',3)<at('search'));
  assert.equal(sequence.at(-1)[1],'end');
  for (const name of ['control','slide','island']) {
    const [moving,velocity]=stepSpring([0,0],1,.08,springs[name]);
    assert.ok(moving>0 && moving<1 && velocity>0);
    assert.ok(Math.abs(stepSpring([moving,velocity],0,1.5,springs[name])[0])<.0001);
  }
});

test('Search matches local captions and wraps backwards from the first photograph', () => {
  assert.equal(findPhoto(' Sunset   WAVES '),2);
  assert.equal(findPhoto('snow'),1);
  assert.equal(findPhoto('flowers'),0);
  assert.equal(findPhoto(''),-1);
  assert.equal(findPhoto('zzz'),-1);
  assert.equal(wrap(-1,images.length),2);
  assert.equal(wrap(3,images.length),0);
  assert.equal(clock(74),'1:14');
  assert.equal(clock(222),'3:42');
});

test('Calendar respects the weekday offset and leap days', () => {
  assert.equal(dates(2026,11).indexOf(22)%7,2);
  assert.equal(dates(2027,0).indexOf(1),5);
  assert.equal(dates(2028,1).at(-1),29);
  assert.equal(dates(2027,1).at(-1),28);
});

test('Search has a focus target when the dock opens and a return target on Escape', () => {
  const src=readFileSync('app/uiux/glass/Album.jsx','utf8');
  for (const tag of ['input','button']) {
    const label=tag==='input'?'Find a landscape':'Search landscapes';
    const node=src.match(new RegExp('<'+tag+'[^>]*aria-label="'+label+'"[^>]*>'))?.[0];
    const ref=node?.match(/ref=\{(\w+)\}/)?.[1];
    assert.ok(ref && src.includes(ref+'.current.focus('),label);
  }
});
