// Replace with your app's theme action if it already sets data-theme on <html>.
export function toggleTheme() {
  const root = document.documentElement;
  const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = theme;
  try { localStorage.setItem('gallery-theme', theme); } catch {}
}
