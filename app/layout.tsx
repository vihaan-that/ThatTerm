import type { Metadata } from 'next';
import localFont from 'next/font/local';
import type { ReactNode } from 'react';
import { issue } from '../content/issue';
import './globals.css';

// Subset by hand: see app/fonts/README.md.
const dela = localFont({
  src: './fonts/dela-gothic-one.woff2',
  weight: '400',
  variable: '--font-dela',
});
const shantell = localFont({
  src: './fonts/shantell-sans.woff2',
  weight: '400 700',
  variable: '--font-shantell',
});

// Ransom-note masthead faces: a few letters each, so not worth preloading.
const bungee = localFont({
  src: './fonts/bungee.woff2',
  weight: '400',
  variable: '--font-bungee',
  preload: false,
});
const specialElite = localFont({
  src: './fonts/special-elite.woff2',
  weight: '400',
  variable: '--font-special-elite',
  preload: false,
});
const anton = localFont({
  src: './fonts/anton.woff2',
  weight: '400',
  variable: '--font-anton',
  preload: false,
});
const rubikDirt = localFont({
  src: './fonts/rubik-dirt.woff2',
  weight: '400',
  variable: '--font-rubik-dirt',
  preload: false,
});
const bangers = localFont({
  src: './fonts/bangers.woff2',
  weight: '400',
  variable: '--font-bangers',
  preload: false,
});

const fonts = [dela, shantell, bungee, specialElite, anton, rubikDirt, bangers];

/** The saved theme, before the first paint. React takes over from <Chrome>. */
const setTheme = `try {
  if (JSON.parse(localStorage.getItem('issue-1')).state.theme === 'zine')
    document.documentElement.dataset.theme = 'zine';
} catch {}`;

export const metadata: Metadata = {
  ...issue.meta,
  openGraph: { ...issue.meta, type: 'website' },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="punk"
      // The script below may have changed data-theme by the time React looks.
      suppressHydrationWarning
      className={fonts.map((f) => f.variable).join(' ')}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: setTheme }} />
      </head>
      <body>
        <a className="skip-link" href="#contents">
          {issue.ui.skipLink}
        </a>
        {children}
      </body>
    </html>
  );
}
