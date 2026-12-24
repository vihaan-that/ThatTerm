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
    <header className="pointer-events-none fixed inset-x-0 top-0 z-10 flex flex-wrap items-center justify-between gap-2 p-2 text-sm *:pointer-events-auto sm:px-4">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setView('cover');
            window.scrollTo(0, 0);
          }}
          className="chip font-display text-base uppercase"
        >
          {cover.name.split(' ')[0]}
        </button>
        <p className="border-3 border-line bg-ink px-2 py-1 font-bold text-paper">
          {ui.found} {found} / {counted.length}
        </p>
      </div>

      <div className="flex gap-2">
        <div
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
            className="chip"
          >
            {ui.index}
          </button>
          {indexOpen && <IndexList />}
        </div>
        <button type="button" onClick={toggleTheme} className="chip">
          {theme === 'punk' ? ui.toZine : ui.toPunk}
        </button>
        <button
          type="button"
          onClick={() => setTerminalOpen(true)}
          className="chip"
        >
          {ui.openTerminal}
        </button>
      </div>
    </header>
  );
}
