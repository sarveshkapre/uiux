'use client';

import { useEffect, useRef, useState } from 'react';
import { toggleTheme } from '../../components/ThemeSelect';
import { eclipse } from './eclipse';
import './silk.css';

const rays = Array.from({ length: 8 }, (_, i) =>
  <path key={i} d="M24 2v5" transform={'rotate(' + i * 45 + ' 24 24)'} />);

function SolarDisk() {
  return <svg className="solar-disk" viewBox="-32 -32 64 64" aria-hidden="true">
    <defs>
      <radialGradient id="corona">
        <stop offset=".26" stopColor="#ffda92" stopOpacity=".58" />
        <stop offset=".44" stopColor="#ffc573" stopOpacity=".18" />
        <stop offset="1" stopColor="#ffd595" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="diamond">
        <stop stopColor="white" />
        <stop offset=".16" stopColor="#fff7d2" stopOpacity=".96" />
        <stop offset=".45" stopColor="#ffdc9d" stopOpacity=".32" />
        <stop offset="1" stopColor="#ffcb74" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="rim" x1="0" y1="1" x2="1" y2=".2">
        <stop stopColor="#ffcb80" />
        <stop offset=".48" stopColor="#ffe5ab" />
        <stop offset="1" stopColor="#fffef8" />
      </linearGradient>
      <radialGradient id="umbra" cx=".68" cy=".25" r=".8">
        <stop stopColor="#342c26" /><stop offset="1" stopColor="#100e0e" />
      </radialGradient>
      <mask id="lunar-shadow" maskUnits="userSpaceOnUse" x="-24" y="-24" width="48" height="48">
        <circle r="20.5" fill="white" />
        <circle className="lunar-cut" r="20.55" fill="black" />
      </mask>
    </defs>
    <circle r="56" fill="url(#corona)" opacity="var(--halo)" />
    <g opacity="var(--core)">
      <circle className="solar-body" r="10.5" fill="#403731" />
      <circle className="solar-body" r="10.5" fill="url(#umbra)" opacity="var(--dusk)" />
    </g>
    <g className="solar-rays" transform="translate(-24 -24)" strokeLinecap="round" opacity="var(--ray)">
      <g stroke="#453b36">{rays}</g>
      <g stroke="#fff2ce" opacity="var(--rayLight)">{rays}</g>
    </g>
    <circle r="20.4" fill="none" stroke="url(#rim)" strokeWidth="1.15" opacity="var(--halo)" />
    <g opacity="var(--glint)">
      <circle cx="17.6" cy="-10.3" r="12" fill="url(#diamond)" />
      <circle cx="17.6" cy="-10.3" r="1.4" fill="white" />
    </g>
    <circle r="21" fill="#fffdf7" opacity="var(--crescent)" mask="url(#lunar-shadow)" />
  </svg>;
}

export default function ThemeStudy() {
  const [dark, setDark] = useState(false);
  const [rate, setRate] = useState(1);
  const stage = useRef(null);
  const speed = useRef(1);

  useEffect(() => {
    const root = document.documentElement;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let position = Number(root.dataset.theme === 'dark');
    let target = position;
    let request, previous;

    function render() {
      const frame = eclipse(position);
      for (const [key, value] of Object.entries(frame)) {
        stage.current.style.setProperty('--' + key, value.toFixed(5));
      }
    }

    function step(now) {
      const delta = Math.max(0, now - previous) * speed.current / 1250;
      previous = now;
      position = target ? Math.min(1, position + delta) : Math.max(0, position - delta);
      render();
      if (position !== target) request = requestAnimationFrame(step);
    }

    function sync() {
      target = Number(root.dataset.theme === 'dark');
      setDark(Boolean(target));
      cancelAnimationFrame(request);
      if (reduced.matches || position === target) {
        position = target;
        render();
      } else {
        previous = performance.now();
        request = requestAnimationFrame(step);
      }
    }

    sync();
    const observer = new MutationObserver(sync);
    observer.observe(root, { attributeFilter: ['data-theme'] });
    reduced.addEventListener('change', sync);
    return () => {
      observer.disconnect();
      reduced.removeEventListener('change', sync);
      cancelAnimationFrame(request);
    };
  }, []);

  return <section className="study silk" id="theme-toggle" aria-labelledby="silk-title">
    <div className="silk-stage" ref={stage}>
      <button className="silk-switch" type="button" role="switch"
        aria-label="Dark theme" aria-checked={dark} onClick={toggleTheme}>
        <svg className="silk-sun" viewBox="0 0 48 48" aria-hidden="true">
          <circle cx="24" cy="24" r="10" />{rays}
        </svg>
        <svg className="silk-moon" viewBox="0 0 48 48" aria-hidden="true">
          <path d="M20 4A20.4 20.4 0 1 0 44 28A18 18 0 0 1 20 4Z" />
        </svg>
        <span className="silk-lens" aria-hidden="true"><SolarDisk /></span>
      </button>
    </div>
    <div className="study-copy">
      <h2 id="silk-title">Theme toggle</h2>
      <p>Tap the glass to change the site theme. Watch the sun’s rays pull inward and a thin ring of light open into a crescent.</p>
      <div className="speed-control">
        <span id="speed-label">Animation speed</span>
        <div className="ux-switch" role="group" aria-labelledby="speed-label">
          {[1, .5, .25].map(value => <button key={value} type="button" aria-pressed={rate === value}
            onClick={() => { speed.current = value; setRate(value); }}>{value}×</button>)}
        </div>
      </div>
      <p className="ux-credit">Design by <a href="https://x.com/bestdesignsonx/status/2135163406701547539">@matteodotsui</a></p>
    </div>
  </section>;
}
