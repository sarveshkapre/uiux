'use client';

import { Navigation, Storage, PhotoPages, Postcards } from './Travel';
import { Revenue, AudioNote, Mug, Timer, Room } from './Studio';
import { Calendar, ControlCenter, Pulse, Transfer } from './Controls';
import { Audience, Flight, TypeTools, Focus, Basketball, Hello } from './Play';

import { useEffect, useRef, useState } from 'react';
import { Glyph, down } from './Parts';
import { Playback } from './motion';
import { cues } from './physics';

import Glass from '../glass/Glass';
import { sequence } from '../glass/model';

export default function Gallery() {
  return <>
    <Collection glass cues={sequence}><Glass /></Collection>
    <p className="ux-credit gallery-credit">Inspired by <a href="https://x.com/neropursue/status/2136770507726872718">Nero’s glass interactions</a></p>
    <Collection cues={cues}><Columns /></Collection>
  </>;
}

function Collection({ glass, cues, children }) {
  const [rate, setRate] = useState(1);
  const [session, setSession] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [bus, setBus] = useState(null);
  const clock = useRef({time:0,index:0});
  useEffect(() => {
    if (!playing) return;
    let last = performance.now(), frame;
    const position = clock.current;
    function tick(now) {
      position.time += Math.max(0, now - last) * rate;
      last = now;
      while (position.index < cues.length && cues[position.index][0] <= position.time) {
        const [,name,detail] = cues[position.index++];
        if (name === 'reset') { setSession(n => n + 1); continue; }
        if (name === 'end') { setPlaying(false); return; }
        bus.dispatchEvent(new CustomEvent(name, {detail}));
      }
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, rate, bus]);

  function replay() {
    clock.current = {time:0,index:0};
    setSession(n => n + 1);
    setBus(playing ? null : new EventTarget());
    setPlaying(!playing);
  }
  // Direct input takes over the existing demo state without resetting focus.
  function stop() { if (playing) setPlaying(false); }

  return <>
    <header className="ux-intro" id={glass ? 'glass' : 'widgets'}>
      {glass ? <h1>UI/UX</h1> : <h2>Widgets</h2>}
      <div className="g-playback">
        <button onClick={replay} aria-label={playing ? (glass ? 'Stop glass replay' : 'Stop gallery replay') : (glass ? 'Replay glass controls' : 'Replay all widgets')}>
          <Glyph fill="currentColor" d={playing ? 'M5 5h14v14H5z' : 'M6 4L20 12L6 20Z'} />
          {playing ? 'Stop' : 'Replay'}
        </button>
        <label>{rate}× <Glyph d={down}/>
          <select aria-label={glass ? 'Glass speed' : 'Gallery speed'} value={rate} onChange={e => setRate(+e.target.value)}>
            {[1,.5,.25].map(n => <option key={n} value={n}>{n}×</option>)}
          </select>
        </label>
      </div>
      {glass && <nav aria-label="Interaction studies">
        <a className="lk-link" href="#phone" onClick={stop}>Phone</a>
        <a href="#widgets" onClick={stop}>Widgets</a>
        <a href="#math" onClick={stop}>Math</a>
        <a href="#theme-toggle" onClick={stop}>Theme toggle</a>
        <a href="#music-player" onClick={stop}>Music player</a>
        <a href="https://github.com/sarveshkapre/uiux">GitHub <span aria-hidden="true">↗</span></a>
      </nav>}
    </header>
    <Playback.Provider value={{bus, rate, playing}}>
      <section key={session} aria-label={glass ? 'Glass controls' : 'Interactive widgets'} className={glass ? 'glass-kit' : 'gallery'} style={{'--duration':1/rate}}
        onPointerDownCapture={stop} onKeyDownCapture={stop} onClickCapture={stop}>
        {children}
      </section>
    </Playback.Provider>
  </>;
}

function Columns() {
  return <>
    <div className="tray">
      <Navigation />
      <Storage />
      <PhotoPages />
    </div>
    <div className="tray">
      <Revenue />
      <AudioNote />
      <Mug />
      <Timer />
      <Room />
    </div>
    <div className="tray">
      <Calendar />
      <ControlCenter />
      <Pulse />
      <Transfer />
      <Postcards />
    </div>
    <div className="tray">
      <Audience />
      <Flight />
      <TypeTools />
      <Focus />
      <Basketball />
      <Hello />
    </div>
  </>;
}
