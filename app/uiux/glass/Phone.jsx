import { useState, useEffect, useRef } from 'react';
import { Glyph, check } from '../gallery/Parts';
import { useInterval, useCue, usePlayback, useSpring } from '../gallery/motion';
import { loop } from '../loop';
import { bell, clock, wrap } from './model';
import { Landscape } from './Album';
import Sheet from './Sheets';

const notes = [
  ['Silent','Ringer off','#ff625b','M3 3l18 18M6 7q-1 1-1 5v2l-2 3h12M10 3q10-1 9 11m-9 6q2 3 4 0'],
  ['Flashlight','On','#52a5ff','M6 2h12v4l-3 4v12H9V10L6 6ZM6 6h12M12 12v2'],
  ['Focus','Do Not Disturb','#9294ff','M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z'],
  ['Ringer','On','#ffac4a',bell]
];
const wifi='M2 8Q12 -1 22 8M5 12Q12 5 19 12M8 16Q12 12 16 16M11 19h2';
const sun='M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.4 1.4m13.2 13.2L20 20M4 20l1.4-1.4M18.6 5.4L20 4M7 12a5 5 0 1 0 10 0a5 5 0 1 0-10 0';
const apps = [
  ['Share project','M2 5h20v14H2zM2 5l10 9L22 5M2 19l7-8m6 0 7 8'],
  ['Tags','M3 3h10l9 9-10 10-9-9zM7 7h2v2H7z'],
  ['Sample code','M8 3 6 21M18 3l-2 18M3 9h18M3 15h18'],
  ['Photos','M4 3h16q2 0 2 2v14q0 2-2 2H4q-2 0-2-2V5q0-2 2-2M2 18l7-7 5 5 3-3 5 5M17 7a1.5 1.5 0 1 0 0 3 1.5 1.5 0 1 0 0-3'],
  ['Music','M9 17V5l11-2v12M9 8l11-2M9 17a3 3 0 1 1-6 0 3 3 0 0 1 6 0M20 15a3 3 0 1 1-6 0 3 3 0 0 1 6 0'],
  ['Get started','M12 6Q7 2 2 5v15q5-3 10 0 5-3 10 0V5Q17 2 12 6v14'],
  ['Timer','M12 6v6l4 2M12 3a9 9 0 1 0 .1 0M10 1h4'],
  ['Action',notes[1][3]]
];
const songs=['In Bloom','Above the Clouds','Slow Tide'];
function Player({state,setState}){
  const {rate,playing}=usePlayback();
  const [track,select]=useState(1), [elapsed,seek]=useState(74), [sound,setSound]=useState(false);
  const audio=useRef(null);
  const expanded=state==='open', progress=useSpring(+expanded,'island');
  const closing=state==='close', hidden=!expanded&&!closing;
  const animated=playing||sound;
  function silence(){audio.current?.close();audio.current=null;setSound(false)}
  function play(n,t){silence();audio.current=loop(n,t);setSound(true)}
  function change(dir){
    const n=wrap(track+dir,3);
    select(n);seek(0);
    if(sound)play(n,0);
  }
  useCue('island',name=>name==='next'?change(1):setState(name));
  useInterval(()=>seek(s=>s>=222?0:s+1),animated?1000/(sound?1:rate):null);
  useEffect(()=>()=>{audio.current?.close()},[]);
  return <div className="lk-player" data-hidden={hidden} inert={hidden} aria-hidden={hidden} style={{'--open':progress}}>
    <button className="lk-music" aria-label={expanded?'Collapse player':'Expand player'} aria-expanded={expanded}
      onClick={()=>setState(expanded?'close':'open')}>
      <span className="lk-art" key={track}><Landscape index={track}/></span>
      <span className="lk-song"><strong>{songs[track]}</strong><small>Northline</small></span>
      <span className="lk-bars" data-wave={animated} aria-hidden="true">
        {[45,87,60,100,56].map((height,i)=><i key={i} style={{height:height+'%',animationDelay:-i*.17+'s'}}/>)}
      </span>
    </button>
    <div className="lk-transport" inert={!expanded} aria-hidden={!expanded}>
      <label>{clock(elapsed)}
        <input type="range" aria-label="Seek track" value={elapsed} max={222} style={{'--played':elapsed/2.22+'%'}}
          onChange={e=>{const n=Number(e.target.value);seek(n);if(sound)play(track,n)}}/>3:42
      </label>
      <div>
        <button aria-label="Previous track" onClick={()=>change(-1)}><Glyph fill="currentColor" d="M11 5 2 12l9 7zm11 0-10 7 10 7z"/></button>
        <button aria-label={sound?'Pause track':'Play track'} onClick={()=>sound?silence():play(track,elapsed)}>
          <Glyph fill="currentColor" d={animated?'M6 4h4v16H6zM14 4h4v16h-4z':'M6 3l14 9-14 9z'}/></button>
        <button aria-label="Next track" onClick={()=>change(1)}><Glyph fill="currentColor" d="M2 5l10 7-10 7zm11 0 9 7-9 7z"/></button>
      </div>
    </div>
  </div>;
}
const prompt='Set a timer for 10s';
export default function Phone({anchor,sheet,setSheet}){
  const [state,mode]=useState('close'), [count,tick]=useState(0), [action,setAction]=useState(-1);
  const [weather,cycle]=useState(0),[length,type]=useState(0);
  const {rate}=usePlayback();
  const [label,detail,color,d]=notes[Math.max(0,action)];
  const notification=state==='action', timer=state==='timer';
  const ref=useRef(null);
  function announce(n){
    setAction(n);
    mode('action');
  }
  function next(){announce((action+1)%notes.length)}
  useCue('action',announce);
  useEffect(()=>{
    if(state==='open'||state==='close')return;
    if(timer)type(0);
    const id=setTimeout(()=>{if(timer)tick(10);mode('close')},(timer?1960:1050)/rate);
    return ()=>clearTimeout(id);
  },[state,action,rate]);
  useInterval(()=>type(n=>n+1),timer&&length<prompt.length?64/rate:null);
  useInterval(()=>{tick(n=>n-1);if(count===1&&state==='close')mode('done')},count>0?1000/rate:null);
  useEffect(()=>{
    if(!sheet)return;
    const previous=document.activeElement;
    ref.current?.querySelector('.lk-close')?.focus({preventScroll:true});
    return ()=>previous?.focus();
  },[sheet]);
  function launch(n){
    if(n==='Music')mode('open');
    else if(n==='Action')next();
    else if(n==='Timer')mode('timer');
    else setSheet(n);
  }
  const [city,temp,condition]=[['Lisbon',21,'Mostly sunny'],['Porto',18,'Clear skies'],['Faro',24,'Sunny']][weather];
  return <div id="phone" className="lk-device" ref={anchor} style={{'--signal':color}} onKeyDown={e=>{
    if(e.key==='Escape'){if(sheet)setSheet(false);else mode('close')}
  }}>
    <div className="lk-case" ref={ref}>
      <button className="lk-side" aria-label="Press side button" onClick={next} data-pressed={notification}/>
      <div className="lk-screen">
        <div className="lk-home" inert={!!sheet} aria-hidden={!!sheet}>
          <div className="lk-status"><b>9:41</b><span><Glyph d={wifi}/><Glyph fill="currentColor" d="M2 7h17v10H2zM22 10v4"/></span></div>
          <div className="lk-widgets">
            <button onClick={()=>cycle((weather+1)%3)} aria-label="Switch weather location">
              <span>{city}</span><strong key={city} className="lk-pop">{temp}°</strong>
              <Glyph d={sun} fill="currentColor"/><small>{condition}</small>
            </button>
            <button onClick={()=>setSheet('Calendar')} aria-label="Open calendar">
              <span>Tuesday</span><strong>22</strong><small>Design review<br/>10:30 to 11:00</small>
            </button>
          </div>
          <div className="lk-apps">{apps.map(([name,icon])=>
            <button key={name} aria-label={'Open '+name} title={name} onClick={()=>launch(name)}><Glyph d={icon}/></button>)}</div>
          <div className="lk-bottom">{['Silent','Flashlight','Focus','Ringer'].map((name,i)=>
            <button key={name} aria-label={name+' preview'} title={name} onClick={()=>announce(i)}><Glyph d={notes[i][3]}/></button>)}</div>
          <Player state={state} setState={mode}/>
          {count>0&&state==='close'&&<button className="lk-mini" aria-label="Cancel phone timer" onClick={()=>tick(0)}><span>{count}</span></button>}
          {state!=='open'&&state!=='close'&&<button className={'lk-notice'+(timer?' lk-rainbow':'')} key={timer?'time':action}
            aria-live="polite" onClick={()=>mode('close')}>
            {timer?<><i/>{prompt.slice(0,length)}</>:notification?<><Glyph d={d}/>{label}</>:<><Glyph d={check}/>Timer done</>}
          </button>}
        </div>
        {sheet&&<Sheet name={sheet===true?'Get started':sheet} close={()=>setSheet(false)}/>}
      </div>
    </div>
    <div className="lk-shortcuts">
      <button className="lk-surface lk-pill" onClick={next}>{notification?<span className="lk-pop"><Glyph d={d}/>{label}<small>{detail}</small></span>:'Action button'}</button>
      <button className="lk-surface lk-pill" onClick={()=>{if(count){tick(0);mode('close')}else mode('timer')}}>{count?'Cancel · '+count+'s':'Set timer'}</button>
    </div>
  </div>;
}
