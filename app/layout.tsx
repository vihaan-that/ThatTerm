import type { Metadata } from 'next';
import {
  Anton,
  Bangers,
  Bungee,
  Dela_Gothic_One,
  Rubik_Dirt,
  Shantell_Sans,
  Special_Elite,
} from 'next/font/google';
import type { ReactNode } from 'react';
import { issue } from '../content/issue';
import './globals.css';

const dela = Dela_Gothic_One({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-dela',
});
const shantell = Shantell_Sans({
  subsets: ['latin'],
  axes: ['BNCE', 'INFM'],
  variable: '--font-shantell',
});

// Ransom-note masthead faces: a few letters each, so not worth preloading.
const bungee = Bungee({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-bungee',
  preload: false,
});
const specialElite = Special_Elite({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-special-elite',
  preload: false,
});
const anton = Anton({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-anton',
  preload: false,
});
const rubikDirt = Rubik_Dirt({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-rubik-dirt',
  preload: false,
});
const bangers = Bangers({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-bangers',
  preload: false,
});

const fonts = [dela, shantell, bungee, specialElite, anton, rubikDirt, bangers];

export const metadata: Metadata = {
  ...issue.meta,
  openGraph: { ...issue.meta, type: 'website' },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="punk"
      className={fonts.map((f) => f.variable).join(' ')}
    >
      <body>
        <a className="skip-link" href="#contents">
          {issue.ui.skipLink}
        </a>
        {children}
      </body>
    </html>
  );
}
