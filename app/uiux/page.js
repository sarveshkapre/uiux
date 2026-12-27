import Gallery from './gallery/Gallery';
import ThemeStudy from './ThemeStudy';
import Studies from './Studies';
import './uiux.css';
import './gallery/gallery.css';

export const metadata = {
  title: 'UI/UX',
  description: 'Try 21 interactive widgets, a glass theme switch and six music player studies. Explore the React source on GitHub.',
  alternates: { canonical: '/uiux/' }
};

export default function Page() {
  return <div className="shell ux">
    <header className="ux-intro">
      <h1>UI/UX</h1>
      <nav aria-label="Interaction studies">
        <a href="#theme-toggle">Theme toggle</a>
        <a href="#music-player">Music player</a>
        <a href="https://github.com/sarveshkapre/uiux">GitHub <span aria-hidden="true">↗</span></a>
      </nav>
    </header>
    <Gallery />
    <p className="ux-credit gallery-credit">Inspired by <a href="https://x.com/UxDamini_/status/2136863080235868256">Damini Maurya’s interactions</a></p>
    <ThemeStudy />
    <Studies />
  </div>;
}
