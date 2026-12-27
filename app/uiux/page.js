import Gallery from './gallery/Gallery';
import ThemeStudy from './ThemeStudy';
import Studies from './Studies';
import './uiux.css';
import './gallery/gallery.css';
import './glass/glass.css';

export const metadata = {
  title: 'UI/UX',
  description: 'Explore glass controls, a miniature phone, 21 interactive widgets, a glass theme switch and six music player studies. Find the React source on GitHub.',
  alternates: { canonical: '/uiux/' }
};

export default function Page() {
  return <div className="shell ux">
    <Gallery />
    <p className="ux-credit gallery-credit">Inspired by <a href="https://x.com/UxDamini_/status/2136863080235868256">Damini Maurya’s interactions</a></p>
    <ThemeStudy />
    <Studies />
  </div>;
}
