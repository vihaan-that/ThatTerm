import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { issue } from '../../../content/issue';
import { useIssueStore } from '../../state/issueStore';
import { commands, complete, run } from './commands';

const open = vi.fn();
const text = async (input: string) => (await run(input))!.text;

beforeEach(() => {
  useIssueStore.setState(useIssueStore.getInitialState(), true);
  open.mockClear();
  vi.stubGlobal('open', open);
});
afterEach(() => vi.unstubAllGlobals());

it('has every command from the spec and none of the removed ones', async () => {
  expect(Object.keys(commands).sort()).toEqual(
    [
      ...['about', 'archive', 'banner', 'bookshelf', 'cd', 'clear', 'date'],
      ...['echo', 'email', 'github', 'goto', 'help', 'interests', 'linkedin'],
      ...['ls', 'now', 'nvim', 'projects', 'readme', 'resume', 'sudo'],
      ...['sumfetch', 'theme', 'whoami'],
    ].sort(),
  );
  const help = await text('help');
  for (const name of Object.keys(commands)) expect(help).toContain(name);
});

it('credits Marvel in sumfetch and asks nobody for money', async () => {
  const { art, text } = (await run('sumfetch'))!;
  expect(art).toContain('Jack of All Trades');
  expect(text).toContain('Spider-Punk art © Marvel, a tribute');
  expect(text).toContain('Techno-bard of the inner worlds');
  expect(text).not.toMatch(/paypal|patreon|donate/i);
});

it('answers from the content file', async () => {
  expect(await text('about')).toContain(issue.bio);
  expect(await text('interests')).toContain('Phenomenology');
  expect(await text('now')).toContain(issue.now.reading);
  expect(await text('archive')).toContain('OpsManCTF (2024)');
  const projects = await text('projects');
  expect(projects).toContain(issue.projects[0].href);
  expect(projects).toContain(issue.ui.privateProject);
});

it('opens the real contact links', async () => {
  for (const name of ['email', 'github', 'linkedin', 'resume']) await run(name);
  expect(open.mock.calls.map(([href]) => href)).toEqual([
    'mailto:vihaanreddy7819@gmail.com',
    'https://github.com/vihaan-that',
    'https://www.linkedin.com/in/vihaan-thatiparthi-1394b6289',
    'https://github.com/vihaan-that/ThatTerm/blob/main/vihaanResume.pdf',
  ]);
});

it('echoes markup as plain text, and ignores case and stray spaces', async () => {
  expect(await text('  ECHO  <b>hi</b> there ')).toBe('<b>hi</b> there');
});

it('names an unknown command, including ones every object inherits', async () => {
  expect(await text('weather paris')).toContain('command not found: weather');
  expect(await text('constructor')).toContain('command not found');
});

it('says nothing for an empty line, and null for clear', async () => {
  expect(await text('')).toBe('');
  expect(await run('clear')).toBeNull();
});

it('goto closes the drawer and opens the object on the stage', async () => {
  useIssueStore.getState().setTerminalOpen(true);
  await run('goto mind');
  const { terminalOpen, selectedId, view } = useIssueStore.getState();
  expect([terminalOpen, selectedId, view]).toEqual([false, 'mind', 'stage']);
});

it('goto with a bad id lists the ids, minus the easter eggs', async () => {
  useIssueStore.getState().setTerminalOpen(true);
  const usage = await text('goto nowhere');
  expect(usage).toContain('playthat');
  expect(usage).not.toContain('lantern');
  expect(useIssueStore.getState().terminalOpen).toBe(true);
});

it('theme flips the theme', async () => {
  expect(await text('theme')).toBe(issue.ui.toZine);
  expect(useIssueStore.getState().theme).toBe('zine');
});

it('reads the bookshelf from GitHub, and links to it when that fails', async () => {
  const fetch = vi.fn().mockResolvedValue(new Response('- Dune'));
  vi.stubGlobal('fetch', fetch);
  expect(await text('bookshelf')).toBe('- Dune');
  // It gives up in the end, instead of hanging the prompt.
  expect(fetch.mock.calls[0][1].signal).toBeInstanceOf(AbortSignal);

  fetch.mockResolvedValue(new Response('nope', { status: 404 }));
  expect(await text('bookshelf')).toContain('ThatTerm/blob/main/bookshelf.md');
  fetch.mockRejectedValue(new TypeError('offline'));
  expect(await text('readme')).toContain('ThatTerm/blob/main/README.md');
});

it('completes a command only when one matches', () => {
  expect(complete('sum')).toBe('sumfetch');
  expect(complete('e')).toBeUndefined();
  expect(complete('')).toBeUndefined();
});
