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

test('The original cue order separates movement from typing and lets the dock travel across Trips',()=>{
  const cues=name=>sequence.filter(c=>c[1]===name);
  assert.deepEqual(cues('dock').map(c=>c[2]),[1,3]);
  assert.ok(cues('type')[0][0]-cues('search')[0][0]>=240);
  assert.ok(cues('field').every(([time],i)=>time>cues('highlight')[i][0]&&time<cues('blur')[i][0]));
  assert.equal(cues('count').filter(([ms])=>ms<7000).at(-1)[2],3);
  assert.ok(cues('photo').at(-2)[0]>27000);
  assert.deepEqual(cues('action').map(c=>c[2]),[0,1,2]);
  assert.ok(cues('retract')[0][0]>cues('action').at(-1)[0]);
  assert.equal(sequence.at(-2)[1],'reset');
  assert.equal(sequence.at(-1)[0],35700);
});

test('The edge trails the tab in transit and rejoins it after a reversal at both refresh rates',()=>{
  for(const hz of [60,120]){
    let lens=[1,0],rim=[1,0];
    for(let i=0;i<hz*.1;i++){
      lens=stepSpring(lens,3,1/hz,springs.lens);
      rim=stepSpring(rim,3,1/hz,springs.rim);
    }
    assert.ok(lens[0]-rim[0]>.18 && lens[1]>0);
    assert.ok(stepSpring(lens,0,.001,springs.lens)[0]>lens[0]);
    for(let i=0;i<hz*1.5;i++){
      lens=stepSpring(lens,0,1/hz,springs.lens);
      rim=stepSpring(rim,0,1/hz,springs.rim);
    }
    assert.ok(Math.max(Math.abs(lens[0]),Math.abs(rim[0]))<.0001);
  }
});
