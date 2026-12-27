# UI/UX

[Try the gallery](https://sarveshkapre.com/uiux/) · [Eclipse switch](https://sarveshkapre.com/uiux/#theme-toggle) · [Music player](https://sarveshkapre.com/uiux/#music-player)

A collection of 21 small interactive controls, a reversible day-to-night switch, and six studies of layout and spacing. Built with React, CSS, SVG, Canvas and Web Audio. The static demo runs entirely in the browser.

Choose **Replay** to watch the controls in sequence. Set the speed to 1×, 0.5× or 0.25× to inspect the transitions. Interacting with a widget interrupts the sequence. The replay is silent. Press Play on the audio note to hear the melody.

The [motion model](app/uiux/gallery/physics.js) uses lightly damped springs with separate settings for the selector, dial, charts and meter. The map and plane follow a clock. The timing is an approximation from a quarter-speed visual review.

## Run locally

Use Node.js 22 or 24 and npm.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000/). Run `npm run build` followed by `npm test` to check the exported pages, travel controls and eclipse timeline. The export in `out/` can be served from the root of a static host.

## Explore the source

| File | What to try |
| --- | --- |
| [Travel](app/uiux/gallery/Travel.jsx) | Step through a route, switch storage views, watch the meter, page through photos, add a fourth photo and flip postcards. |
| [Studio](app/uiux/gallery/Studio.jsx) | Compare revenue, scrub a six-second melody, drag the mug dial, pause the timer and open the room. |
| [Controls](app/uiux/gallery/Controls.jsx) | Change the date, move the sliders, toggle a heartbeat and replay an upload. |
| [Play](app/uiux/gallery/Play.jsx) | Switch chart periods, advance a flight, format a text sample, inspect daily focus, shoot a three and make eye contact. |
| [Theme](app/uiux/ThemeStudy.js) | Run the [eclipse](app/uiux/eclipse.js) at quarter speed. Tap again in mid-transition to reverse it. |
| [Music](app/uiux/Studies.js) | Try safe areas, a resizable player, a 4 px grid, spacing scales, space tokens and a 24-column grid. |

The control center, navigation, room, device readings, uploads and charts use sample data. The demo never changes system settings, accesses your location, reads files or connects to a call. The audio is synthesized on the device after a click. The theme choice is stored in your browser. Motion follows the reduced-motion setting.

## Reuse a control

For example, copy `app/uiux/gallery/`, `app/uiux/uiux.css`, `app/base.css` and the relevant artwork under `public/uiux/` into a Next.js project. The base stylesheet supplies the theme tokens and global resets. Adapt those rules to your app as needed.

```jsx
'use client';

import './base.css';
import './uiux/uiux.css';
import './uiux/gallery/gallery.css';
import { Mug } from './uiux/gallery/Studio';

export default function Example() {
  return (
    <div className="ux">
      <div className="gallery">
        <div className="tray"><Mug /></div>
      </div>
    </div>
  );
}
```

The tray provides a sizing container. The full [gallery](app/uiux/gallery/Gallery.jsx) shows how to arrange several controls. For the switch, connect [toggleTheme](components/ThemeSelect.jsx) to your own theme action and update `data-theme` on the root element.

## Design references and license

These are independent implementations inspired by [Damini Maurya’s motion studies](https://x.com/UxDamini_/status/2136863080235868256), [Matteo’s theme toggle](https://x.com/bestdesignsonx/status/2135163406701547539) and [Max’s design systems video](https://x.com/maxinspo/status/2136754550472056863). The reference videos and third-party code are not bundled. The gallery uses generated artwork, fictional portraits and original synthesized music.

The source is available under the [MIT license](LICENSE). The bundled Inter typeface is distributed under its [SIL Open Font License](public/fonts/Inter-OFL.txt).
