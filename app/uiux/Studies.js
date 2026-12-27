'use client';
import {useEffect,useState,useRef} from 'react';
const scenes=[
 ['Apple','Safe area','Move across the dock to shift the spotlight. The home indicator stays clear of the controls.','Human Interface Guidelines','developer.apple.com/design/human-interface-guidelines/'],
 ['Google','Adaptive layout','Drag the right edge of the player to switch between stacked and side-by-side layouts.','Material 3','m3.material.io/'],
 ['Microsoft','4 px grid','Choose a gap and move across the icons. Each step is a multiple of four.','Fluent 2','fluent2.microsoft.design/'],
 ['IBM','Spacing scale','Change the spacing token to spread the same waveform across a wider area.','Carbon','carbondesignsystem.com/'],
 ['Atlassian','Space tokens','Switch between 8 and 16 pixels of space. Each track keeps its height.','Atlassian Design System','atlassian.design/'],
 ['Ant Design','24 columns','Select an album to give it half the grid. Select it again to restore equal widths.','Ant Design','ant.design/']
];
const paths={
 Sound:'M3 10v4m4-8v12m5-16v20m5-16v12m4-8v4',
 Search:'M16 16l5 5 M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0',
 Apps:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 Settings:'M2 5h20M2 12h20M2 19h20M16 3v4M8 10v4m6 3v4',
 Clock:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6v6l4 2',
 Mic:'M9 6a3 3 0 1 1 6 0v6a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v4',
 Play:'M6 3L21 12 6 21Z',Pause:'M6 4h4v16H6zM14 4h4v16H14z',
 Next:'M4 4l13 8-13 8zM17 4h2v16h-2z',Previous:'M20 4L7 12l13 8zM5 4h2v16H5z'
};
function Icon({name}){
 const solid=['Play','Pause','Next','Previous'].includes(name);
 return <svg viewBox="0 0 24 24" aria-hidden="true" fill={solid?'currentColor':'none'} stroke={solid?'none':'currentColor'} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round"><path d={paths[name]}/></svg>
}
function Aurora(){
 const ref=useRef();
 useEffect(()=>{
  const ctx=ref.current.getContext('2d'),motion=matchMedia('(prefers-reduced-motion: reduce)');
  let request,last=-100,visible=false;
  function draw(ms){
   if(visible && !motion.matches)request=requestAnimationFrame(draw);
   if(ms-last<33)return;
   last=ms;
   const t=ms*.001;
   ctx.clearRect(0,0,1000,560);
   ctx.globalCompositeOperation='lighter';
   const gradient=ctx.createLinearGradient(0,0,1000,0);
   ['#020103','#ffcf87','#a674ff','#3262ff','#40ffdc','#fa7cda','#080208'].forEach((c,i)=>gradient.addColorStop(i/6,c));
   ctx.strokeStyle=gradient;
   for(let layer=-32;layer<=32;layer++){
    const u=layer/32;
    ctx.beginPath();
    for(let x=0;x<=1000;x+=5){
     const a=x*.008+t*1.55;
     ctx.lineTo(x,278-115*Math.sin(a)-29*Math.sin(1.6*a-t)+u*(85+65*Math.sin(x*.01-t))+u*u*45*Math.cos(a));
    }
    ctx.lineWidth=layer===0?4:10;
    ctx.globalAlpha=layer===0?.94:.135*(1-Math.abs(u))**1.6;
    ctx.stroke();if(layer===0){ctx.globalAlpha=.18;ctx.lineWidth=16;ctx.stroke();}
   }
  }
  function reset(){cancelAnimationFrame(request);last=-100;draw(0)}
  const observer=new IntersectionObserver(([entry])=>{
   visible=entry.isIntersecting;
   if(visible)reset();
   else cancelAnimationFrame(request);
  });
  observer.observe(ref.current);
  motion.addEventListener('change',reset);
  return ()=>{observer.disconnect();cancelAnimationFrame(request);motion.removeEventListener('change',reset)}
 },[]);
 return <canvas ref={ref} width="1000" height="560" aria-hidden="true"/>
}
const covers=['Ember','Tidal','Jade'];
const cover=i=>({backgroundImage:'url(/uiux/'+covers[i].toLowerCase()+'.webp)'});
const tracks=[['Parallel Lines','Nova Club','3:42'],['Ultraviolet','Studio North','4:16'],['Soft Focus','Arlo Lane','2:57']];
const times=[0,3100,6200,9200,12200,15100];
function loop(n){
 const ac=new AudioContext(),rate=ac.sampleRate,beat=[.44,.36,.52][n];
 const buffer=ac.createBuffer(1,Math.round(rate*beat*16),rate),data=buffer.getChannelData(0);
 for(let k=0;k<16;k++){
  const hz=[220,196,165][n]*2**([0,7,12,16,2,9,14,19,-3,4,9,12,-5,2,7,14][k]/12);
  for(let i=0;i<rate*beat*4;i++){
   const s=i/rate,p=2*Math.PI*hz*s;
   data[(Math.round(k*rate*beat)+i)%data.length]+=.1*Math.min(s*80,1)*Math.exp(-4*s)*(Math.sin(p)+.22*Math.sin(p*2.003)+(k%4?0:Math.sin(p/2)));
  }
 }
 const source=ac.createBufferSource();source.buffer=buffer;source.loop=true;source.connect(ac.destination);source.start();
 return ac;
}

export default function Studies(){
 const [index,setIndex]=useState(0),[time,tick]=useState(null);
 const [choice,pick]=useState(null),[width,resize]=useState(59);
 const [song,select]=useState(0),[sound,playing]=useState(null),[focus,spot]=useState(0);
 const audio=useRef(null),stage=useRef(null);
 const auto=time!==null,scene=auto?times.findLastIndex(v=>v<=time):index;
 const t=auto?time-times[scene]:0;
 const [brand,title,hint,label,url]=scenes[scene];
 function silence(){audio.current?.close();audio.current=null;playing(null)}
 function play(n){silence();if(sound!==n){audio.current=loop(n);playing(n)}}
 useEffect(()=>()=>{audio.current?.close()},[]);
 function open(i){silence();tick(null);setIndex(i);pick(null);resize(59);select(0);spot(0)}
 useEffect(()=>{
  if(!auto)return;
  const start=performance.now();
  const timer=setInterval(()=>{
   const elapsed=performance.now()-start;
   tick(elapsed>=18000?null:elapsed);
  },40);
  return ()=>clearInterval(timer);
 },[auto]);
 const active=auto?Math.min(scene===0?3:4,Math.floor(t/650)):focus;
 const gap=choice??(auto?[8,12,16,20,16][Math.min(4,Math.floor(t/620))]:16);
 const token=choice??(auto?[0,1,2,1,0][Math.min(4,Math.floor(t/600))]:1);
 const listGap=choice??(auto&&t>1100&&t<2300?16:8);
 const expanded=choice??(auto&&t>700?Math.min(2,Math.floor((t-700)/880)):-1);
 const size=auto?32+27*Math.sin(Math.PI*Math.min(1,t/3000))**2:width;
 const buttons=(values,current,format)=> <div className="ux-switch">{values.map(v=><button key={v} aria-pressed={current===v} onClick={()=>pick(v)}>{format(v)}</button>)}</div>;
 const icons=names=>names.map((name,i)=><button key={name} aria-label={name} aria-pressed={active===i} onPointerEnter={()=>spot(i)} onFocus={()=>spot(i)} onClick={()=>spot(i)}><Icon name={name}/></button>);
 return <section className="study music" id="music-player" aria-labelledby="music-title">
  <div className="ux-heading"><h2 id="music-title">Music player</h2><button onClick={()=>{open(auto?scene:0);if(!auto)tick(0)}}><Icon name={auto?'Pause':'Play'}/>{auto?'Stop':'Play all'} <span>{auto?Math.ceil((18000-time)/1000)+'s':'18s'}</span></button></div>
  <div ref={stage} className={'ux-stage ux-s'+scene} inert={auto}>
   <div className="ux-label"><b><Icon name="Sound"/>Sarvesh</b><span>{brand}　/　{title}</span></div>
   {scene===0&&<><Aurora/><div className="ux-dock ux-glass" style={{'--active':active}}>
    {icons(['Sound','Search','Apps','Settings'])}
   </div><div className="ux-home"/></>}
   {scene===1&&<div className={'ux-player ux-glass'+(size<46?' stacked':'')} style={{'--size':size}}>
    <div className="ux-cover" style={cover(song)}>LUMEN</div>
    <div className="ux-info"><small>NOW PLAYING</small><strong>{['Afterglow','Ultraviolet','Soft Focus'][song]}</strong>{['Kora　/　Daylight EP','Studio North','Arlo Lane'][song]}
     <div className={'ux-wave'+(auto||sound!==null?' live':'')}>{Array.from({length:62},(_,i)=><i key={i} style={{height:(15+80*Math.abs(Math.sin(i*.29))**5*(.6+.4*Math.sin(i*2)))+'%',animationDelay:-i*.13+'s'}}/>)}</div>
     <div className="ux-transport">{['Previous',auto||sound!==null?'Pause':'Play','Next'].map((name,i)=><button key={i} aria-label={name} onClick={()=>{if(i===1){play(song);return}const n=(song+i+2)%3;select(n);if(sound!==null)play(n)}}><Icon name={name}/></button>)}</div>
    </div>
    <div role="slider" tabIndex={0} aria-label="Player width" aria-valuemin={32} aria-valuemax={62} aria-valuenow={Math.round(size)}
     onKeyDown={e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();resize(Math.min(62,Math.max(32,width+(e.key==='ArrowLeft'?-3:3))))}}}
     onPointerDown={e=>e.currentTarget.setPointerCapture(e.pointerId)}
     onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId)){const r=stage.current.getBoundingClientRect();resize(Math.min(62,Math.max(32,(200*(e.clientX-r.left)/r.width-100)/(matchMedia("(max-width:760px)").matches?1.44:1))))}}}/>
   </div>}
   {scene===2&&<div className="ux-tools" style={{'--gap':gap/4+'cqw'}}>{icons(['Mic','Apps','Sound','Clock','Settings'])}<output>{gap} px</output></div>}
   {scene===3&&<div className="ux-spectrum" style={{width:[50,62,74][token]+'%'}}>
    {Array.from({length:27},(_,i)=><i key={i} style={{height:Math.round(4+20*Math.abs(Math.sin(i*.23+.4))**2*(.6+.4*Math.sin(i*2.1)**2))*.88+'cqw',animationDelay:-i*.17+'s'}}/>)}
    <output>$spacing-0{[3,5,6][token]}　/　{[8,16,24][token]} px</output>
   </div>}
   {scene===4&&<div className="ux-list" style={{gap:listGap}}>
    {tracks.map(([name,artist,duration],i)=><button className="ux-glass" key={name} aria-pressed={auto?i===1:sound===i} onClick={()=>play(i)}>
     <i style={cover(i)}/><span><b>{name}</b>{artist}</span>{duration}<Icon name={(auto?i===1:sound===i)?'Sound':'Play'}/>
    </button>)}
    {buttons([8,16],listGap,n=>'space.'+(n===8?'100':'200'))}
   </div>}
   {scene===5&&<div className="ux-grid">{covers.map((name,i)=>{
    const cols=expanded===-1?8:expanded===i?12:6;
    return <button key={name} aria-pressed={expanded===i} onClick={()=>{pick(expanded===i?-1:i);play(i)}} style={{...cover(i),width:cols/24*100+'%'}}>
     <span>{name}<Icon name={sound===i?'Pause':'Play'}/></span><small>{cols} col</small>
    </button>
   })}</div>}
   {auto&&<div className="ux-progress" style={{width:time/180+'%'}}/>}
  </div>
  <div className="ux-tabs" role="group" aria-label="Design systems">{scenes.map(([name,caption],i)=><button key={name} aria-pressed={i===scene} onClick={()=>open(i)}>{name}<span>{caption}</span></button>)}</div>
  <div className="ux-detail"><p>{hint} <a href={'https://'+url}>{label}</a></p>
   {!auto&&scene===2&&buttons([8,12,16,20],gap,n=>n+' px')}
   {!auto&&scene===3&&buttons([0,1,2],token,n=>[8,16,24][n]+' px')}
  </div>
  <p className="ux-credit">Based on <a href="https://x.com/maxinspo/status/2136754550472056863">Max’s video</a> with original art and audio.</p>
 </section>
}
