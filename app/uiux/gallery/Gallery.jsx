'use client';

import { Navigation, Storage, PhotoPages, Postcards } from './Travel';
import { Revenue, AudioNote, Mug, Timer, Room } from './Studio';
import { Calendar, ControlCenter, Pulse, Transfer } from './Controls';
import { Audience, Flight, TypeTools, Focus, Basketball, Hello } from './Play';

export default function Gallery() {
  return <section aria-label="Interactive widgets" className="gallery">
    <div className="tray">
      <Navigation />
      <Storage />
      <PhotoPages />
    </div>
    <div className="tray">
      <Revenue />
      <AudioNote />
      <Mug />
      <Timer />
      <Room />
    </div>
    <div className="tray">
      <Calendar />
      <ControlCenter />
      <Pulse />
      <Transfer />
      <Postcards />
    </div>
    <div className="tray">
      <Audience />
      <Flight />
      <TypeTools />
      <Focus />
      <Basketball />
      <Hello />
    </div>
  </section>;
}
