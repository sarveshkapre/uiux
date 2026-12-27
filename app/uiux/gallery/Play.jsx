import { useEffect, useId, useRef, useState } from 'react';
import { Glyph, Segments, down } from './Parts';
import { useTween } from './motion';

const series = [
  [63,58,40,52,37,43,30,36,18,21,8],
  [71,50,61,43,46,24,46,28,24,35,14],
  [52,67,54,55,32,19,33,27,39,19,6]
];

export function Audience() {
  const [range, setRange] = useState(0);
  const tween = useTween(range);
  const users = useTween([1240,1860,2880][range]);
  const id = useId();
  const data = series[Math.floor(tween)].map((y,i) =>
    y + (series[Math.ceil(tween)][i] - y) * (tween % 1));
  const path = 'M0 ' + data[0] + data.slice(1).map((y,i) =>
    ' c10 0 10 ' + (y-data[i]) + ' 20 ' + (y-data[i])).join('');
  return <div className="g-tile g-users">
    <strong>Active users</strong>
    <div className="g-line"><span className="g-number">{Math.round(users).toLocaleString('en-US')}</span>
      <span className="g-change">+{[12.5,16,21.5][range]}%</span></div>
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
  const [step, next] = useState(0);
  const progress = useTween([.1,.46,.82,1][step], 1200);
  return <button className="g-tile g-flight" onClick={() => next((step+1)%4)} aria-label={step === 3 ? 'Replay flight' : 'Advance flight to Porto'}>
    <span>LHR<small>London</small></span>
    <span>
      <svg viewBox="0 0 100 32" fill="none" aria-hidden="true">
        <path d="M8 17H92" stroke="var(--muted)" strokeDasharray="2 3"/>
        <path d="M8 17H92" stroke="var(--blue)" pathLength="1" strokeDasharray={progress+' 1'}/>
        <path d="M-13 -6L-11 -6L-6 -2L-1 -2L-6 -13H-2L5 -2Q18 -2 13 1L5 2L-2 13H-6L-1 2L-6 2L-11 6H-13L-11 0Z"
          fill="var(--blue)" transform={'translate('+(14 + progress*72)+' 17)'}/>
      </svg>
      <small>{progress === 1 ? 'Landed' : Math.round(150 * (1-progress)) + ' min left'}</small>
    </span>
    <span>OPO<small>Porto</small></span>
  </button>;
}

export function TypeTools() {
  const [styles, setStyles] = useState([false,false,false]);
  const [size, setSize] = useState(14);
  const [align, setAlign] = useState(0);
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
      style={{fontSize:size, textAlign:['left','center','right'][align], fontWeight:styles[0] ? 750 : 400,
        fontStyle:styles[1] ? 'italic' : 'normal', textDecoration:styles[2] ? 'underline' : 'none'}}/>
  </div>;
}

const minutes = [155,110,210,165,190,120,150];
const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
export function Focus() {
  const [day, setDay] = useState(null);
  const m = day === null ? minutes.reduce((a,b) => a+b) : minutes[day];
  return <div className="g-tile g-focus">
    <div className="g-line"><strong>{day === null ? 'Weekly focus' : days[day]}</strong>
      <span>{Math.floor(m/60)}h {String(m%60).padStart(2,'0')}m</span></div>
    <div>{days.map((label,i) => <button key={label} aria-label={label+' focus'} aria-pressed={day === i}
      style={{'--height':minutes[i]/3 + '%'}} onClick={() => setDay(day === i ? null : i)}>
      <i/>{label[0]}
    </button>)}</div>
  </div>;
}

export function Basketball() {
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    if (!phase) return;
    const timer = setTimeout(() => setPhase(phase === 1 ? 2 : 0), phase === 1 ? 930 : 1450);
    return () => clearTimeout(timer);
  }, [phase]);
  return <button className="g-tile g-basket" data-phase={phase} aria-live="polite"
    onClick={() => {if (!phase) setPhase(1);}}>
    <svg viewBox="0 0 24 24" aria-hidden="true" className="g-ball" stroke="currentColor" fill="none" strokeWidth="1.5">
      <circle cx="12" cy="12" r="10.5"/><path d="M12 2v20M2 12h20M5 4q10 8 0 16M19 4Q9 12 19 20"/>
    </svg>
    {['Shoot a three','Deep three','Swish +3'][phase]}
    <svg className="g-hoop" viewBox="0 0 34 30" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M2 7h27l-4 18H7zM3 7l12 18M13 7l12 18M29 7L17 25M19 7L7 25M2 7h30V0"/>
    </svg>
  </button>;
}

export function Hello() {
  const [greet, setGreet] = useState(false);
  const button = useRef(null);
  useEffect(() => {
    const el = button.current;
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    function look(event) {
      if (media.matches || event.pointerType === 'touch') return;
      const rect = el.getBoundingClientRect();
      if (rect.top > innerHeight || rect.bottom < 0) return;
      const x = event.clientX - rect.left - rect.width/2 + 34;
      const y = event.clientY - rect.top - rect.height/2;
      const distance = Math.max(40, Math.hypot(x,y));
      el.style.setProperty('--x', x*3.5/distance+'px');
      el.style.setProperty('--y', y*3.5/distance+'px');
    }
    window.addEventListener('pointermove', look);
    return () => window.removeEventListener('pointermove', look);
  }, []);
  useEffect(() => {
    if (!greet) return;
    const timer = setTimeout(() => setGreet(false), 1800);
    return () => clearTimeout(timer);
  }, [greet]);
  return <button className="g-tile g-hello" ref={button} onClick={() => setGreet(!greet)} aria-live="polite">
    <span key={String(greet)}><i/><i/></span>{greet ? 'Hello there!' : 'Say hello'}
  </button>;
}
