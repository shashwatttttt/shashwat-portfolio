import './globals.css';
import './playful.css';
import './scrapbook.css';
import Script from 'next/script';
import { Geist, Geist_Mono, Fraunces, Caveat } from 'next/font/google';
import Header from '../components/Header';
import Pencil from '../components/Pencil';
import MemoryFolder from '../components/MemoryFolder';
import Reveal from '../components/Reveal';
import Boot from '../components/Boot';
import CommandK from '../components/CommandK';

const sans = Geist({ subsets: ['latin'], variable: '--f-sans' });
const mono = Geist_Mono({ subsets: ['latin'], variable: '--f-mono' });
const serif = Fraunces({ subsets: ['latin'], variable: '--f-serif' });
const hand = Caveat({ subsets: ['latin'], variable: '--f-hand' });

export const metadata = {
  icons: {
  icon: [{ url: '/favicon.ico?v=2', sizes: 'any' }, { url: '/icon.png?v=2', type: 'image/png', sizes: '512x512' }],
  apple: '/apple-icon.png?v=2',
},
  title: 'Shashwat Tiwari · AI Security Engineer',
  description: 'AI and application security engineer. I build it, then I try to break it.',
};

// apply the saved theme before first paint (no light/dark flash)
const themeScript = `try{var t=localStorage.getItem('theme');if(t)document.documentElement.dataset.theme=t}catch(e){}`;


// If the page's scripts never start (blocked, wrong address, a bad chunk), say so on the page
// instead of leaving a silently dead site. Removed by <Boot /> as soon as React is running.
const diagScript = `(function(){var errs=[];function add(m){errs.push(String(m).slice(0,240))}
addEventListener('error',function(e){var t=e.target;if(t&&t!==window&&(t.src||t.href))add('could not load '+(t.src||t.href));else add(e.message)},true);
addEventListener('unhandledrejection',function(e){add(e.reason&&e.reason.message||e.reason)});
setTimeout(function(){if(document.documentElement.dataset.alive)return;
var d=document.createElement('div');d.id='js-diag';d.setAttribute('role','alert');
d.style.cssText='position:fixed;left:12px;right:12px;bottom:12px;z-index:99999;background:#2b1114;color:#ffd9d9;border:1px solid #ff6b6b;border-radius:10px;padding:12px 14px;font:13px/1.5 ui-monospace,Consolas,monospace;max-height:45vh;overflow:auto';
d.textContent='Scripts did not start on this page, so the clock, pencil, sign, GitHub and LeetCode cannot run. Address: '+location.origin+'. '+(errs.length?'Open http://localhost:3000 instead of this address. Problems seen: '+errs.join(' | '):'No error was reported; open http://localhost:3000 (not an IP address), a private window (extensions off), then press F12 and open the Console tab.');
document.body.appendChild(d)},4000)})();`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${serif.variable} ${hand.variable}`} suppressHydrationWarning>
      <head>
        <Script id="theme-init" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: themeScript }} />
        <Script id="js-diag-init" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: diagScript }} />
      </head>
      <body>
        <Boot />
        <Pencil />
        <Header />
        <MemoryFolder />
        <Reveal />
        <CommandK />
        <main>{children}</main>
        <footer className="foot mono">© 2026 Shashwat Tiwari · New Delhi, India</footer>
      </body>
    </html>
  );
}
