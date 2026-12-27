import { useId, useState } from 'react';
import { Glyph, Picture, Segments, check } from './Parts';
import { useCue, useProgress, useSpring } from './motion';
import { vehicle, road, destinations, photoPage } from './travel';

export function Navigation() {
  const [run, setRun] = useState(0);
  const t = useProgress(run, 9400);
  const id = useId();
  const { x, y, heading, rotation, traveled } = vehicle(t);
  const start = () => setRun(n => n+1);
  useCue('map', start);
  const speed = Math.round(32 - 7 * Math.sin(t*Math.PI*1.7) + 11*t);
  const instruction = t < .18 ? 'Turn right in ' + Math.round(41*(1-t/.18)) + ' m'
    : t < .36 ? 'Turn right on Oak Ave' : t < .65 ? 'Continue on Oak Ave'
    : t < .82 ? 'Turn left on Pine St' : 'Continue on Pine St';
  return <button className="g-tile g-map" onClick={start} aria-label={'Smart navigation, ' + instruction + '. Replay route'}>
    <svg viewBox="0 0 240 192" aria-hidden="true">
      <defs>
        <pattern id={id} width="72" height="76" patternUnits="userSpaceOnUse" y="-46">
          <rect x="4" y="4" width="64" height="68" rx="5" fill="var(--block)"/>
          <path fill="var(--pale)" d="M10 10h43v22H10zM37 39h27v27H37z"/>
        </pattern>
        <linearGradient id={id+'fade'}>
          <stop offset=".45" stopColor="var(--tile)"/>
          <stop offset=".625" stopColor="var(--tile)" stopOpacity="0"/>
        </linearGradient>
      </defs>
      <g transform={'translate(152 103) rotate('+rotation+') translate('+(-x)+' '+(-y)+')'}>
        <rect x="-330" y="-550" width="950" height="1080" fill={'url(#' + id + ')'}/>
        {['Maple St','Elm St','Pine Ave'].map((s,i) => <text key={s} transform={'translate('+(i*72-8)+' -31) rotate(90)'}
          fontSize="7" fill="var(--muted)">{s}</text>)}
        <path d={road} stroke="var(--blue)" strokeWidth="8" fill="none"/>
        <path d={road} stroke="var(--tile)" strokeWidth="9" fill="none" opacity=".76" strokeDasharray={traveled+' 1400'}/>
      </g>
      <rect width="240" height="192" fill={'url(#'+id+'fade)'}/>
      <g transform={'translate(152 103) rotate('+(heading+rotation)+')'}>
        <circle r="21" fill="#2956ff1c"/>
        <path d="M0 -17L12 14L0 9L-12 14Z" fill="#2855ee" stroke="white" strokeWidth="1.5" strokeLinejoin="round" className="g-shadow"/>
      </g>
    </svg>
    <span className="g-directions"><span>Destination</span><span>{instruction}</span><span>{speed} km/h</span></span>
    <span className="g-eta">Smart navigation<small>{t < .8 ? 'Oak Avenue' : 'Pine Street'} · {8 - Math.floor(t*3)} min remaining</small></span>
  </button>;
}

export function Storage() {
  const [tab, setTab] = useState(0);
  useCue('storage', setTab);
  const [title, gb] = [['Cloud storage',144],['My files',96],['Shared files',70]][tab];
  const value = Math.round(useSpring(gb, 'gauge'));
  return <>
    <div className="g-tile g-storage-tabs">
      <Segments label="Storage view" options={['Storage','Files','Shared']} selected={tab} choose={setTab} />
    </div>
    <button className="g-tile g-storage" onClick={() => setTab((tab + 1) % 3)} aria-label={title + ', ' + gb + ' of 200 GB. Switch view'}>
      <span className="g-meter"><svg viewBox="0 0 80 80" aria-hidden="true">
        <circle cx="40" cy="40" r="35" pathLength="200" stroke="var(--pale)"/>
        <circle cx="40" cy="40" r="35" pathLength="200" stroke={tab ? 'var(--blue)' : 'currentColor'} strokeDasharray={value + ' 200'}/>
      </svg>{Math.round(value / 2)}%</span>
      <span><span key={title} className="g-in">{title}</span><small>{value} of 200 GB</small></span>
    </button>
  </>;
}

export function PhotoPages() {
  const [page, select] = useState(1);
  const [added, setAdded] = useState([]);
  const extra = added.includes(page);
  const toggle = () => setAdded(extra ? added.filter(i => i !== page) : [...added, page]);
  useCue('page', select);
  useCue('photo', toggle);
  return <>
    <div className="g-tile g-pages">
      <button aria-label="Previous photos" onClick={() => select((page + 4) % 5)}><Glyph d="M15 6l-6 6 6 6"/></button>
      <Segments label="Photo pages" options={[1,2,3,4,5]} selected={page} choose={select}/>
      <button aria-label="Next photos" onClick={() => select((page + 1) % 5)}><Glyph d="M9 6l6 6-6 6"/></button>
    </div>
    <div className="g-tile g-photos">
      <button aria-label="Show next photo set" onClick={() => select((page + 1) % 5)}>
        {photoPage((page + 4) % 5, extra).map(i => <Picture index={i} key={i} title={destinations[i]} />)}
      </button>
      <button aria-label={extra ? 'Remove fourth photo' : 'Add fourth photo'}
        onClick={toggle}>
        <Glyph key={String(extra)} d={extra ? check : 'M5 12h14M12 5v14'} style={{color:extra ? 'var(--blue)' : 'inherit'}} />
      </button>
    </div>
  </>;
}

export function Postcards() {
  const [top, setTop] = useState(0);
  const [compact, setCompact] = useState(false);
  const order = [7,5,6,4,3,2,1,0];
  const next = () => { setCompact(true); setTop(n => n+1); };
  useCue('compact', () => setCompact(true));
  useCue('postcard', next);
  return <button className="g-stack" data-compact={compact} aria-label={destinations[order[top%8]] + '. Next postcard'} onClick={next}>
    {[0,1,2].map(depth => <span key={depth} style={{'--depth':depth}}>
      <Picture index={order[(top + depth)%order.length]} />
    </span>)}
    {top !== 0 && <span key={top} className="g-flying"><Picture index={order[top%8]}/></span>}
  </button>;
}
