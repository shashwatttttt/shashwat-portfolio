import './globals.css';
import { Geist, Geist_Mono, Fraunces, Caveat } from 'next/font/google';
import Header from '../components/Header';
import Pencil from '../components/Pencil';

const sans = Geist({ subsets: ['latin'], variable: '--f-sans' });
const mono = Geist_Mono({ subsets: ['latin'], variable: '--f-mono' });
const serif = Fraunces({ subsets: ['latin'], variable: '--f-serif' });
const hand = Caveat({ subsets: ['latin'], variable: '--f-hand' });

export const metadata = {
  title: 'Shashwat Tiwari · AI Security Engineer',
  description: 'AI and application security engineer. I build it, then I try to break it.',
};

// apply the saved theme before first paint (no light/dark flash)
const themeScript = `try{var t=localStorage.getItem('theme');if(t)document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${serif.variable} ${hand.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <Pencil />
        <Header />
        <main>{children}</main>
        <footer className="foot mono">© 2026 Shashwat Tiwari · New Delhi, India</footer>
      </body>
    </html>
  );
}
