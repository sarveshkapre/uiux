import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { switchSize, response, overshoot, separation, typeSize, lensSpan, topicForHash, topics } from '../app/uiux/math/model.js';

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
