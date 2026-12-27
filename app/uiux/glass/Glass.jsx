import { useState, useEffect, useRef } from 'react';
import { useCue, useSpring, usePlayback, useInterval } from '../gallery/motion';
import { check, Glyph } from '../gallery/Parts';
import { bell, two, wrap } from './model';
import Album from './Album';
import Phone from './Phone';

const switches = [
  ['Airplane mode','#ef9c25','M10 9V4a2 2 0 0 1 4 0v5l8 6v1l-8-3v5l3 3H7l3-3v-5l-8 3v-1z'],
  ['Wi-Fi','#248aff','M2 8Q12 -1 22 8M5 12Q12 5 19 12M8 16Q12 12 16 16M11 19a1 1 0 1 0 2 0a1 1 0 1 0-2 0'],
  ['Mobile data','#55c876','M12 21v-9m0-1a1 1 0 1 1 .1 0M8 6q-4 4 0 8m8-8q4 4 0 8M5 3q-7 7 0 14M19 3q7 7 0 14'],
  ['Personal hotspot','#55c876','M8 14H7a5 5 0 0 1 0-10h4a5 5 0 0 1 5 5m0 1h1a5 5 0 1 1 0 10h-4a5 5 0 0 1-5-5m1-3h6']
];
const levels = [
  ['Brightness','#eda920','M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.4 1.4m13.2 13.2L20 20M4 20l1.4-1.4M18.6 5.4L20 4M7 12a5 5 0 1 0 10 0a5 5 0 1 0-10 0'],
  ['Volume','#3496fa','M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14']
];
function ControlCenter() {
  const [active,set] = useState([false,true,true,false]);
  const [input,fill] = useState([56,68]);
  const values = [useSpring(input[0],'slide'),useSpring(input[1],'slide')];
  const toggle = i=>set(state=>state.map((v,n)=>n===i?!v:v));
  useCue('wifi',toggle);
  useCue('levels',fill);
  return <div className="lk-center" role="group" aria-label="Quick settings preview">
    <div className="lk-surface">{switches.map(([name,color,d],i)=>
      <button key={name} aria-label={name+' preview'} style={{'--accent':color}} aria-pressed={active[i]} onClick={()=>toggle(i)}>
        <Glyph key={String(active[i])} d={d} fill={i?'none':'currentColor'}/>
      </button>)}</div>
    {levels.map(([name,color,d],i)=><label key={name} className="lk-level">
      <span style={{height:values[i]+'%'}}/><Glyph d={d} style={{color}} fill="currentColor"/>
      <input type="range" aria-label={name+' preview'} value={input[i]} aria-valuetext={input[i]+'%'}
        onChange={e=>fill(input.map((v,n)=>n===i?Number(e.target.value):v))}/>
    </label>)}
  </div>;
}

function Publish() {
  const [state,show] = useState(0);
  const { rate } = usePlayback();
  const publish = ()=>show(1);
  useCue('publish',publish);
  useEffect(()=>{
    if(!state) return;
    const id = setTimeout(()=>show(state===1?2:0), (state===1?940:1600)/rate);
    return ()=>clearTimeout(id);
  },[state,rate]);
  return <button className="lk-pill lk-blue" aria-label={['Publish preview','Publishing preview','Preview complete'][state]}
    aria-live="polite" data-stage={state} disabled={state!==0} onClick={publish}>
    {!state?'Publish':state===1?<i className="lk-spinner"/>:<Glyph className="lk-pop" d={check}/>}
  </button>;
}
function Actions({start}) {
  const [count,setCount] = useState(3), [badge,notify] = useState(3), [on,setOn] = useState(true);
  const [page,select] = useState(3);
  const selected = useSpring(page,'control'), knob = useSpring(+on,'control');
  const edge = useSpring(page,'lens'), tail = useSpring(+on,'rim');
  const [direction,roll]=useState(0);
  function change(n){ roll(n<count?-1:1);setCount(n); }

  useCue('count',change);
  useCue('badge',notify);
  useCue('switch',setOn);
  useCue('number',select);
  return <>
    <div className="lk-row">
      <button className="lk-pill lk-surface" onClick={start}>Get started <Glyph d="M4 12h16m-7-7 7 7-7 7"/></button>
      <Publish/>
    </div>
    <div className="lk-row">
      <div className="lk-step lk-surface" data-change={direction===0?undefined:direction===1?'up':'down'}>
        <button aria-label="Decrease quantity" disabled={!count} onClick={()=>change(count-1)}>−</button>
        <output key={count} style={{"--direction":direction}} aria-label="Quantity">{count}</output>
        <button aria-label="Increase quantity" disabled={count===99} onClick={()=>change(count+1)}>+</button>
      </div>
      <button className="lk-bell lk-surface" onClick={()=>notify(badge?0:4)} aria-label={badge?'Clear '+badge+' notifications':'Restore notifications'}>
        <Glyph d={bell} key={'b'+badge}/>{badge>0&&<b key={badge} className="lk-pop">{badge}</b>}
      </button>
      <button role="switch" aria-label="Notifications preview" className="lk-switch" aria-checked={on}
        style={{'--knob':knob,'--squish':Math.abs(knob-tail)}} onClick={()=>setOn(!on)}>
        <span/>
      </button>
    </div>
    <div className="lk-pages" role="group" aria-label="Glass pagination">
      <i className="lk-surface" style={{transform:'translateX('+selected*100+'%) scaleX('+(1+Math.min(.38,Math.abs(edge-selected)))+')'}}/>
      <button aria-label="Back one page" onClick={()=>select(wrap(page-2,6)+1)}><Glyph d="M15 7l-5 5 5 5"/></button>
      {[1,2,3,4,5,6].map(n=><button key={n} aria-current={n===page?'page':undefined} onClick={()=>select(n)}>{n}</button>)}
      <button aria-label="Forward one page" onClick={()=>select(page%6+1)}><Glyph d="M9 7l5 5-5 5"/></button>
    </div>
  </>;
}
const group = ['Nadia Rahman','Arlo Okafor','Imani Moreau','Tao Sun','Kai Lewis','Jules Pine','Nico Ellis','Ren Soto'];
const colors = ['#e96f5d','#5b9ae9','#9965e5','#28b898','#eda836','#d861ad','#387dba','#b66b43'];
function People() {
  const [index,pick] = useState(-1), [expanded,expand] = useState(false), [remember,tick] = useState(true);
  useCue('member',pick);
  useCue('remember',()=>tick(v=>!v));
  return <>
    <div className="lk-people" onMouseLeave={()=>pick(-1)}>
      {group.slice(0,expanded?8:6).map((name,i)=><button key={name} aria-label={name}
        onMouseEnter={()=>pick(i)} onFocus={()=>pick(i)} onBlur={()=>pick(-1)} onClick={()=>pick(i)}
        style={{'--avatar':colors[i]}} data-active={index===i}>
        {name.split(' ').map(s=>s[0])}{index===i&&<span className="lk-surface">{name}</span>}
      </button>)}
      <button aria-expanded={expanded} aria-label={expanded?'Fewer people':'Show two more people'}
        onClick={()=>{expand(!expanded);pick(-1)}}>{expanded?'−':'+2'}</button>
    </div>
    <button role="checkbox" className="lk-remember" aria-checked={remember} onClick={()=>tick(!remember)}>
      <span>{remember&&<Glyph className="lk-pop" d={check}/>}</span>Remember me
    </button>
  </>;
}

function Timer() {
  const [left,tick]=useState(8080), [going,set]=useState(false);
  const {rate}=usePlayback();
  useCue('timer',()=>set(true));
  useInterval(()=>tick(n=>Math.max(0,n-1)),going&&left?1000/rate:null);
  return <button className="lk-clock" onClick={()=>{if(!left)tick(8080);set(!going||!left)}}
    aria-label={(left&&going?'Pause':'Start')+' glass countdown'}>
    {[Math.floor(left/3600),Math.floor(left/60)%60,left%60].map((v,i)=><span key={i}>
      <b className="lk-surface"><span key={v} className="lk-pop">{two(v)}</span></b>{['hours','min','sec'][i]}
    </span>)}
  </button>;
}

export default function Glass() {
  const [tint,setTint]=useState(30), [sheet,setSheet]=useState(false);
  const phone = useRef(null);
  function openSheet(){
    setSheet(true);
    phone.current?.scrollIntoView({block:'nearest'});
  }
  useCue('tint',setTint);
  return <div className="lk-layout" style={{'--tint':tint+'%'}}>
    <div className="lk-controls">
      <label className="lk-tint">Glass tint <span>{tint}%</span>
        <input type="range" aria-label="Glass tint" value={tint} onChange={e=>setTint(+e.target.value)} style={{'--fill':tint+'%'}}/>
      </label>
      <ControlCenter/>
      <Actions start={openSheet}/>
      <People/>
      <Timer/>
    </div>
    <Album/>
    <Phone anchor={phone} sheet={sheet} setSheet={setSheet}/>
  </div>;
}
