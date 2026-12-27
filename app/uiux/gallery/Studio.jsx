import { Fragment, useEffect, useRef, useState } from 'react';
import { Glyph, Picture, down, bluetooth, check } from './Parts';
import { useInterval, useTween } from './motion';

const columns = Array.from({length: 36}, (_, i) => {
  const hist = (a, b) => Math.round(9 + 4 * Math.sin(i * a) + 3 * Math.cos(i * b) + i / 7);
  return [hist(.27, .54), hist(.38, .21)];
});

export function Revenue() {
  const [week, setWeek] = useState(false);
  const values = week ? [['Mon', '$560'], ['Tue', '$795']] : [['May', '$3,250'], ['Jun', '$4,030']];
  return <button className="g-tile g-revenue" aria-label="Weekly revenue" aria-pressed={week} onClick={() => setWeek(!week)}>
    <span className="g-line"><strong>Revenue</strong><span>{week ? 'Weekly' : 'Monthly'} <Glyph d={down}/></span></span>
    <span className="g-dots" aria-hidden="true">
      {columns.map((pair, i) => <i key={i} style={{ height: pair[Number(week)] * 5, transitionDelay:i * 6 + 'ms' }}/>)}
    </span>
    <span className="g-line">{values.map(([month, value]) =>
      <span key={month}><small>{month}</small>{value}</span>)}
      <span className="g-change">{week ? '+42%' : '+24%'}</span>
    </span>
  </button>;
}

// An original six-second plucked chord pattern. No microphone or audio downloads.
function melody(ctx) {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 6, ctx.sampleRate);
  const samples = buffer.getChannelData(0);
  const notes = [0,7,14,16,19,16,7,2,-3,4,9,11,16,14,9,4];
  notes.forEach((note, i) => {
    const start = Math.floor(ctx.sampleRate * i * .375);
    const pitch = 2 * Math.PI * 220 * 2 ** (note / 12);
    for (let j = start; j < Math.min(samples.length, start + ctx.sampleRate); j++) {
      const t = (j - start) / ctx.sampleRate;
      const fade = Math.min(1, t * 180, (samples.length - j) / 800);
      samples[j] += .22 * Math.sin(pitch * t) * Math.exp(-5 * t) * fade;
    }
  });
  return buffer;
}

export function AudioNote() {
  const audio = useRef(null);
  const [running, setRunning] = useState(false);
  const [time, setTime] = useState(0);
  useEffect(() => () => { audio.current?.ctx.close(); }, []);
  useInterval(() => {
    const {ctx, start} = audio.current;
    setTime(Math.min(6, ctx.currentTime - start));
  }, running ? 50 : null);

  function play(offset) {
    if (!audio.current) {
      const ctx = new AudioContext();
      audio.current = {ctx, clip:melody(ctx)};
    }
    const session = audio.current;
    session.ctx.resume();
    session.source?.stop();
    const source = session.ctx.createBufferSource();
    source.buffer = session.clip;
    source.connect(session.ctx.destination);
    session.source = source;
    session.start = session.ctx.currentTime - offset;
    source.onended = () => {
      if (session.source === source) {
        setRunning(false);
        setTime(0);
      }
    };
    source.start(0, offset);
    setRunning(true);
  }

  function toggle() {
    if (!running) return play(time >= 6 ? 0 : time);
    const {source, ctx, start} = audio.current;
    source.onended = null;
    source.stop();
    const position = ctx.currentTime - start;
    setTime(position >= 6 ? 0 : position);
    setRunning(false);
  }

  return <div className="g-tile g-audio">
    <button aria-label={running ? 'Pause audio note' : 'Play audio note'} onClick={toggle}>
      <Glyph d={running ? 'M6 5h3v14H6zM15 5h3v14h-3z' : 'M7 5L19 12L7 19Z'} fill="currentColor"/>
    </button>
    <label>
      {Array.from({length:38}, (_,i) => <i key={i} style={{
        height: Math.round(5 + 24 * Math.abs(Math.sin(i * .27) * Math.cos(i * 1.5))),
        background: i < time * 38 / 6 ? 'var(--blue)' : undefined
      }}/>)}
      <input aria-label="Audio position" type="range" min="0" max="6" step=".01" value={time}
        onChange={e => {
          const offset = +e.target.value;
          setTime(offset);
          if (running) play(offset);
        }}/>
    </label>
    <span>0:0{Math.ceil(6 - time)}</span>
  </div>;
}

export function Mug() {
  const [target, setTarget] = useState(40);
  const [temp, setTemp] = useState(32);
  const [active, setActive] = useState(false);
  useInterval(() => setTemp(t => t + Math.sign(target - t)), active && temp !== target ? 380 : null);
  function change(value) {
    setActive(true);
    setTarget(Math.max(32, Math.min(62, value)));
  }
  function drag(event) {
    const r = event.currentTarget.getBoundingClientRect();
    const angle = Math.atan2(r.right - event.clientX, r.bottom - event.clientY);
    change(62 - Math.round(60 * angle / Math.PI));
  }
  const theta = (target - 32) * Math.PI / 60;
  const x = 116 - 100 * Math.cos(theta), y = 116 - 100 * Math.sin(theta);
  return <div className="g-tile g-mug">
    <strong>Studio mug</strong><small><Glyph d={bluetooth}/> Connected</small>
    <span className="g-number">{temp}°C</span>
    <div role="slider" tabIndex={0} aria-label="Mug temperature" aria-valuenow={target} aria-valuetext={target + '°C'}
      aria-valuemin="32" aria-valuemax="62"
      onPointerDown={e => {e.currentTarget.setPointerCapture(e.pointerId); drag(e);}}
      onPointerMove={e => {if (e.currentTarget.hasPointerCapture(e.pointerId)) drag(e);}}
      onKeyDown={e => {
        const next = {ArrowRight:target+1, ArrowUp:target+1, ArrowLeft:target-1, ArrowDown:target-1, Home:32, End:62};
        if (Object.hasOwn(next, e.key)) {e.preventDefault(); change(next[e.key]);}
      }}>
      <svg viewBox="0 0 116 116" aria-hidden="true">
        {Array.from({length:31}, (_,i) => <path key={i} transform={'rotate(' + 3*i + ' 116 116)'}
          stroke={target >= i+32 ? 'currentColor' : 'var(--track)'} d="M11 116h10"/>)}
        <circle cx={x} cy={y} r="7" fill="var(--tile)" stroke="var(--blue)" strokeWidth="2.5"/>
        <text x="86" y="93" fontSize="13" textAnchor="middle" fill="currentColor">{target}°C</text>
      </svg>
    </div>
    <div className="g-line"><Glyph d="M2 6h18v12H2zM23 10v4M5 9h5v6H5z"/> Battery <span>47%</span></div>
  </div>;
}

export function Timer() {
  const [seconds, setSeconds] = useState(32);
  const [playing, setPlaying] = useState(false);
  const deadline = useRef(0);
  useInterval(() => {
    const left = Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000));
    setSeconds(left);
    if (!left) setPlaying(false);
  }, playing ? 100 : null);
  function toggle() {
    if (!playing) {
      deadline.current = Date.now() + 1000 * (seconds || 32);
      if (!seconds) setSeconds(32);
    }
    setPlaying(!playing);
  }
  return <button className="g-timer" onClick={toggle} aria-pressed={playing}
    aria-label={(playing ? 'Pause' : seconds ? 'Start' : 'Restart') + ' countdown, ' + seconds + ' seconds'}>
    {['00','00',String(seconds).padStart(2,'0')].map((digit,i) => <Fragment key={i}>
      {i > 0 && ':'}<span className="g-tile"><span key={digit}>{digit}</span></span>
    </Fragment>)}
  </button>;
}

const names = ['Nia','Kai','Elle','Jax','Theo','June','Milo','You'];
export function Room() {
  const [open, setOpen] = useState(false);
  const [joined, setJoined] = useState(false);
  const trigger = useRef(null);
  function close() { setOpen(false); trigger.current.focus(); }
  return <div className="g-room" onKeyDown={e => {if (e.key === 'Escape') close();}}
    onBlur={e => {if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);}}>
    <button className="g-tile g-avatars" ref={trigger} aria-label="After hours room preview" aria-expanded={open} onClick={() => {trigger.current.focus(); setOpen(!open);}}>
      {[8,9,10,11].map(i => <Picture key={i} index={i}/>)} +{joined ? 4 : 3}
      <Glyph d={down}/><span><Glyph d="M3 10v4m4-7v10m5-14v18m5-14v10m4-7v4"/></span>
    </button>
    {open && <div className="g-tile g-people" role="group" aria-label="After hours demo">
      <strong>After hours</strong><button aria-label="Close room" onClick={close}><Glyph d="M6 6l12 12M6 18L18 6"/></button>
      <div>{names.slice(0,joined ? 8 : 7).map((name,i) => <span key={name}><Picture index={8+i}/>{name}</span>)}</div>
      <button aria-pressed={joined} onClick={() => setJoined(!joined)}>{joined && <Glyph d={check}/>} {joined ? 'Connected · Leave' : 'Join room'}</button>
      <small>Preview only · Mic off</small>
    </div>}
  </div>;
}
