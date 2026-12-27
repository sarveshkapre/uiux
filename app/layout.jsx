import './base.css';

export const metadata = {
  metadataBase: new URL('https://sarveshkapre.com'),
  title: 'UI/UX · Sarvesh Kapre'
};

const restore = `try {
  if (localStorage.getItem("gallery-theme") === "dark") {
    document.documentElement.dataset.theme = "dark";
  }
} catch {}`;

export default function Layout({ children }) {
  return <html lang="en" data-theme="light" suppressHydrationWarning>
    <head><script dangerouslySetInnerHTML={{__html:restore}}/></head>
    <body><main>{children}</main></body>
  </html>;
}
