import { useEffect } from 'react';
import { issue } from '../../content/issue';
import { asset } from '../lib/basePath';
import { useIssueStore } from '../state/issueStore';

const { name, tradeDress, coverLine, open, barcode, art } = issue.cover;

// Ransom-note tiles. The list lengths share no factor, so neighbours never match.
const FACES = [
  'var(--font-dela)',
  'var(--font-bungee)',
  'var(--font-special-elite)',
  'var(--font-anton)',
  'var(--font-rubik-dirt)',
  'var(--font-bangers)',
];
const SCRAPS = [
  'bg-surface text-on-surface',
  'bg-highlight text-ink',
  'bg-ink text-paper',
  'bg-accent text-paper',
  'bg-muted text-ink',
];
const CUTS = [
  { rotate: '-5deg', clipPath: 'polygon(3% 6%, 97% 0, 100% 94%, 0 100%)' },
  { rotate: '3deg', clipPath: 'polygon(0 0, 100% 5%, 95% 100%, 4% 96%)' },
  { rotate: '-2deg', clipPath: 'polygon(5% 0, 100% 4%, 97% 97%, 0 100%)' },
  { rotate: '6deg', clipPath: 'polygon(0 5%, 94% 0, 100% 100%, 5% 95%)' },
  { rotate: '-4deg', clipPath: 'polygon(2% 0, 100% 0, 96% 94%, 0 100%)' },
  { rotate: '2deg', clipPath: 'polygon(0 3%, 98% 0, 100% 97%, 3% 100%)' },
  { rotate: '4deg', clipPath: 'polygon(4% 4%, 100% 0, 97% 100%, 0 95%)' },
];

function Masthead() {
  return (
    <h1 className="text-[8.4vw] leading-none landscape:text-[min(5.2vw,12svh)]">
      <span className="sr-only">{name}</span>
      <span
        aria-hidden
        className="flex flex-wrap justify-center gap-x-[0.4em] gap-y-[0.1em] drop-shadow-[3px_3px_0_var(--line)]"
      >
        {name.split(' ').map((word) => (
          <span key={word} className="flex">
            {[...word].map((letter, i) => {
              const n = name.indexOf(word) + i;
              return (
                <span
                  key={i}
                  className={`grid h-[1.25em] place-items-center px-[0.12em] uppercase ${SCRAPS[n % SCRAPS.length]}`}
                  style={{
                    fontFamily: FACES[n % FACES.length],
                    ...CUTS[n % CUTS.length],
                  }}
                >
                  {letter}
                </span>
              );
            })}
          </span>
        ))}
      </span>
    </h1>
  );
}

/** Sits where the 3D cover will be, so it can stand in for it. Portrait insets: see <CoverScene>. */
export function CoverArt() {
  return (
    <img
      src={asset(art.src)}
      alt={art.alt}
      fetchPriority="high"
      className="photocopy absolute inset-0 m-auto h-[94%] max-w-[94%] object-contain portrait:mt-[110px] portrait:h-[calc(100%-290px)] portrait:max-w-[92%]"
    />
  );
}

/** To the stage, or down to the printed objects. */
export function openIssue() {
  useIssueStore.getState().setView('stage');
  const next =
    document.getElementById('objects') ?? document.getElementById('contents');
  next?.scrollIntoView();
  next?.focus({ preventScroll: true });
}

/** The cover's lettering. The pointer goes through it to the art, except on the controls. */
export function CoverOverlay() {
  const print = useIssueStore((s) => s.qualityTier === 'print');

  // The print edition is a normal page, so there Enter only works on the button.
  useEffect(() => {
    if (print) return;
    const onKey = (e: KeyboardEvent) => {
      const busy =
        e.target instanceof Element &&
        e.target.closest('a, button, input, dialog');
      if (e.key === 'Enter' && !busy) openIssue();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [print]);

  return (
    <div className="pointer-events-none relative flex min-h-svh flex-col gap-2 pt-14 pb-4 sm:pb-5">
      <p className="flex justify-between gap-2 border-y-4 border-line bg-surface px-3 py-1 font-display text-[min(0.75rem,2.6vw)] whitespace-nowrap text-on-surface sm:gap-4 sm:px-4 sm:text-sm">
        <span>{tradeDress.issue}</span>
        <span>{tradeDress.date}</span>
        <span>{tradeDress.price}</span>
      </p>
      <Masthead />

      <div className="mt-auto flex flex-wrap items-end justify-between gap-3 px-3 pt-40 sm:gap-x-4 sm:gap-y-5 sm:px-8 landscape:pt-0">
        <p className="hard-shadow pointer-events-auto -rotate-1 border-4 border-line bg-surface px-3 py-1.5 text-sm leading-snug text-on-surface sm:max-w-xs sm:-rotate-2 sm:px-4 sm:py-2 sm:text-base sm:leading-normal lg:text-lg lg:leading-normal">
          {coverLine}
        </p>
        <button
          type="button"
          onClick={openIssue}
          className="hard-shadow pointer-events-auto cursor-pointer border-4 border-line bg-accent px-3 py-2.5 font-display text-base text-paper sm:px-6 sm:py-3 sm:text-2xl hover:bg-highlight hover:text-ink active:translate-1 active:shadow-none"
        >
          {open}
        </button>
        <a
          href={barcode.href}
          className="pointer-events-auto border-4 border-line bg-surface p-1.5 text-center text-[11px] font-bold text-on-surface no-underline sm:p-2 sm:text-xs hover:bg-highlight hover:text-ink"
        >
          <span
            aria-hidden
            className="mx-auto mb-1 block h-6 w-24 sm:h-10 sm:w-32 bg-[repeating-linear-gradient(90deg,var(--line)_0_2px,transparent_2px_5px,var(--line)_5px_6px,transparent_6px_8px,var(--line)_8px_12px,transparent_12px_14px)]"
          />
          {barcode.label}
        </a>
      </div>
    </div>
  );
}
