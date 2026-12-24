import { useEffect, useRef } from 'react';
import { issue } from '../../content/issue';
import { counted, useIssueStore } from '../state/issueStore';

const { ui, cover } = issue;

function IndexList() {
  const foundIds = useIssueStore((s) => s.foundIds);
  const hoveredId = useIssueStore((s) => s.hoveredId);
  const hover = useIssueStore((s) => s.hover);
  const select = useIssueStore((s) => s.select);

  return (
    <nav
      id="room-index"
      aria-label={ui.index}
      // Hangs off the whole bar: on phones the bar wraps and its button is on the left.
      className="hard-shadow absolute top-full right-3 max-h-[70svh] w-72 overflow-y-auto border-4 border-line bg-surface text-on-surface"
    >
      <ul>
        {counted.map(({ id, name }) => (
          <li key={id}>
            <button
              type="button"
              onClick={() => {
                select(id);
                useIssueStore.getState().setIndexOpen(false);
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

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return (
    <header className="fixed inset-x-0 top-0 z-10 flex flex-wrap items-center justify-between gap-2 border-b-4 border-line bg-surface px-3 py-1.5 text-sm text-on-surface sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => {
            setView('cover');
            window.scrollTo(0, 0);
          }}
          className="cursor-pointer font-display text-base uppercase hover:text-accent"
        >
          {cover.name.split(' ')[0]}
        </button>
        <p className="border-2 border-line bg-ink px-2 py-0.5 text-xs font-bold text-paper">
          {ui.found} {found} / {counted.length}
        </p>
      </div>

      <div className="flex items-center gap-2">
        <div
          className="relative"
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
            className="cursor-pointer border-2 border-line px-2.5 py-0.5 font-bold hover:bg-highlight hover:text-ink"
          >
            {ui.index}
          </button>
          {indexOpen && <IndexList />}
        </div>
        <button
          type="button"
          onClick={toggleTheme}
          className="cursor-pointer border-2 border-line px-2.5 py-0.5 font-bold hover:bg-highlight hover:text-ink"
        >
          {theme === 'punk' ? ui.toZine : ui.toPunk}
        </button>
        <button
          type="button"
          onClick={() => setTerminalOpen(true)}
          className="cursor-pointer border-2 border-line bg-highlight px-2.5 py-0.5 font-bold text-ink hover:bg-accent hover:text-paper"
        >
          {ui.openTerminal}
        </button>
      </div>
    </header>
  );
}
