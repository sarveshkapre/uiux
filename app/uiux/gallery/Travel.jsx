import { useId, useState } from 'react';
import { Glyph, Picture, Segments, check } from './Parts';
import { useTween } from './motion';
import { vehicle, road, destinations, photoPage } from './travel';

const stops = [
  [129, 'Continue on Oak Ave', 'Oak Avenue', 8, 32],
  [233, 'Turn right on Pine St', 'Pine Street', 4, 24],
  [293, 'Turn left on River Rd', 'River Road', 1, 16],
  [335, 'You’ve arrived', 'Destination', 0, 0]
];

export function Navigation() {
  const [step, setStep] = useState(0);
  const [distance, instruction, street, minutes, speed] = stops[step];
  const id = useId();
  const traveled = useTween(distance, step ? 1050 : 1550);
  const [x, y, angle] = vehicle(traveled);
  return <button className="g-tile g-map" onClick={() => setStep((step + 1) % stops.length)}
    aria-label={'Smart navigation, ' + instruction + (minutes ? '. Next turn' : '. Replay route')}>
    <svg viewBox="0 0 240 186" aria-hidden="true">
      <defs>
        <pattern id={id} width="94" height="51" patternUnits="userSpaceOnUse">
          <path fill="var(--block)" d="M4 4h37v40H4zM46 4h44v21H46zM46 30h44v17H46z"/>
          <path fill="var(--pale)" d="M9 9h22v22H9zM53 35h31v8H53z"/>
        </pattern>
      </defs>
      <rect width="240" height="186" fill={'url(#' + id + ')'}/>
      <path d="M-30 5L270 167M155 -20L54 193" stroke="var(--tile)" strokeWidth="11"/>
      <path d={road} stroke="var(--blue)" strokeWidth="8" strokeLinejoin="round" fill="none" opacity=".25"/>
      <path d={road} stroke="var(--blue)" strokeWidth="6" strokeLinejoin="round" fill="none"
        strokeDasharray="335" strokeDashoffset={335 - traveled}/>
      <circle cx="196" cy="22" r="6" fill="var(--blue)" stroke="white" strokeWidth="3"/>
      <g transform={'translate(' + x + ' ' + y + ')'}>
        <circle r="24" fill="#2956ff24"/>
        <circle r="16" fill="#2454fa" stroke="white" strokeWidth="2" className="g-shadow"/>
        <path d="M0 -10L8 8L0 4L-8 8Z" fill="white" style={{transform:'rotate(' + angle + 'deg)'}}/>
      </g>
    </svg>
    <span className="g-directions"><small>Destination</small>{instruction}<small>{speed} km/h</small></span>
    <span className="g-eta">{street} <small>· {minutes ? minutes + ' min remaining' : 'Replay'}</small></span>
  </button>;
}

export function Storage() {
  const [tab, setTab] = useState(0);
  const [title, gb] = [['Cloud storage',144],['My files',96],['Shared files',70]][tab];
  const value = Math.round(useTween(gb));
  return <>
    <div className="g-tile g-storage-tabs">
      <Segments label="Storage view" options={['Storage','Files','Shared']} selected={tab} choose={setTab} />
    </div>
    <button className="g-tile g-storage" onClick={() => setTab((tab + 1) % 3)} aria-label={title + ', ' + gb + ' of 200 GB. Switch view'}>
      <span className="g-meter"><svg viewBox="0 0 80 80" aria-hidden="true">
        <circle cx="40" cy="40" r="35" pathLength="200" stroke="var(--pale)"/>
        <circle cx="40" cy="40" r="35" pathLength="200" stroke={tab ? 'var(--blue)' : 'currentColor'} strokeDasharray={value + ' 200'}/>
      </svg>{Math.round(value / 2)}%</span>
      <span>{title}<small>{value} of 200 GB</small></span>
    </button>
  </>;
}

export function PhotoPages() {
  const [page, select] = useState(0);
  const [added, setAdded] = useState([]);
  const extra = added.includes(page);
  return <>
    <div className="g-tile g-pages">
      <button aria-label="Previous photos" onClick={() => select((page + 4) % 5)}><Glyph d="M15 6l-6 6 6 6"/></button>
      <Segments label="Photo pages" options={[1,2,3,4,5]} selected={page} choose={select}/>
      <button aria-label="Next photos" onClick={() => select((page + 1) % 5)}><Glyph d="M9 6l6 6-6 6"/></button>
    </div>
    <div className="g-tile g-photos">
      <button aria-label="Show next photo set" onClick={() => select((page + 1) % 5)}>
        {photoPage(page, extra).map(i => <Picture index={i} key={i} title={destinations[i]} />)}
      </button>
      <button aria-label={extra ? 'Remove fourth photo' : 'Add fourth photo'}
        onClick={() => setAdded(extra ? added.filter(i => i !== page) : [...added, page])}>
        <Glyph d={extra ? check : 'M5 12h14M12 5v14'} style={{color:extra ? 'var(--blue)' : 'inherit'}} />
      </button>
    </div>
  </>;
}

export function Postcards() {
  const [top, setTop] = useState(4);
  return <button className="g-stack" aria-label={destinations[top] + '. Next postcard'}
    onClick={() => setTop((top + 1) % 8)}>
    {[0,1,2,3].map(depth => <span key={(top + depth) % 8} style={{'--depth':depth}}>
      <Picture index={(top + depth) % 8} />
    </span>)}
  </button>;
}
