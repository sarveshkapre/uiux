import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { switchSize, response, overshoot, separation, typeSize, lensSpan, topicForHash, topics, arcPoint, photoOffset } from '../app/uiux/math/model.js';
import { destinations } from '../app/uiux/gallery/travel.js';

test('Equal turns keep equal chords while their horizontal projections shrink',()=>{
  assert.equal(arcPoint(1,40,30).x,70);
  assert.equal((arcPoint(2,40,30).x-70).toFixed(1),'14.6');
  for (let r=28; r<=40; r++) for (let a=18; a<=34; a++) {
    const [left, middle, right, outer] = [-1,0,1,2].map(n=>arcPoint(n,r,a));
    assert.deepEqual(middle,{x:50,y:13,angle:0});
    assert.ok(Math.abs(left.x + right.x - 100)<1e-8);
    const chord = (p,q) => Math.hypot(p.x-q.x,p.y-q.y);
    assert.ok(Math.abs(chord(middle,right)-chord(right,outer)) < 1e-8);
    assert.ok(outer.x>right.x && outer.x-right.x<right.x-middle.x);
    for (const p of [middle,right,outer]) {
      // Rotated 13 by 16.25 frames, with a 25% lift on the selection.
      const t = p.angle*Math.PI/180;
      const half = 6.5*(p===middle?1.25:1);
      const w = half*(Math.cos(t)+1.25*Math.sin(t));
      const h = half*(Math.sin(t)+1.25*Math.cos(t));
      assert.ok(p.x+w<100 && p.y-h>0 && p.y+h<48);
    }
  }
});

test('Wrapping crosses a single slot with no visible jump in either direction',()=>{
  const count=destinations.length;
  for (let n=-2*count; n<=2*count; n++) {
    const photo=(n+2*count)%count;
    assert.equal(photoOffset(photo,n,count),0);
    assert.equal(photoOffset((photo+1)%count,n,count),1);
    assert.equal(photoOffset((photo+count-1)%count,n,count),-1);
    assert.equal(photoOffset(photo,n+.5,count),-.5);
    for (let i=0;i<count;i++) {
      const before=photoOffset(i,n-.01,count), after=photoOffset(i,n+.01,count);
      if (Math.abs(before-after)>1) assert.ok(Math.min(Math.abs(before),Math.abs(after))>=3);
    }
  }
});

test('The thumb clears both ends equally as the inset changes',()=>{
  for(let inset=1;inset<=8;inset++){
    const {height,radius,travel} = switchSize(inset);
    assert.equal(inset+radius,16);
    assert.equal(height+2*inset,32);
    assert.equal(62-(inset+37+travel),inset);
  }
  assert.equal(switchSize(3).travel,19);
  assert.equal(switchSize(4).travel,17);
});

test('Padding, type and lens measurements remain in the original units',()=>{
  assert.equal(separation(20,0),separation(0,40));
  assert.equal(separation(20,40),80);
  assert.equal(typeSize(1.25,3),31.25);
  assert.equal(typeSize(1.5,0),16);
  assert.equal(lensSpan(44,2),22);
});

test('Spring peaks match their trace and critical damping stays finite and monotone',()=>{
  for (const period of [240,440,720]) {
    for (const ratio of [.2,.4,.8,.99,1]) {
      assert.equal(response(0,period,ratio),0);
      if (ratio<1) {
        const firstPeak = period/(2*Math.sqrt(1-ratio*ratio));
        assert.ok(Math.abs(100*(response(firstPeak,period,ratio)-1)-overshoot(ratio))<1e-8);
      }
      let previous=0;
      for (let t=0;t<=1600;t+=8) {
        const x=response(t,period,ratio);
        assert.ok(x>=0 && x<1.53);
        if (ratio===1) assert.ok(x>=previous && x<=1);
        previous=x;
      }
    }
  }
  assert.equal(overshoot(1),0);
});

test('Each experiment has a stable gallery target and the existing gallery stays first',()=>{
  const html=readFileSync('out/uiux/index.html','utf8');
  assert.equal(topicForHash('#math'),'geometry');
  assert.equal(topicForHash('#phone'),undefined);
  assert.ok(html.includes('href="#math"') && html.includes('id="math"'));
  assert.ok(html.indexOf('id="widgets"')<html.indexOf('id="math"'));
  for(const name of Object.keys(topics)){
    assert.equal(topicForHash('#math-'+name),name);
    assert.ok(html.includes('id="math-'+name+'"') && html.includes('href="#math-'+name+'"'));
  }
  assert.ok(html.includes('aria-label="Move the thumb"'));
});
