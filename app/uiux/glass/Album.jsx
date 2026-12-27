import { useEffect, useRef, useState } from 'react';
import Shore from './Shore';
import { flushSync } from 'react-dom';
import { Glyph, down } from '../gallery/Parts';
import { useCue, useSpring, useInterval, usePlayback } from '../gallery/motion';
import { wrap, images, findPhoto, bell } from './model';

export function Landscape({index}) {
  return <span aria-hidden="true" className={'lk-scene lk-'+images[index][0]}/>;
}

function useTyped(initial,example,delay=0,speed=86) {
  const [value,set]=useState(initial);
  const [writing,start]=useState(false);
  const {rate,playing}=usePlayback();
  useInterval(()=>set(v=>example.slice(0,v.length+1)),playing&&writing&&value!==example?(value.length?speed:delay+speed)/rate:null);
  useEffect(()=>{ if(!playing)start(false); },[playing]);
  return [value,v=>{start(false);set(v)},()=>{set('');start(true)}];
}

function Cursor({text}){
  return <span className="lk-caret" aria-hidden="true">{text}</span>;
}
function Field(){
  const [selected,highlight]=useState(false);
  const {playing}=usePlayback();
  useCue('highlight',()=>highlight(true));
  useCue('blur',()=>highlight(false));
  const [text,update,preview]=useTyped('hi@lumen.app','hi@lumen.app',103);
  useCue('field',preview);
  return <label className="lk-field lk-surface" data-typing={playing&&selected}>
    {playing&&selected&&<Cursor text={text}/>}
    <span>Email</span>
    <input type="text" autoComplete="off" spellCheck="false" placeholder={playing?'':'you@example.com'}
      value={text} onChange={e=>update(e.target.value)}/>
  </label>;
}

export function Photos({mini=false}) {
  const [index,set]=useState(0), touch=useRef(null);
  const [drag,pull]=useState(0);
  const position=useSpring(index+drag,'slide');
  function start(e){
    if(!e.isPrimary || e.button!==0)return;
    touch.current={x:e.clientX,width:e.currentTarget.clientWidth,id:e.pointerId};
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function finish(e){
    if(touch.current?.id!==e.pointerId)return;
    const dx=e.clientX-touch.current.x;
    if(e.type==='pointerup' && Math.abs(dx)>28)move(dx<0?1:-1);
    touch.current=null;pull(0);
  }
  const current=wrap(index,3);
  useCue(mini?'phonePhoto':'photo',set);
  function move(n){set(i=>i+n)}
  return <div className="lk-photos" role="group" aria-label={mini?'Phone photos':'Photo carousel'}
    onKeyDown={e=>{
      if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}
    }}>
    <div className="lk-window">
      <div role="img" onPointerDown={start} onPointerUp={finish} onPointerCancel={finish}
        onLostPointerCapture={finish} onPointerMove={e=>{
          if(touch.current?.id===e.pointerId)pull(Math.max(-1,Math.min(1,(touch.current.x-e.clientX)/touch.current.width)));
        }} aria-label={images[current][1]} aria-live="polite">
        {images.map(([name],i)=>{
          const x=i-position-3*Math.round((i-position)/3);
          return <span key={name} style={{transform:'translateX('+x*104+'%) scale('+(1-.052*Math.min(1,Math.abs(x)))+')'}}><Landscape index={i}/></span>;
        })}
      </div>
      {[-1,1].map(dir=><button key={dir} className="lk-glass" aria-label={dir===1?'Next landscape':'Previous landscape'}
        onClick={()=>move(dir)}><Glyph d="M9 6l6 6-6 6"/></button>)}
    </div>
    <div className="lk-dots">{images.map(([name,alt],i)=><button key={name} aria-label={'Show '+alt}
      aria-pressed={i===current} onClick={()=>move(wrap(i-current+1,3)-1)}><i/></button>)}</div>
  </div>;
}
const faq=[
  ['How do the springs feel?','Try changing direction mid-slide. The control keeps its momentum as it turns.'],
  ['Can I theme the glass?','Drag Glass tint to adjust the surfaces, or switch themes in the header.'],
  ['Does it reduce motion?','Yes. If you prefer reduced motion, the controls settle immediately.']
];
function Answers(){
  const [index,pick]=useState(0);
  useCue('question',pick);
  return <div className="lk-faq lk-surface">{faq.map(([q,a],i)=>
    <div key={q} data-expanded={index===i}>
      <button aria-expanded={index===i} aria-controls={'lk-q'+i} onClick={()=>pick(index===i?-1:i)}>{q}<Glyph d={down}/></button>
      <div id={'lk-q'+i} aria-hidden={index!==i}><p>{a}</p></div>
    </div>)}</div>;
}
const tabs = [
  ['Home','M2 11L12 3l10 8M5 10v10h5v-6h4v6h5V10l-7-5z'],
  ['Saved','M12 21 3 12C-2 4 7 0 12 6c5-6 14-2 9 6z'],
  ['Trips','M2 6a2 2 0 0 1 2-2h5l3 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2ZM2 10h20'],
  ['Alerts',bell]
];
function Dock(){
  const [tab,select]=useState(0), [open,expand]=useState(false), [result,show]=useState(null);
  const [text,update,preview]=useTyped('','sunset waves',0,68);
  const position=useSpring(tab,'lens'), rim=useSpring(tab,'rim'), progress=useSpring(+open,'lens');
  const {playing}=usePlayback();
  const stretch=Math.min(.48,Math.abs(position-rim)*1.17);
  const input=useRef(null), search=useRef(null);
  useCue('dock',select);
  useCue('search',()=>expand(true));
  useCue('type',preview);
  function close(){
    expand(false);show(null);search.current.focus({preventScroll:true});
  }
  return <div className="lk-coast" style={{'--progress':progress,'--selection':position,'--stretch':stretch}} data-open={open}>
    <Landscape index={result!==null&&result>=0?result:2}/>
    {(result===null||result<0||result===2)&&<Shore progress={progress} position={position} stretch={stretch}/>}
    {result!==null&&<span className="lk-result" role="status">{result<0?'Try “flowers”, “snow” or “waves”':images[result][1]}</span>}
    <div className="lk-bar lk-glass">
      <div className="lk-tabs" inert={open} aria-hidden={open}>
        <i/>{tabs.map(([label,d],i)=><button key={label} aria-pressed={tab===i} onClick={()=>select(i)}>
          <Glyph d={d} fill={i<2?'currentColor':'none'}/><span>{label}</span>
        </button>)}
      </div>
      <button className="lk-back" aria-label={'Return to '+tabs[tab][0]} inert={!open} aria-hidden={!open} onClick={close}>
        <Glyph d={tabs[tab][1]} fill={tab<2?'currentColor':'none'}/>
      </button>
    </div>
    <div className="lk-search lk-glass">
      <button ref={search} aria-label="Search landscapes" aria-expanded={open} onClick={()=>{
        if(open){show(findPhoto(text));input.current.focus({preventScroll:true});return}
        // Focus inside the tap while the browser still grants keyboard activation.
        flushSync(()=>expand(true));
        input.current.focus({preventScroll:true});
      }}><Glyph d="M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0m-2 5 6 6"/></button>
      {playing&&open&&<Cursor text={text}/>}
      <input ref={input} aria-label="Find a landscape" placeholder={playing?'':'Search'} inert={!open} aria-hidden={!open} value={text} autoComplete="off"
        onChange={e=>{update(e.target.value);show(null)}} onKeyDown={e=>{
          if(e.key==='Escape')close();
          if(e.key==='Enter'){e.preventDefault();show(findPhoto(text))}
        }}/>
    </div>
  </div>;
}
export default function Album(){
  return <div className="lk-album"><Field/><Photos/><Answers/><Dock/></div>;
}
