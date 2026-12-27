import { useState, useEffect } from 'react';
import { Segments, Glyph, down, bluetooth, check } from './Parts';
import { useSpring, useCue, usePlayback } from './motion';

const months = ['June','July','August'];
const weekdays = ['SUN','MON','TUE','WED','THU','FRI','SAT'];
export function Calendar() {
  const [month, setMonth] = useState(0);
  const [day, setDay] = useState(1);
  useCue('date', setDay);
  const days = Array.from({ length: 4 }, (_, i) => {
    const date = new Date(Date.UTC(2025, month + 5, i + 5));
    return <span key={i}><small>{weekdays[date.getUTCDay()]}</small>0{i+5}</span>;
  });
  return <div className="g-tile g-calendar">
    <button onClick={() => setMonth((month + 1) % 3)}>{months[month]} <Glyph d={down}/></button>
    <Segments label={months[month] + ' 2025'} options={days} selected={day} choose={setDay}/>
  </div>;
}

const controls = [
  ['Wi-Fi', 'M2 8Q12 -1 22 8M5 12Q12 5 19 12M8 16Q12 12 16 16M12 19v.1'],
  ['Bluetooth', bluetooth],
  ['Airplane mode', 'M11 9V4q1-5 2 0v5l9 6v1l-9-3v6l3 2v1l-4-1-4 1v-1l3-2v-6l-9 3v-1z'],
  ['Do not disturb', 'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z']
];
const sound = 'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14';
const light = 'M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.4 1.4m13.2 13.2L20 20M4 20l1.4-1.4M18.6 5.4L20 4';
export function ControlCenter() {
  const [enabled, setEnabled] = useState([true,true,false,false]);
  const [levels, setLevels] = useState([46,68]);
  useCue('levels', index => setLevels([[46,68],[68,53],[86,29]][index]));
  useCue('moon', () => setEnabled([true,true,false,true]));
  const fills = [useSpring(levels[0]),useSpring(levels[1])];
  return <div className="g-tile g-controls" role="group" aria-label="Control center demo">
    <div>{controls.map(([name,path],i) => <button key={name} aria-label={name} aria-pressed={enabled[i]}
      onClick={() => setEnabled(enabled.map((v,j) => i === j ? !v : v))}>
      <Glyph key={String(enabled[i])} d={path} fill={i >= 2 ? 'currentColor' : 'none'} />
    </button>)}</div>
    {['Volume','Brightness'].map((name,i) => <label key={name}>
      <span style={{height:fills[i]+'%'}}/>
      <Glyph d={i ? light : sound} style={{color:fills[i] < 25 ? 'var(--ink)' : 'var(--tile)'}}/>
      <input type="range" aria-label={name} value={levels[i]} aria-valuetext={levels[i] + '%'}
        onChange={e => setLevels(levels.map((v,j) => j === i ? +e.target.value : v))}/>
    </label>)}
  </div>;
}

export function Pulse() {
  const [live, setLive] = useState(false);
  useCue('pulse', () => setLive(v => !v));
  const bpm = Math.round(useSpring(live ? 80 : 70, 'chart'));
  return <button className="g-tile g-pulse" aria-pressed={live} aria-label="Live heart rate preview" onClick={() => setLive(!live)}>
    <span className="g-line"><strong><Glyph d="M12 21L3 12C-2 4 7 0 12 6C17 0 26 4 21 12Z"
      fill={live ? 'currentColor' : 'none'}/> Heart rate</strong><small><i/> Live</small></span>
    <span className="g-number">{bpm} <small>bpm</small></span>
    <svg aria-hidden="true" viewBox="0 0 151 56" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
      <g>{[-1,0,1,2,3].map(n => <path key={n} transform={'translate(' + 70 * n + ')'}
        d="M0 32h14q6 0 8-5q4-9 7 0t5 3l4-25q1-6 2 0l4 44q1 6 2 0l4-14q1-3 6-3h14"/>)}</g><circle cx="147" cy="32" r="3.5" fill="var(--blue)" stroke="var(--blue)"/>
    </svg>
  </button>;
}

export function Transfer() {
  const [value, setValue] = useState(64);
  const [running, setRunning] = useState(false);
  const {rate} = usePlayback();
  const complete = value >= 100;
  function toggle() {
    if (complete) setValue(0);
    setRunning(!running);
  }
  useCue('upload', toggle);
  useEffect(() => {
    if (!running) return;
    let frame, last = performance.now(), progress = value;
    function advance(now) {
      progress = Math.min(100, progress + Math.max(0,now-last)*rate*.026);
      last = now;
      setValue(progress);
      if (progress < 100) frame = requestAnimationFrame(advance);
      else setRunning(false);
    }
    frame = requestAnimationFrame(advance);
    return () => cancelAnimationFrame(frame);
  }, [running, rate]);
  return <button className="g-tile g-transfer" data-done={complete}
    aria-label={complete ? 'Replay upload demo' : running ? 'Pause upload demo' : 'Resume upload demo'}
    onClick={toggle}>
    <span className="g-line"><strong><Glyph d="M12 15V2M6 8l6-6 6 6M3 13v7h18v-7"/> Uploading files</strong>
      {Math.floor(value)}%</span>
    <span className="g-progress"><i style={{width:value+'%'}}/></span>
    <small>{Math.round(value/4)} of 25 files</small>
    <span className="g-upload-action" key={String(running)+complete}>
      <Glyph d={complete ? check : running ? 'M8 6v12M16 6v12' : 'M7 4l12 8-12 8Z'}
        fill={running || complete ? 'none' : 'currentColor'}/>
    </span>
  </button>;
}
