import { issue } from '../../content/issue';
import { counted, useIssueStore } from '../state/issueStore';
import { CoverArt, CoverOverlay } from './CoverOverlay';
import { Letters, ObjectArt } from './ObjectPanel';

// A comic page, not a grid of equal cards: each tier is 6 columns wide, 13 panels in all.
const PANELS = [
  ...['sm:col-span-4', 'sm:col-span-2'],
  ...['sm:col-span-2', 'sm:col-span-2', 'sm:col-span-2'],
  ...['sm:col-span-3', 'sm:col-span-3'],
  ...['sm:col-span-2', 'sm:col-span-2', 'sm:col-span-2'],
  ...['sm:col-span-2', 'sm:col-span-4'],
  'sm:col-span-6',
];
const TINTS = ['bg-field', 'bg-highlight', 'bg-accent', 'bg-muted'];

/** All 13 objects and the letters page. */
export function PrintObjects() {
  const select = useIssueStore((s) => s.select);

  return (
    <>
      <section
        id="objects"
        tabIndex={-1}
        aria-labelledby="objects-title"
        className="mx-auto max-w-6xl scroll-mt-16 px-4 py-12"
      >
        <h2
          id="objects-title"
          className="misregistered mb-6 font-display text-4xl"
        >
          {issue.ui.index}
        </h2>
        <ul className="grid gap-4 sm:grid-cols-6 sm:gap-6">
          {counted.map((object, i) => (
            <li
              key={object.id}
              className={`relative flex flex-col border-4 border-line bg-surface text-on-surface focus-within:bg-highlight focus-within:text-ink hover:bg-highlight hover:text-ink ${PANELS[i]}`}
            >
              <div
                className={`halftone grid h-56 grid-rows-1 place-items-center border-b-4 border-line p-3 ${TINTS[i % TINTS.length]}`}
              >
                <ObjectArt object={object} />
              </div>
              <div className="space-y-2 p-4">
                <h3 className="font-display text-xl leading-tight">
                  {/* The button's hit area is the whole panel. */}
                  <button
                    type="button"
                    onClick={() => select(object.id)}
                    className="cursor-pointer text-left after:absolute after:inset-0"
                  >
                    {object.title}
                  </button>
                </h3>
                <p>{object.balloons[0]}</p>
                <p className="text-sm font-bold">{object.stat}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <footer className="mx-auto max-w-6xl space-y-3 px-4 pb-12">
        <h2 className="font-display text-2xl">{issue.letters.title}</h2>
        <p>{issue.letters.intro}</p>
        <Letters />
      </footer>
    </>
  );
}

/** The print edition: the whole issue as a plain page. Must not import three.js. */
export function PrintStage() {
  return (
    <>
      <div className="relative">
        <CoverArt />
        <CoverOverlay />
      </div>
      <PrintObjects />
    </>
  );
}
