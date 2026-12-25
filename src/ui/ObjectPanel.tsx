import { useEffect, useRef } from 'react';
import { issue } from '../../content/issue';
import type { StageObject } from '../../content/schema';
import { asset } from '../lib/basePath';
import { counted, useIssueStore } from '../state/issueStore';
import { Modal } from './Modal';

const { ui, letters, secret, cover } = issue;

export function ObjectArt({ object }: { object: StageObject }) {
  // The laptop and the poster have no cutout of their own: 3D draws them another way.
  if (object.id === 'laptop') {
    return (
      <p className="m-auto w-fit border-4 border-line bg-ink px-4 py-8 font-terminal text-sm text-paper">
        {issue.terminal.prompt} <span className="motion-safe:animate-pulse">█</span>
      </p>
    );
  }
  const art = object.art ?? (object.id === 'poster' ? cover.art : undefined);
  return (
    art && (
      <img
        src={asset(art.src)}
        alt={art.alt}
        loading="lazy"
        className="photocopy max-h-full max-w-full object-contain"
      />
    )
  );
}

function Balloons({ lines }: { lines: string[] }) {
  return (
    <div className="mb-3 space-y-2">
      {lines.map((line, i) => (
        <p
          key={line}
          className={`balloon uppercase ${i === lines.length - 1 ? 'balloon-tail' : ''}`}
        >
          {line}
        </p>
      ))}
    </div>
  );
}

/** Every way to write in, what's next, and the credits. */
export function Letters({ skip }: { skip?: string }) {
  return (
    <div className="space-y-3">
      <ul className="flex flex-wrap gap-x-4 gap-y-1">
        {letters.links
          .filter(({ href }) => href !== skip)
          .map(({ label, href }) => (
            <li key={href}>
              <a href={href} className="inline-block py-2 text-current">
                {label}
              </a>
            </li>
          ))}
      </ul>
      <p>
        {ui.nextIssue} {letters.nextIssue}
      </p>
      <ul className="text-sm">
        {letters.colophon.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </div>
  );
}

/** What some objects hold besides the hook. */
function Contents({ object }: { object: StageObject }) {
  switch (object.id) {
    case 'origin':
      return (
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
          {issue.characterSheet.map(({ label, value }) => (
            <div key={label} className="contents">
              <dt className="font-bold">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      );
    case 'archive':
      return (
        <ul className="space-y-2">
          {issue.backIssues.map(({ title, year, oneLiner }) => (
            <li key={title}>
              <strong>{title}</strong> ({year}): {oneLiner}
            </li>
          ))}
        </ul>
      );
    case 'letters':
      return <Letters skip={object.action?.href} />;
    default:
      return (
        object.items && (
          <ul className="flex flex-wrap gap-2 text-sm">
            {object.items.map((item) => (
              <li key={item} className="border-2 border-line px-2 py-0.5">
                {item}
              </li>
            ))}
          </ul>
        )
      );
  }
}

function Panel({ object }: { object: StageObject }) {
  const { id, name, title, balloons, stat, action } = object;
  const allFound = useIssueStore((s) => s.foundIds.length === counted.length);
  const newlyFound = useIssueStore((s) => s.newlyFound);
  const found = useIssueStore((s) => s.foundIds.length);
  const { select, setTerminalOpen } = useIssueStore.getState();
  const heading = useRef<HTMLHeadingElement>(null);
  const isPrivate = issue.projects.some((p) => p.id === id && p.private);
  // An easter egg isn't in the list (-1), so it leads to either end of it.
  const index = counted.indexOf(object);
  const next = counted[(index + 1) % counted.length].id;
  const previous = counted.at(Math.max(index, 0) - 1)!.id;

  useEffect(() => heading.current?.focus(), []);

  useEffect(() => {
    // On the window: a click on plain text in a dialog leaves nothing in it focused.
    const onKey = (e: KeyboardEvent) => {
      // Alt or Cmd with an arrow is the browser's Back and Forward.
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.key === 'ArrowLeft') select(previous);
      if (e.key === 'ArrowRight') select(next);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [select, previous, next]);

  return (
    <Modal aria-labelledby="panel-title" onClose={() => select(null)}>
      <article className="hard-shadow w-full max-w-xl border-4 border-line bg-surface text-on-surface max-sm:mt-auto motion-safe:animate-slam sm:m-auto sm:-rotate-1">
        <div className="halftone flex h-40 items-center justify-center overflow-hidden border-b-4 border-line bg-field p-3 sm:h-64">
          <ObjectArt object={object} />
        </div>

        <div className="space-y-4 p-4 sm:p-6">
          <div>
            <h2
              id="panel-title"
              ref={heading}
              tabIndex={-1}
              className="misregistered font-display text-3xl leading-tight"
            >
              {title}
            </h2>
            <p>{name}</p>
            {newlyFound && (
              <p className="mt-2 w-fit -rotate-2 border-2 border-line bg-highlight px-2 text-sm font-bold text-ink motion-safe:animate-slam">
                {ui.newFind} {found} / {counted.length}
              </p>
            )}
          </div>
          <Balloons lines={balloons} />
          <p className="bg-ink px-3 py-1 font-bold text-paper">{stat}</p>
          <Contents object={object} />

          <div className="flex flex-wrap items-center gap-3">
            {action && (
              <a
                href={action.href}
                className="chip hard-shadow bg-highlight text-lg text-ink"
              >
                {action.label}
              </a>
            )}
            {id === 'laptop' && (
              <button
                type="button"
                onClick={() => setTerminalOpen(true)}
                className="chip hard-shadow bg-highlight text-lg text-ink"
              >
                {ui.openTerminal}
              </button>
            )}
            {isPrivate && <p>{ui.privateProject}</p>}
          </div>

          {allFound && (
            <section className="space-y-3 border-4 border-line bg-highlight p-4 text-ink">
              <h3 className="font-display text-xl">{secret.title}</h3>
              <Balloons lines={secret.balloons} />
            </section>
          )}

          <div className="flex justify-between gap-3">
            <button type="button" onClick={() => select(null)} className="chip">
              {ui.close} <span aria-hidden>×</span>
            </button>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => select(previous)}
                className="chip"
              >
                <span aria-hidden>←</span>
                <span className="sr-only">{ui.previous}</span>
              </button>
              <button
                type="button"
                onClick={() => select(next)}
                className="chip"
              >
                {ui.next} <span aria-hidden>→</span>
              </button>
            </div>
          </div>
        </div>
      </article>
    </Modal>
  );
}

/** The panel for whatever is selected. The terminal takes its place while open. */
export function ObjectPanel() {
  const selectedId = useIssueStore((s) => s.selectedId);
  const terminalOpen = useIssueStore((s) => s.terminalOpen);
  const object = issue.objects.find((o) => o.id === selectedId);

  // Keyed, so the next object slams in too and takes focus to its title.
  return object && !terminalOpen && <Panel key={object.id} object={object} />;
}
