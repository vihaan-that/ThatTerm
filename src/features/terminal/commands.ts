import { issue } from '../../../content/issue';
import { counted, useIssueStore } from '../../state/issueStore';
import { BANNER, PORTRAIT } from './art';

const { terminal, ui, cover, letters } = issue;

/** Plain text, so nothing echoed or fetched can inject markup. URLs become links on screen. */
export interface Output {
  /** Drawn above or beside the text, and hidden from screen readers. */
  art?: string;
  text: string;
}
/** null clears the screen. */
type Result = string | Output | null;
type Command = (args: string[]) => Result | Promise<Result>;

const github = cover.barcode.href;
const email = letters.links.find((l) => l.href.startsWith('mailto:'))!.href;
const linkedin = letters.links.find((l) => l.href.includes('linkedin.com'))!.href;
const resume = letters.links.find((l) => l.href.endsWith('.pdf'))!.href;

const visit = (href: string) => {
  window.open(href, '_blank', 'noopener');
  // Printed too, in case the browser blocks the tab.
  return `${terminal.opening} ${href}`;
};

const readFromGitHub = async (file: string) => {
  try {
    const res = await fetch(
      `https://raw.githubusercontent.com/vihaan-that/ThatTerm/main/${file}`,
      { signal: AbortSignal.timeout(8000) },
    );
    if (res.ok) return await res.text();
  } catch {
    // Offline, blocked or too slow: same answer as a bad status.
  }
  return `${terminal.fetchFailed} ${github}/ThatTerm/blob/main/${file}`;
};

export const banner = (): Output => ({ art: BANNER, text: terminal.welcome });

const replies = Object.fromEntries(
  Object.entries(terminal.replies).map(([name, { text, href }]) => [
    name,
    () => {
      if (href) visit(href);
      return text;
    },
  ]),
);

export const commands: Record<string, Command> = {
  ...replies,
  banner,
  clear: () => null,
  date: () => new Date().toString(),
  echo: (args) => args.join(' '),

  help: () => {
    const names = Object.keys(commands).sort();
    const width = Math.max(...names.map((n) => n.length)) + 2;
    const list = names
      .map((n, i) => (i % 4 === 3 ? `${n}\n` : n.padEnd(width)))
      .join('');
    return `${terminal.helpIntro}\n\n${list}\n\n${terminal.helpKeys}`;
  },
  about: () => `${cover.name}\n\n${issue.bio}\n\n${terminal.aboutMore}`,
  sumfetch: () => ({
    art: PORTRAIT,
    text: [
      cover.name,
      '-----------',
      ...issue.characterSheet.map((row) => `►${row.label}: ${row.value}`),
      '-----------',
      email,
      github,
      linkedin,
      '-----------',
      letters.colophon[0],
    ].join('\n'),
  }),
  interests: () =>
    issue.objects
      .filter((o) => o.items)
      .map((o) => `${o.title}: ${o.items!.join(', ')}`)
      .join('\n'),
  now: () =>
    Object.entries(issue.now)
      .map(([doing, what]) => `${doing}: ${what}`)
      .join('\n'),
  projects: () =>
    issue.projects
      .map((p) => `${p.title}\n${p.oneLiner}\n${p.href ?? ui.privateProject}`)
      .join('\n\n'),
  archive: () =>
    issue.backIssues
      .map((b) => `${b.title} (${b.year}): ${b.oneLiner}`)
      .join('\n'),

  email: () => visit(email),
  github: () => visit(github),
  linkedin: () => visit(linkedin),
  resume: () => visit(resume),
  readme: () => readFromGitHub('README.md'),
  bookshelf: () => readFromGitHub('bookshelf.md'),

  goto: ([id]) => {
    const object = issue.objects.find((o) => o.id === id?.toLowerCase());
    if (!object) {
      return `${terminal.gotoUsage} ${counted.map((o) => o.id).join(', ')}`;
    }
    const { setTerminalOpen, select } = useIssueStore.getState();
    setTerminalOpen(false);
    select(object.id);
    return object.title;
  },
  theme: () => {
    useIssueStore.getState().toggleTheme();
    return useIssueStore.getState().theme === 'zine' ? ui.toZine : ui.toPunk;
  },
};

const parse = (input: string) => {
  const [name, ...args] = input.trim().split(/\s+/);
  return { name: name.toLowerCase(), args };
};

/** hasOwn, or `constructor` and friends would count as commands. */
export const exists = (input: string) =>
  Object.hasOwn(commands, parse(input).name);

export async function run(input: string): Promise<Output | null> {
  const { name, args } = parse(input);
  if (!name) return { text: '' };
  if (!exists(name)) {
    return { text: `shell: command not found: ${name}. ${terminal.notFound}` };
  }
  const result = await commands[name](args);
  return typeof result === 'string' ? { text: result } : result;
}

/** The one command that starts with `input`, if there is exactly one. */
export function complete(input: string) {
  const matches = Object.keys(commands).filter((n) => n.startsWith(input));
  return matches.length === 1 ? matches[0] : undefined;
}
