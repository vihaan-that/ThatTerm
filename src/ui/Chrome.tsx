import { useEffect, useRef } from 'react';
import { issue } from '../../content/issue';
import { counted, useIssueStore } from '../state/issueStore';

const { ui, cover } = issue;

function IndexList() {
  const foundIds = useIssueStore((s) => s.foundIds);
  const hoveredId = useIssueStore((s) => s.hoveredId);
  const hover = useIssueStore((s) => s.hover);
  const select = useIssueStore((s) => s.select);
  const setIndexOpen = useIssueStore((s) => s.setIndexOpen);
  const print = useIssueStore((s) => s.qualityTier === 'print');
  const deviceTier = useIssueStore((s) => s.deviceTier);

  // A focused item that goes away with the list never blurs.
  useEffect(() => () => hover(null), [hover]);

  return (
    <nav
      id="room-index"
      aria-label={ui.index}
      // Hangs off the whole bar: on phones its button is too far left for the list to fit under it.
      className="hard-shadow absolute top-full right-3 max-h-[70svh] w-72 overflow-y-auto border-4 border-line bg-surface text-sm text-on-surface"
    >
      <ul>
        {counted.map(({ id, name }) => (
          <li key={id}>
            <button
              type="button"
              onClick={() => {
                select(id);
                setIndexOpen(false);
              }}
              onFocus={() => hover(id)}
              onBlur={() => hover(null)}
              onMouseEnter={() => hover(id)}
              onMouseLeave={() => hover(null)}
              className={`flex min-h-11 w-full cursor-pointer items-center justify-between px-3 text-left ${
                hoveredId === id ? 'bg-highlight text-ink' : ''
              }`}
            >
              {name}
              {foundIds.includes(id) && (
                <span>
                  <span aria-hidden>✓</span>
                  <span className="sr-only">{ui.found}</span>
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>
      {/* A device that can't run the 3D edition, or asked not to, isn't offered it. */}
      {deviceTier && deviceTier !== 'print' && (
        <button
          type="button"
          onClick={() => {
            useIssueStore
              .getState()
              .setQualityTier(print ? deviceTier : 'print');
            setIndexOpen(false);
            document.getElementById('contents')?.focus();
          }}
          className="sticky bottom-0 min-h-11 w-full cursor-pointer border-t-4 border-line bg-surface px-3 text-left font-bold hover:bg-highlight hover:text-ink"
        >
          {print ? ui.to3d : ui.toPrint}
        </button>
      )}
    </nav>
  );
}

/** The bar across the top of every view. */
export function Chrome() {
  const theme = useIssueStore((s) => s.theme);
  const indexOpen = useIssueStore((s) => s.indexOpen);
  const found = useIssueStore((s) => s.foundIds.length);
  const { setView, setIndexOpen, setTerminalOpen, toggleTheme } =
    useIssueStore.getState();
  const indexToggle = useRef<HTMLButtonElement>(null);
  const indexArea = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Not `theme`: while hydrating that is still the default, and would flash.
    document.documentElement.dataset.theme = useIssueStore.getState().theme;
  }, [theme]);

  useEffect(() => {
    if (!indexOpen) return;
    const onPress = (e: PointerEvent) => {
      if (!indexArea.current?.contains(e.target as Node)) setIndexOpen(false);
    };
    document.addEventListener('pointerdown', onPress);
    return () => document.removeEventListener('pointerdown', onPress);
  }, [indexOpen, setIndexOpen]);

  return (
    <header className="fixed inset-x-0 top-0 z-10 flex items-center justify-between gap-2 border-b-4 border-line bg-surface px-2 py-1.5 text-xs whitespace-nowrap text-on-surface sm:px-6 sm:text-sm">
      <div className="flex items-center gap-1.5 sm:gap-3">
        <button
          type="button"
          onClick={() => {
            setView('cover');
            window.scrollTo(0, 0);
          }}
          className="thumb min-h-8 cursor-pointer font-display text-sm uppercase hover:text-accent sm:pointer-fine:min-h-0 sm:text-base"
        >
          {cover.name.split(' ')[0]}
        </button>
        <p className="border-2 border-line bg-ink px-1.5 py-0.5 text-xs font-bold text-paper max-[359px]:sr-only sm:px-2">
          <span className="sr-only sm:not-sr-only">{ui.found} </span>
          {found} / {counted.length}
        </p>
      </div>

      <div className="flex items-center gap-1 sm:gap-2">
        <div
          ref={indexArea}
          onBlur={({ currentTarget, relatedTarget }) => {
            // Null when nothing takes focus: Safari does that for every click on a button.
            if (relatedTarget && !currentTarget.contains(relatedTarget)) {
              setIndexOpen(false);
            }
          }}
          onKeyDown={(e) => {
            if (e.key !== 'Escape' || !indexOpen) return;
            indexToggle.current?.focus();
            setIndexOpen(false);
          }}
        >
          <button
            ref={indexToggle}
            type="button"
            aria-expanded={indexOpen}
            aria-controls="room-index"
            onClick={() => setIndexOpen(!indexOpen)}
            className="thumb min-h-8 cursor-pointer border-2 border-line px-1.5 py-0.5 font-bold hover:bg-highlight hover:text-ink sm:pointer-fine:min-h-0 sm:px-2.5"
          >
            {ui.index}
          </button>
          {indexOpen && <IndexList />}
        </div>
        <button
          type="button"
          onClick={toggleTheme}
          className="thumb min-h-8 cursor-pointer border-2 border-line px-1.5 py-0.5 font-bold hover:bg-highlight hover:text-ink sm:pointer-fine:min-h-0 sm:px-2.5"
        >
          {theme === 'punk' ? ui.toZine : ui.toPunk}
        </button>
        <button
          type="button"
          onClick={() => setTerminalOpen(true)}
          className="thumb min-h-8 cursor-pointer border-2 border-line bg-highlight px-1.5 py-0.5 font-bold text-ink hover:bg-accent hover:text-paper sm:pointer-fine:min-h-0 sm:px-2.5"
        >
          {ui.openTerminal}
        </button>
      </div>
    </header>
  );
}
