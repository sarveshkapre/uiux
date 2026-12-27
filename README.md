# UI/UX

[Try the gallery](https://sarveshkapre.com/uiux/) · [UI math](https://sarveshkapre.com/uiux/#math) · [Eclipse switch](https://sarveshkapre.com/uiux/#theme-toggle) · [Music player](https://sarveshkapre.com/uiux/#music-player)

A collection of glass controls, a miniature phone, 21 interactive widgets, a reversible day-to-night switch, six math experiments and six studies of layout and spacing. Built with React, CSS, SVG, Canvas and Web Audio. The static demo runs entirely in the browser.

Choose **Replay** next to either collection to watch the controls in sequence. Set the speed to 1×, 0.5× or 0.25× to inspect the transitions. Interacting with a widget interrupts the sequence. The replay is silent. Press Play in the phone’s music player or on the audio note to hear a synthesized loop.

Tap the phone’s black pill to expand the player, or use the action button to cycle through ringer, flashlight and focus previews. Try searching for “waves”, “snow” or “flowers” in the beach toolbar. Escape restores the selected icon. The share sheet, publish button, sample code, email and quick settings only change local demo state. No messages are sent, hardware accessed or settings saved.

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
| [Glass](app/uiux/glass/Glass.jsx) | Adjust tint, step the quantity and tap the notification badge |
| [Album](app/uiux/glass/Album.jsx) | Swipe the photos, open a question or transform the dock into search |
| [Phone](app/uiux/glass/Phone.jsx) | Expand the player, set a timer and try the app sheets |
| [Travel](app/uiux/gallery/Travel.jsx) | Step through a route, switch storage views, watch the meter, page through photos, add a fourth photo and flip postcards. |
| [Studio](app/uiux/gallery/Studio.jsx) | Compare revenue, scrub a six-second melody, drag the mug dial, pause the timer and open the room. |
| [Controls](app/uiux/gallery/Controls.jsx) | Change the date, move the sliders, toggle a heartbeat and replay an upload. |
| [Play](app/uiux/gallery/Play.jsx) | Switch chart periods, advance a flight, format a text sample, inspect daily focus, shoot a three and make eye contact. |
| [UI math](app/uiux/math/MathLab.jsx) | Vary the switch inset, compose padding, scale type, scrub a spring, move a lens and measure an arc. See the [calculations](app/uiux/math/model.js). |
| [Theme](app/uiux/ThemeStudy.js) | Run the [eclipse](app/uiux/eclipse.js) at quarter speed. Tap again in mid-transition to reverse it. |
| [Music](app/uiux/Studies.js) | Try safe areas, a resizable player, a 4 px grid, spacing scales, space tokens and a 24-column grid. |

The control center, navigation, room, device readings, uploads and charts use sample data. The demo never changes system settings, accesses your location, reads files or connects to a call. The audio is synthesized on the device after a click. The theme choice is stored in your browser. Motion follows the reduced-motion setting.

## Compare the same dashboard state

In Yasir Ahmad Noori’s dashboard video, compare the opening frame with the five-second mark. At first, the bottom edge of the balance card cuts through Income, Expenses and Saved. Tighter spacing above the figures brings all three labels inside the card.

The final frame is harder to judge. A chart replaces the three amounts, and paid rent takes the place of an overdue electric bill. **Keep the same data, warnings and viewport when comparing layouts.**

Try it on the [Revenue widget](app/uiux/gallery/Studio.jsx). How much did revenue grow from May to June, and which figures support that answer?

1. Select **Monthly** and let the numbers settle. Capture the widget.
2. Change only the `gap` on `.g-revenue > .g-line:last-child` in [gallery.css](app/uiux/gallery/gallery.css). Compare both captures at the same width. Blur just the text for a moment. Can you still see two distinct pairs below the chart?
3. Restore the text. Can you spot **+24%** and verify it against **May $3,250** and **Jun $4,030**? Repeat at a narrow width. Watch for a month wrapping away from its amount.

## The mathematics behind UI/UX

[Geometry](https://sarveshkapre.com/uiux/#math-geometry) · [Spacing](https://sarveshkapre.com/uiux/#math-spacing) · [Typography](https://sarveshkapre.com/uiux/#math-typography) · [Springs](https://sarveshkapre.com/uiux/#math-springs) · [Glass](https://sarveshkapre.com/uiux/#math-glass) · [Arcs](https://sarveshkapre.com/uiux/#math-arcs)

Try doubling the natural period of the spring with damping held fixed. The time to the first peak doubles and the overshoot stays the same. Use the timeline to inspect the motion even with reduced motion enabled. The lens uses a scaled crop and blur over the existing Alpine photo.

### Measure a curved row

The middle-left example in [the montage shared by @RealMarvelX](https://x.com/realmarvelx/status/2137077300671795460) turns photos around a fixed reading position. In [Arcs](https://sarveshkapre.com/uiux/#math-arcs), the angle sets both the tilt of a photo and its position. Each step covers the same distance around the circle. The horizontal spacing changes with every step.

Try a radius of 40% and a turn of 30°. The first step spans 20% of the frame width. The second spans only 14.6%. Compare the measurements with the actual corners when the radius shrinks. Tap a photo, swipe, or focus **Next** and use the arrow keys. The buttons stay put even when the photos overlap.

Keep the [spring](app/uiux/gallery/motion.js) moving through the last photo into the first. Only wrap the offset of each picture while it is invisible. Resetting the spring to zero at the end of the list would send every picture back across the stage.

### Measure the gap once

In the invoice dashboard by `@design_josim`, two adjacent panels each contribute 20 px of padding at the shared edge (0:28). That already puts 40 px between their contents. Adding another 40 px of grid gap would double it. When the panels stack, check which padding still applies.

The date range selector (0:33) shows the same idea at a smaller scale. Its 6 px outer radius and 2 px inset leave a 4 px inner radius. When the selection sits at an end, these radii let the curves share a center so the gap stays even around the bend.

Try the [Notifications switch](app/uiux/glass/Glass.jsx). In [the switch styles](app/uiux/glass/glass.css), the track measures 62 × 32 px and the thumb measures 37 × 26 px. With a 3 px inset at rest, the rounded ends have radii of 16 and 13 px. The thumb travels **62 − 37 − 2 × 3 = 19 px**.

Change the inset to 4 px while keeping the track size and thumb width fixed. The thumb should now be 24 px tall and travel 17 px. Keep the old travel and it will stop just 2 px from the right edge. Check both ends after the spring settles.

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

These are independent implementations inspired by [Nero’s glass demo](https://x.com/neropursue/status/2136770507726872718), [Damini Maurya’s motion studies](https://x.com/UxDamini_/status/2136863080235868256), [Matteo’s theme toggle](https://x.com/bestdesignsonx/status/2135163406701547539) and [Max’s design systems video](https://x.com/maxinspo/status/2136754550472056863). The reference videos and third-party code are not bundled. The gallery uses generated artwork, fictional portraits and original synthesized music.

The three glass gallery photographs are [CC0](https://creativecommons.org/publicdomain/zero/1.0/) via Wikimedia Commons. They are separate from the code license.

- [Bougainvillea by Gkm563](https://commons.wikimedia.org/wiki/File:Bright_magenta_Bougainvillea_flowers_against_cloudy_blue_sky.jpg)
- [Gornergrat by Samuel Zeller](https://commons.wikimedia.org/wiki/File:Gornergrat_ridge_under_patchy_clouds_%28Unsplash%29.jpg)
- [Palm Coast by Lance Asper](https://commons.wikimedia.org/wiki/File:Ocean_waves_drone_view_of_Palm_Coast_beach.jpg)

The source is available under the [MIT license](LICENSE). The bundled Inter typeface is distributed under its [SIL Open Font License](public/fonts/Inter-OFL.txt).
