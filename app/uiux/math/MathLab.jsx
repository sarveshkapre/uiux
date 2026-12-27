'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Picture } from '../gallery/Parts';
import { useSpring } from '../gallery/motion';
import { destinations } from '../gallery/travel';
import { topics, topicForHash, switchSize, separation, typeSize, lensSpan, response, overshoot, arcPoint, photoOffset } from './model.js';
import './math.css';

function Range({name, value, change, min, max, step=1, unit='', digits=0}) {
  const display = value.toFixed(digits) + unit;
  return <label className="um-range">
    <span>{name}</span><span>{display}</span>
    <input type="range" aria-label={name} min={min} max={max} step={step} value={value}
      aria-valuetext={display} onChange={e => change(e.target.valueAsNumber)} />
  </label>;
}

function Experiment({view, question, equation, children, note, reset}) {
  return <div className="um-layout">
    <div className="um-stage">{view}</div>
    <div className="um-settings">
      <div className="um-question">{question}</div>
      {children}
      <div className="um-result" aria-live="polite" aria-atomic="true">{equation}</div>
      <div className="um-caption">{note}</div>
      <button className="um-reset" onClick={reset}>Reset</button>
    </div>
  </div>;
}

function Geometry() {
  const [inset, set] = useState(3);
  const [on, flip] = useState(false);
  const {radius, height, travel} = switchSize(inset);
  const start = inset + 18.5, end = 62 - start;
  return <Experiment question="How far should the switch move?"
    view={<div className="um-geometry">
      <div className="um-radius" style={{flexDirection:on?"row-reverse":"row"}}><span>Thumb radius {radius} px</span><span>Track radius 16 px</span></div>
      <button className="um-track" role="switch" aria-label="Move the thumb" aria-checked={on} onClick={()=>flip(!on)}>
        <svg viewBox="0 0 62 32" fill="none" aria-hidden="true">
          <rect width="62" height="32" rx="16" className="um-shell" />
          <rect x={on ? inset : inset+travel} y={inset} width="37" height={height} rx={radius} className="um-ghost"/>
          <g className="um-thumb" style={{transform:'translateX('+(on ? travel : 0)+'px)'}}>
            <rect x={inset} y={inset} width="37" height={height} rx={radius}/>
            <path d={'M'+(on ? 46-travel : 16)+' 16v-'+radius}/>
            <circle cx={on ? 46-travel : 16} cy="16" r=".52" />
          </g>
          <g className="um-rail"><path d={'M'+(on ? 16 : 46)+' 16V0'}/><circle cx={on ? 16 : 46} cy="16" r=".52"/></g>
          <path className="um-guides" d={'M'+start+' '+(32-inset)+'V35 M'+end+' '+(32-inset)+'V35'}/>
          <path stroke="currentColor" d={'M'+start+' 35H'+end+' m0 -1v2 M'+start+' 34v2'}/>
        </svg>
      </button>
      <div className="um-distance">{travel} px travel</div>
    </div>}
    equation={<>62 − 37 − 2 × {inset} = <b>{travel} px</b></>}
    note={<>The 62 px track has a {inset} px gap at each end. Tap the switch to check both stops. The thumb stays 37 px wide.</>}
    reset={()=>{set(3);flip(false)}}>
    <Range name="Inset" min={1} max={8} value={inset} change={set} unit=" px" />
  </Experiment>;
}

function Spacing() {
  const [padding, pad] = useState(20);
  const [gap, space] = useState(0);
  const total = separation(padding,gap);
  return <Experiment question="Where does the gap come from?"
    view={<div className="um-spacing" style={{'--pad':padding+'px','--gutter':gap+'px','--space':total+'px'}}>
      <div className="um-values">
        <span>May<strong>$3,250</strong></span>
        <div className="um-space" aria-hidden="true"><i/><i/></div>
        <span>June<strong>$4,030</strong></span>
      </div>
      <div className="um-span"/><div>{total} px</div>
      <div className="um-key"><span>Padding</span><span>Grid gap</span></div>
    </div>}
    equation={<>{padding} + {gap} + {padding} = <b>{total} px</b></>}
    note="Try two ways to make 40 px. Use 20 px on each side, then try a 40 px grid gap with no padding."
    reset={()=>{pad(20);space(0)}}>
    <Range name="Padding per side" max={28} min={0} step={2} value={padding} change={pad} unit=" px"/>
    <Range name="Grid gap" max={40} min={0} step={2} value={gap} change={space} unit=" px"/>
  </Experiment>;
}

function Typography() {
  const [ratio, set] = useState(1.25);
  const [leading, lead] = useState(1.5);
  const size = typeSize(ratio,3);
  return <Experiment question="What makes a heading feel larger?"
    view={<div className="um-type">
      <span style={{fontSize:typeSize(ratio,1)+'px'}}>Field notes</span>
      <strong style={{fontSize:size+'px'}}>The blue hour</strong>
      <div style={{lineHeight:leading}}>For a few minutes after sunset the snow holds more light than the sky. By the time I reach the lake, the two are the same blue.</div>
    </div>}
    equation={<>16 × {ratio.toFixed(2)}³ ≈ <b>{size.toFixed(1)} px</b></>}
    note={<>The heading sits three steps above the 16 px body. The lines of the paragraph are {(leading*16).toFixed(1)} px apart.</>}
    reset={()=>{set(1.25);lead(1.5)}}>
    <Range name="Type ratio" min={1} max={1.5} step={.01} value={ratio} change={set} unit="×" digits={2}/>
    <Range name="Body line height" min={1.1} max={2} step={.05} value={leading} change={lead} unit="×" digits={2}/>
  </Experiment>;
}

const duration = 1600;
function Springs() {
  const [period, tune] = useState(440);
  const [damping, damp] = useState(.4);
  const [time, seek] = useState(0);
  const [running, play] = useState(false);
  const frame = useRef();
  function stop() { cancelAnimationFrame(frame.current); play(false); }
  useEffect(()=>()=>cancelAnimationFrame(frame.current),[]);
  function replay() {
    stop();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {seek(duration);return;}
    const start = performance.now();
    play(true);
    function tick(now) {
      const t = Math.max(0, Math.min(duration,now-start));
      seek(Math.round(t));
      if(t < duration) frame.current = requestAnimationFrame(tick);
      else play(false);
    }
    frame.current = requestAnimationFrame(tick);
  }
  const at = t => response(t,period,damping);
  const y = t => 144 - 84*at(t);
  const x = t => 8 + 304*t/duration;
  const curve = useMemo(() => Array.from({length:201},(_,i)=>
    (8 + 304*i/200)+','+(144 - 84*response(i*8,period,damping))
  ).join(' '),[period,damping]);
  return <Experiment question="How much bounce feels right?"
    view={<div className="um-spring">
      <div className="um-motion"><i/><b style={{left:(6+55*at(time))+'%'}}/></div>
      <svg viewBox="0 0 320 156" role="img" aria-label="Position over 1.6 seconds. The dashed line marks the target.">
        <path d="M8 144H312" className="um-axis"/>
        <path d="M8 60H312" strokeDasharray="4 4" className="um-axis"/>
        <polyline points={curve} stroke="var(--um-blue)" strokeWidth="2" fill="none"/>
        <path d={'M'+x(time)+' 144V'+y(time)} className="um-axis"/>
        <circle cx={x(time)} cy={y(time)} r="4.5" fill="var(--um-blue)"/>
      </svg>
      <div className="um-clock"><button className="um-play" onClick={running?stop:replay}>{running?'Pause':'Replay'}</button>
        <input aria-label="Spring time" type="range" value={time} min="0" max={duration} step="1" aria-valuetext={time+' ms'}
          onChange={e=>{stop();seek(e.target.valueAsNumber)}}/>
        <span>{time} ms</span>
      </div>
    </div>}
    equation={<><b>{overshoot(damping).toFixed(1)}%</b> overshoot</>}
    note="The dashed line marks the target. Scrub the timeline to follow the dot. A damping ratio of 1 removes the bounce."
    reset={()=>{stop();tune(440);damp(.4);seek(0)}}>
    <Range name="Damping ratio" min={.2} max={1} step={.01} value={damping} change={damp} digits={2}/>
    <Range name="Natural period" min={240} max={720} step={10} value={period} change={tune} unit=" ms"/>
  </Experiment>;
}

function Glass() {
  const [zoom, magnify] = useState(1.35);
  const [blur, soften] = useState(1);
  const [position, move] = useState(65);
  function drag(event) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const {left,width} = event.currentTarget.getBoundingClientRect();
    move(Math.max(24,Math.min(76,Math.round((event.clientX-left)*100/width))));
  }
  const span = lensSpan(44,zoom).toFixed(1);
  return <Experiment question="What makes a lens feel like glass?"
    view={<div className="um-glass" role="img" aria-label="A circular magnifier over snow-covered peaks"
      style={{'--position':position+'%','--zoom':zoom,'--blur':blur+'px'}}
      onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);drag(e)}} onPointerMove={drag}>
      <div><i/></div><b/>
    </div>}
    equation={<>44% ÷ {zoom.toFixed(2)} ≈ <b>{span}%</b></>}
    note="Drag across a peak. The lens spans 44% of the frame. Zoom changes how much it shows. Blur softens the detail."
    reset={()=>{magnify(1.35);soften(1);move(65)}}>
    <Range name="Magnification" min={1} max={2} step={.05} value={zoom} change={magnify} digits={2} unit="×"/>
    <Range name="Blur" min={0} max={10} step={.5} value={blur} change={soften} digits={1} unit=" px"/>
    <Range name="Lens position" min={24} max={76} value={position} change={move} unit="%"/>
  </Experiment>;
}

function ArcPhotos({radius, angle, guides, selected, select}) {
  const position = useSpring(selected, 'slide');
  const drag = useRef(null);
  const count = destinations.length;
  const active = ((selected % count) + count) % count;
  const points = [-2,-1,0,1,2].map(slot => arcPoint(slot, radius, angle));
  function start(e) {
    if (!e.isPrimary || e.button !== 0) return;
    const photo = e.target.closest('[data-photo]');
    drag.current = {x:e.clientX, y:e.clientY, photo:photo?.dataset.photo};
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function finish(e) {
    if (!e.isPrimary || !drag.current) return;
    const {x,y,photo} = drag.current;
    drag.current = null;
    const dx = e.clientX - x;
    if (Math.abs(e.clientY - y) > Math.max(10, Math.abs(dx))) return;
    if (Math.abs(dx) >= 24) select(n => n - Math.sign(dx));
    else if (photo != null) select(n => n + photoOffset(Number(photo), n, count));
  }
  function key(e) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    select(n => n + (e.key === 'ArrowLeft' ? -1 : 1));
  }
  return <div className="um-arc" role="group" aria-label="Photo carousel" onKeyDown={key}>
    <div className="um-arc-plot" aria-hidden="true" onPointerDown={start} onPointerUp={finish}
      onLostPointerCapture={()=>{drag.current=null}}>
      {destinations.map((title,i) => {
        const slot = photoOffset(i, position, count);
        const distance = Math.abs(slot);
        if (distance >= 3) return null;
        const point = arcPoint(slot, radius, angle);
        const scale = 1 + .25 * Math.max(0, 1-distance)**2;
        return <span key={title} data-photo={i} className="um-arc-photo" style={{
          left:point.x+'%', top:2*point.y+'%', zIndex:Math.round(100*(3-distance)),
          transform:'translate(-50%,-50%) rotate('+point.angle+'deg) scale('+scale+')',
          opacity:Math.min(1, 3-distance)
        }}><Picture index={i}/></span>;
      })}
      {guides && <svg viewBox="0 0 100 50" className="um-arc-guides">
        {points.map(({x,y},i)=><g key={i}>
          <path d={'M'+x+' '+y+'V49'} strokeDasharray="1 1" className="um-arc-drop"/>
          <circle cx={x} cy={y} r=".87" fill="white" stroke="#17222e"/>
        </g>)}
        {points.slice(1).map(({x},i)=><path key={i} d={'M'+points[i].x+' 48v2m0 -1H'+x+'m0 -1v2'}
          stroke={i===0||i===3?'var(--um-warm)':'var(--um-blue)'}/>)}
      </svg>}
    </div>
    <div className="um-arc-labels" aria-hidden="true">
      {guides && [1,3].map(i=><span key={i} style={{left:(points[i].x+points[i+1].x)/2+'%'}}>
        {(points[i+1].x-points[i].x).toFixed(1)}%
      </span>)}
    </div>
    <div className="um-arc-nav">
      <button onClick={()=>select(n=>n-1)} aria-label="Previous photo">Previous</button>
      <div aria-live="polite" aria-atomic="true">{destinations[active]}<span>{active+1} / {count}</span></div>
      <button onClick={()=>select(n=>n+1)} aria-label="Next photo">Next</button>
    </div>
  </div>;
}

function Arcs() {
  const [radius, size] = useState(40);
  const [angle, turn] = useState(30);
  const [selected, select] = useState(3);
  const [guides, show] = useState(true);
  const first = arcPoint(1,radius,angle).x;
  const second = arcPoint(2,radius,angle).x;
  return <Experiment question="Why do the edges look crowded?"
    view={<ArcPhotos {...{radius,angle,selected,select,guides}}/>}
    equation={<><b>{(first-50).toFixed(1)}%</b> near the center, <b className="um-outer">{(second-first).toFixed(1)}%</b> at the edge</>}
    note="Each photo turns by the same angle. The lines measure the horizontal distance between centers as a share of the frame width. Try a smaller radius."
    reset={()=>{size(40);turn(30);select(3);show(true)}}>
    <Range name="Radius" min={28} max={40} value={radius} change={size} unit="%"/>
    <Range name="Angle per photo" min={18} max={34} value={angle} change={turn} unit="°"/>
    <label className="um-measure"><input type="checkbox" checked={guides} onChange={e=>show(e.target.checked)}/>Show measurements</label>
  </Experiment>;
}

const scenes = { geometry: Geometry, spacing: Spacing, typography: Typography, springs: Springs, glass: Glass, arcs: Arcs };

export function SwitchExample() {
  return <div className="um um-embedded"><Geometry/></div>;
}

export default function MathLab() {
  const [topic, select] = useState('geometry');
  useEffect(()=>{
    function sync() {
      const next = topicForHash(window.location.hash);
      if (next) select(next);
    }
    sync();
    window.addEventListener('hashchange',sync);
    return ()=>window.removeEventListener('hashchange',sync);
  },[]);
  const Scene = scenes[topic];
  return <section className="um um-lab" id="math" aria-labelledby="um-title">
    {Object.keys(topics).map(key=><span className="um-anchor" key={key} id={'math-'+key}/>)}
    <h2 id="um-title">The mathematics behind UI/UX</h2>
    <nav aria-label="Math studies">{Object.entries(topics).map(([key,label])=>
      <a key={key} href={'#math-'+key} aria-current={topic===key?'location':undefined} onClick={()=>select(key)}>{label}</a>)}</nav>
    <Scene/>
    <div className="um-reading">
      <a href="https://sarveshkapre.com/blogs/mathematics-behind-ui-ux/">Read the math behind the controls</a>
      <a href="https://sarveshkapre.com/blogs/what-makes-a-clean-interface/">What makes an interface feel clean?</a>
    </div>
  </section>;
}
