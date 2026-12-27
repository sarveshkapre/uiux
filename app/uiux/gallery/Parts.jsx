import { useSpring } from './motion';

export function Glyph({ d, fill = 'none', ...props }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill={fill} stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d={d} />
  </svg>;
}

export const down = 'M6 9l6 6 6-6';
export const check = 'M5 12l5 5L20 6';
export const bluetooth = 'M5 6l14 12-7 5V1l7 5L5 18';

export function Segments({ label, options, selected, choose }) {
  const position = useSpring(selected);
  return <div className="g-segments" role="group" aria-label={label}
    style={{ '--count': options.length, '--index': position }}>
    {options.map((option, i) => <button key={i} aria-pressed={selected === i}
      onClick={() => choose(i)} style={{'--slot': i}}>{option}</button>)}
  </div>;
}

export function Picture({ index, title }) {
  return <span className="g-picture" role={title ? 'img' : undefined} aria-label={title}
    style={{ backgroundPosition: (index % 4) * 100 / 3 + '% ' + Math.floor(index / 4) * 100 / 3 + '%' }} />;
}
