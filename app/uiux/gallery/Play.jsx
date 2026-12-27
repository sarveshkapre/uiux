import { useEffect, useId, useRef, useState } from 'react';
import { Glyph, Segments, down } from './Parts';
import { useCue, useSpring, usePlayback, useProgress } from './motion';
import { clamp } from './physics';

const series = [
  [62,65,56,30,37,45,21,14,26,39,34,31,24,31,26,37,22,23,18,7,12,21,18,24,23,16,6,12,10,21,25],
  [70,52,59,34,25,45,43,36,41,20,31,40,30,43,52,33,12,18,21,31,24,42,27,21,13,17,11,28,15,18,11],
  [66,69,62,74,75,59,42,45,39,41,36,43,56,53,55,51,40,31,36,28,23,26,15,10,8,3,15,28,33,32,36]
];

export function Audience() {
  const [range, setRange] = useState(0);
  useCue('users', setRange);
  const tween = clamp(useSpring(range, 'chart'),0,2);
  const users = useSpring([1240,1860,2880][range], 'chart');
  const change = useSpring([12.5,16,21.5][range], 'chart');
  const id = useId();
  const data = series[Math.floor(tween)].map((y,i) =>
    y + (series[Math.ceil(tween)][i] - y) * (tween % 1));
  // Cubic interpolation shares tangents so the curve stays smooth through a range change.
  const dx = 200 / (data.length-1);
  const point = i => data[clamp(i,0,data.length-1)];
  const path = 'M0 ' + data[0] + data.slice(1).map((y,i) =>
    ' C'+[(i+1/3)*dx, data[i]+(y-point(i-1))/6, (i+2/3)*dx, y-(point(i+2)-data[i])/6, (i+1)*dx, y].join(' ')).join('');
  return <div className="g-tile g-users">
    <strong>Active users</strong>
    <div className="g-line"><span className="g-number">{Math.round(users).toLocaleString('en-US')}</span>
      <span className="g-change">+{change.toFixed(1)}%</span></div>
    <svg viewBox="-1 -4 208 86" aria-hidden="true" style={{color:range ? 'var(--blue)' : 'currentColor'}}>
      <defs><linearGradient id={id} x2="0" y2="1">
        <stop stopColor="currentColor" stopOpacity=".16"/><stop offset="1" stopColor="currentColor" stopOpacity="0"/>
      </linearGradient></defs>
      <path d={path+'V80H0Z'} fill={'url(#'+id+')'}/>
      <path d={path} fill="none" stroke="currentColor" strokeWidth="2.4"/>
      <circle cx="200" cy={data.at(-1)} r="4.5" fill="var(--blue)" stroke="var(--tile)" strokeWidth="2"/>
    </svg>
    <Segments label="Active users period" options={['7d','14d','30d']} selected={range} choose={setRange}/>
  </div>;
}

export function Flight() {
  const [run, start] = useState(0);
  const progress = useProgress(run, 5400);
  const takeoff = () => start(n => n+1);
  useCue('flight', takeoff);
  return <button className="g-tile g-flight" onClick={takeoff} aria-label={progress === 1 ? 'Replay flight' : 'Advance flight to Porto'}>
    <span>LHR<small>London</small></span>
    <span>
      <svg viewBox="0 0 100 32" fill="none" aria-hidden="true">
        <path d="M8 17H92" stroke="var(--muted)" strokeDasharray="2 3"/>
        <path d="M8 17H92" stroke="var(--blue)" pathLength="1" strokeDasharray={progress+' 1'}/>
        {[8,92].map(cx => <circle key={cx} cx={cx} cy="17" r="2.3" stroke="currentColor" strokeWidth="1.6" fill="var(--tile)"/>)}
        <path d="M-13 -6L-11 -6L-6 -2L-1 -2L-6 -13H-2L5 -2Q18 -2 13 1L5 2L-2 13H-6L-1 2L-6 2L-11 6H-13L-11 0Z"
          fill="var(--blue)" transform={'translate('+(8 + progress*84)+' 17)'}/>
      </svg>
      <small>{progress === 1 ? 'Landed' : Math.round(135 * (1-progress)) + ' min left'}</small>
    </span>
    <span>OPO<small>Porto</small></span>
  </button>;
}

export function TypeTools() {
  const [styles, setStyles] = useState([true,false,false]);
  const [size, setSize] = useState(14);
  const [align, setAlign] = useState(null);
  useCue('italic', () => setStyles([false,true,false]));
  const [visible, show] = useState(false);
  return <div className="g-tile g-type" onFocus={() => show(true)} onClick={event => {
      if (event.target.closest('button')) event.target.closest('button').focus();
    }}
    onBlur={e => {if (!e.currentTarget.contains(e.relatedTarget)) show(false);}}
    onKeyDown={e => {if (e.key === 'Escape') e.target.blur();}}>
    <label>{size}px <Glyph d={down}/>
      <select aria-label="Font size" value={size} onChange={e => setSize(+e.target.value)}>
        {[12,14,16,18,22].map(n => <option key={n} value={n}>{n}px</option>)}
      </select>
    </label>
    {['Bold','Italic','Underline'].map((name,i) => <button key={name} aria-label={name}
      aria-pressed={styles[i]} onClick={() => setStyles(styles.map((v,j) => i === j ? !v : v))}>
      {name[0]}
    </button>)}
    {['left','center','right'].map((name,i) => <button key={name} aria-label={'Align '+name}
      aria-pressed={align === i} onClick={() => setAlign(i)}>
      <Glyph d={'M3 5h18M'+(3+i*4)+' 12h10M3 19h18'}/>
    </button>)}
    <input aria-label="Format sample" hidden={!visible} defaultValue="A quiet afternoon" maxLength={40}
      style={{fontSize:size, textAlign:['left','center','right'][align ?? 0], fontWeight:styles[0] ? 750 : 400,
        fontStyle:styles[1] ? 'italic' : 'normal', textDecoration:styles[2] ? 'underline' : 'none'}}/>
  </div>;
}

const minutes = [145,185,215,135,190,125,105];
const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
export function Focus() {
  const [day, setDay] = useState(null);
  useCue('focus', () => setDay(4));
  const m = day === null ? minutes.reduce((a,b) => a+b) : minutes[day];
  return <div className="g-tile g-focus">
    <strong>Weekly focus</strong>
    <span className="g-number g-in" key={m}>{day !== null && days[day]+' · '}{Math.floor(m/60)}h {String(m%60).padStart(2,'0')}m</span>
    <div>{days.map((label,i) => <button key={label} aria-label={label+' focus'} aria-pressed={day === i} data-active={(day ?? 3) === i}
      style={{'--height':(day === null ? [45,56,69,42,29,46,35][i] : minutes[i]/3) + '%'}} onClick={() => setDay(day === i ? null : i)}>
      <i/>{label[0]}
    </button>)}</div>
  </div>;
}

export function Basketball() {
  const [run, setRun] = useState(0);
  const t = useProgress(run, 2900, 1);
  const {rate} = usePlayback();
  const [score, setScore] = useState(false);
  function shoot() {
    if (t < 1) return;
    setScore(true);
    setRun(n => n+1);
  }
  useCue('basket', shoot);
  useEffect(() => {
    if (!score) return;
    const timer = setTimeout(() => setScore(false), 2950/rate);
    return () => clearTimeout(timer);
  }, [score, rate]);
  const phase = !score ? 0 : t < .43 ? 1 : 2;
  const flight = clamp((t-.11)/.32);
  const rise = 4*flight*(1-flight)*59 + flight*9;
  const fall = clamp((t-.43)/.08);
  return <button className="g-tile g-basket" data-phase={phase} aria-live="polite" onClick={shoot}>
    <span className="g-court" aria-hidden="true" />
    <svg style={{left:'calc('+100*flight+'% + '+(18-43*flight)+'px)',
      transform:'translate(-50%, '+(-rise+fall*18)+'px) rotate('+720*flight+'deg)'}}
      viewBox="0 0 24 24" aria-hidden="true" className="g-ball" stroke="currentColor" fill="none" strokeWidth="1.5">
      <circle cx="12" cy="12" r="10.5"/><path d="M12 2v20M2 12h20M5 4q10 8 0 16M19 4Q9 12 19 20"/>
    </svg>
    <span className="g-in" key={phase}>{['Shoot a three','Deep three','Swish!  +3'][phase]}</span>
    {phase === 2 && <span className="g-confetti" aria-hidden="true">
      {Array.from({length:16},(_,i) => <i key={i} style={{
        '--dx':Math.round(46*Math.sin(i*7.1))+'px', '--dy':Math.round(43*Math.cos(i*7.1))+'px',
        background:['#3866ff','#fa9052','#ef5398','#83cca6'][i%4]
      }}/>)}
    </span>}
    <svg className="g-hoop" viewBox="0 0 34 30" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M2 7h27l-4 18H7zM3 7l12 18M13 7l12 18M29 7L17 25M19 7L7 25M2 7h30V0"/>
    </svg>
  </button>;
}

export function Hello() {
  const [greet, setGreet] = useState(false);
  const button = useRef(null);
  const {rate} = usePlayback();
  useCue('hello', () => setGreet(true));
  useEffect(() => {
    const el = button.current;
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    function look(event) {
      if (media.matches || event.pointerType === 'touch') return;
      const rect = el.getBoundingClientRect();
      if (rect.top > innerHeight || rect.bottom < 0) return;
      const x = event.clientX - rect.left - rect.width + 40;
      const y = event.clientY - rect.top - rect.height/2;
      const distance = Math.max(40, Math.hypot(x,y));
      el.style.setProperty('--x', x*8/distance+'px');
      el.style.setProperty('--y', y*8/distance+'px');
    }
    window.addEventListener('pointermove', look);
    return () => window.removeEventListener('pointermove', look);
  }, []);
  useEffect(() => {
    if (!greet) return;
    const timer = setTimeout(() => setGreet(false), 1800/rate);
    return () => clearTimeout(timer);
  }, [greet, rate]);
  return <button className="g-tile g-hello" ref={button} onClick={() => setGreet(!greet)} aria-live="polite">
    <span key={String(greet)}><i/><i/></span>{greet ? 'Hello there!' : 'Say hello'}
  </button>;
}
