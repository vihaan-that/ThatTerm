import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { issue } from '../../../content/issue';
import { useIssueStore } from '../../state/issueStore';
import { Modal } from '../../ui/Modal';
import { banner, complete, exists, run, type Output } from './commands';

const { terminal, ui } = issue;

interface Entry {
  /** Missing on the greeting, which nobody typed. */
  input?: string;
  output: Output;
}

/** Leaving the terminal leaves the laptop too. */
function close() {
  const { selectedId, select, setTerminalOpen } = useIssueStore.getState();
  setTerminalOpen(false);
  if (selectedId === 'laptop') select(null);
}

const linkify = (text: string) =>
  // Splitting on a group keeps the matches, at the odd indexes.
  text.split(/((?:https?:\/\/|mailto:)[^\s)\]>]+)/).map((part, i) =>
    i % 2 ? (
      <a
        key={i}
        href={part}
        target="_blank"
        rel="noopener"
        className="break-all text-current"
      >
        {part}
      </a>
    ) : (
      part
    ),
  );

/** ThatTerm, dropped down from the top. Always mounted, so it remembers between visits. */
export function TerminalDrawer() {
  const open = useIssueStore((s) => s.terminalOpen);
  const [log, setLog] = useState<Entry[]>(() => [{ output: banner() }]);
  const [command, setCommand] = useState('');
  /** How many commands back the arrow keys have gone. */
  const [back, setBack] = useState(0);
  const [fetching, setFetching] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key !== '~' && e.key !== '`') || e.repeat) return;
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      const typing =
        e.target instanceof Element &&
        e.target.closest('input, textarea, select, [contenteditable]');
      if (typing) return;
      // Or the character lands in the prompt as it takes focus.
      e.preventDefault();
      const { terminalOpen, setTerminalOpen } = useIssueStore.getState();
      if (terminalOpen) close();
      else setTerminalOpen(true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);
  useEffect(() => {
    if (open) input.current?.scrollIntoView({ block: 'nearest' });
  }, [open, log, fetching]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setCommand('');
    setBack(0);
    // Only GitHub takes this long.
    const slow = setTimeout(() => setFetching(true), 150);
    const output = await run(command);
    clearTimeout(slow);
    setFetching(false);
    setLog((log) => (output ? [...log, { input: command, output }] : []));
  };

  const recall = (steps: number) => {
    const past = log.flatMap((entry) => entry.input || []);
    const to = Math.min(Math.max(back + steps, 0), past.length);
    setBack(to);
    setCommand(past[past.length - to] ?? '');
  };

  const onKeyDown = (e: ReactKeyboardEvent) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      recall(e.key === 'ArrowUp' ? 1 : -1);
    } else if (e.key === 'Tab' && !e.shiftKey) {
      // With nothing to complete, Tab still moves focus.
      const match = command && complete(command);
      if (!match || match === command) return;
      e.preventDefault();
      setCommand(match);
    } else if (e.ctrlKey && e.key === 'l') {
      e.preventDefault();
      setLog([]);
    } else if (e.ctrlKey && e.key === 'c' && !String(getSelection())) {
      e.preventDefault();
      setLog([...log, { input: command, output: { text: '' } }]);
      setCommand('');
      setBack(0);
    }
  };

  if (!open) return null;

  return (
    <Modal aria-label={terminal.title} onClose={close}>
      <div className="flex h-full w-full flex-col self-start border-b-4 border-line bg-surface font-terminal text-[0.8125rem] text-on-surface motion-safe:animate-drop sm:h-[60svh] sm:text-sm">
        <div className="flex items-center justify-between border-b-4 border-line bg-accent p-2 sm:px-6">
          <h2 className="bg-ink px-3 py-1 text-paper">{terminal.title}</h2>
          <button type="button" onClick={close} className="chip">
            {ui.close} <span aria-hidden>×</span>
          </button>
        </div>

        <div className="grow overflow-y-auto p-3 sm:px-6">
          <div role="log">
            {log.map(({ input, output: { art, text } }, i) => (
              <div key={i} className="mb-3">
                {input !== undefined && (
                  <p className="break-words">
                    <b>{terminal.prompt}</b> {input}
                  </p>
                )}
                <div className="flex flex-wrap gap-x-6 gap-y-3">
                  {art && (
                    <pre
                      aria-hidden
                      className="max-w-full overflow-x-auto font-terminal text-[min(1.1vw,11px)] leading-none"
                    >
                      {art}
                    </pre>
                  )}
                  <p className="min-w-0 break-words whitespace-pre-wrap">
                    {linkify(text)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <p role="status">{fetching && terminal.fetching}</p>

          <form onSubmit={submit} className="flex flex-wrap items-center gap-x-2">
            <label htmlFor="prompt" className="font-bold">
              {terminal.prompt}
            </label>
            <input
              ref={input}
              id="prompt"
              value={command}
              onChange={(e) => setCommand(e.target.value)}
              onKeyDown={onKeyDown}
              autoCapitalize="off"
              autoComplete="off"
              spellCheck={false}
              enterKeyHint="go"
              className={`min-h-11 min-w-40 grow px-1 text-base ${
                command && !exists(command)
                  ? 'underline decoration-accent decoration-wavy'
                  : ''
              }`}
            />
          </form>
        </div>
      </div>
    </Modal>
  );
}
