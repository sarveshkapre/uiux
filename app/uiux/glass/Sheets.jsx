import { useState } from 'react';
import { Glyph, check } from '../gallery/Parts';
import { dates, wrap } from './model';
import { Photos } from './Album';

function Month(){
  const [offset,change]=useState(0), [day,choose]=useState(22);
  const year=2026+Math.floor((11+offset)/12), month=wrap(11+offset,12);
  const title='January February March April May June July August September October November December'.split(' ')[month]+' '+year;
  function step(n){change(offset+n);choose(null)}
  return <div className="lk-month">
    <div><strong>{title}</strong>
      <button aria-label="Previous month" onClick={()=>step(-1)}><Glyph d="M15 6l-6 6 6 6"/></button>
      <button aria-label="Next month" onClick={()=>step(1)}><Glyph d="M9 6l6 6-6 6"/></button>
    </div>
    <div key={title} className="lk-days lk-pop">
      {[...'SMTWTFS'].map((d,i)=><span key={i}>{d}</span>)}
      {dates(year,month).map((d,i)=>d?<button key={i} aria-pressed={day===d} onClick={()=>choose(d)}>{d}</button>:<span key={i}/>)}
    </div>
    <small>{day===22&&!offset?'Design review · 10:30 to 11:00':day?'No events on '+day+' '+title:'Choose a date'}</small>
  </div>;
}
function Share(){
  const [entry,edit]=useState(''), [users,invite]=useState(['Nadia Rahman','Arlo Okafor']);
  const value=entry.trim();
  return <>
    <p>Preview only. No invitations are sent.</p>
    <div className="lk-invite"><input type="text" autoComplete="off" placeholder="Email address" aria-label="Sample email"
      value={entry} onChange={e=>edit(e.target.value)} maxLength={60}/>
      <button className="lk-blue" disabled={!value||users.includes(value)} onClick={()=>{invite([...users,value]);edit('')}}>Invite</button>
    </div>
    {users.map((user,i)=><div key={user} className="lk-person lk-pop"><span>{user[0].toUpperCase()}</span>
      <b>{user}</b>
      {i===0?'Owner':<button onClick={()=>invite(users.filter(n=>n!==user))} aria-label={'Remove '+user}>Remove</button>}
    </div>)}
  </>;
}
function Steps({done}){
  const [n,go]=useState(0);
  return <>
    <div className="lk-steps">{['Account','Profile','Review'].map((label,i)=>
      <button key={label} aria-current={i===n?'step':undefined} onClick={()=>go(i)}>
        <i>{n>i?<Glyph d={check}/>:i+1}</i>{label}
      </button>)}</div>
    <p>{['A sample account is ready.','This preview uses a fictional profile.','Your demo is ready to explore.'][n]}</p>
    <button className="lk-pill lk-blue" onClick={()=>n<2?go(n+1):done()}>{n===2?'Done':'Continue'}</button>
  </>;
}
function Code(){
  const [code,set]=useState('592047');
  return <label className="lk-code">
    <span>Try any six digits in this demo.</span>
    <span>{Array.from({length:6},(_,i)=><i className="lk-surface" key={i}>{code[i]}</i>)}</span>
    <input value={code} type="text" inputMode="numeric" autoComplete="off" aria-label="Six sample digits"
      onChange={e=>set(e.target.value.replace(/\D/g,'').slice(0,6))} onFocus={e=>e.target.select()}/>
  </label>;
}
function Tags(){
  const [values,set]=useState(['Swift','Glass']), [text,edit]=useState('');
  return <><div className="lk-tags">{values.map(label=>
    <button key={label} className="lk-surface" onClick={()=>set(values.filter(v=>v!==label))}>{label} ×</button>)}</div>
    <div className="lk-invite"><input aria-label="New tag" autoComplete="off" placeholder="Tag name" maxLength={18} value={text} onChange={e=>edit(e.target.value)}/>
      <button className="lk-blue" disabled={!text.trim()||values.includes(text.trim())} onClick={()=>{set([...values,text.trim()]);edit('')}}>Add</button></div>
  </>;
}
export default function Sheet({name,close}){
  return <div className="lk-veil" onClick={close}>
    <div className="lk-sheet" role="dialog" aria-label={name} onClick={e=>e.stopPropagation()}>
      <button aria-label="Close preview" className="lk-close" onClick={close}><Glyph d="M6 6l12 12M18 6 6 18"/></button>
      <strong>{name}</strong>
      {name==='Calendar'?<Month/>:name==='Photos'?<Photos mini/>:name==='Share project'?<Share/>:
        name==='Sample code'?<Code/>:name==='Tags'?<Tags/>:<Steps done={close}/>}
    </div>
  </div>;
}
