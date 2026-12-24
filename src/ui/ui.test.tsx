import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import Page from '../../app/page';
import { issue } from '../../content/issue';
import { counted, useIssueStore } from '../state/issueStore';

vi.mock('../three/StageCanvas', () => ({
  default: () => <canvas data-testid="stage" />,
}));

const state = () => useIssueStore.getState();
const $ = <T extends Element = HTMLElement>(selector: string) =>
  document.querySelector<T>(selector);
const button = (label: string, within: ParentNode = document) =>
  [...within.querySelectorAll('button')].find((b) =>
    b.textContent!.includes(label),
  )!;
const click = (el: Element) => act(async () => (el as HTMLElement).click());
const press = (key: string, target: EventTarget = document.body) =>
  act(async () => {
    target.dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
    );
  });

let root: Root;

/** A desktop with WebGL2, or a device that gets the print edition. */
async function visit(edition: '3d' | 'print') {
  vi.stubGlobal('matchMedia', () => ({ matches: false }));
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
    (edition === '3d' ? { getExtension: () => null } : null) as never,
  );
  root = createRoot(document.body.appendChild(document.createElement('div')));
  await act(async () => root.render(<Page />));
}

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  useIssueStore.setState(useIssueStore.getInitialState(), true);
  // jsdom has no modal dialogs. Focus and Esc are the browser's job.
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
  Element.prototype.scrollIntoView = () => {};
  window.scrollTo = () => {};
});
afterEach(async () => {
  await act(async () => root.unmount());
  document.body.replaceChildren();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it('opens the issue from the button, from Enter, and not from Enter on a link', async () => {
  await visit('3d');
  expect($('h1')!.textContent).toContain('Vihaan Thatiparthi');
  await press('Enter', $(`a[href="${issue.cover.barcode.href}"]`)!);
  expect(state().view).toBe('cover');
  await press('Enter');
  expect(state().view).toBe('stage');

  await click(button('Vihaan'));
  expect(state().view).toBe('cover');
  await click(button(issue.cover.open));
  expect(state().view).toBe('stage');
  expect($('h1')!.textContent).toBe('Vihaan Thatiparthi');
});

it('lists 13 objects in the index, and hovers what has focus', async () => {
  await visit('3d');
  const toggle = button(issue.ui.index);
  expect(toggle.getAttribute('aria-expanded')).toBe('false');
  await click(toggle);
  expect(toggle.getAttribute('aria-expanded')).toBe('true');

  const items = $('#room-index')!.querySelectorAll('button');
  expect(items).toHaveLength(13);
  await act(async () => items[1].focus());
  expect(state().hoveredId).toBe('playthat');
  await press('Escape', items[1]);
  expect($('#room-index')).toBeNull();
  expect(document.activeElement).toBe(toggle);
  expect(state().hoveredId).toBeNull();
});

it('puts the theme on <html>', async () => {
  await visit('3d');
  await click(button(issue.ui.toZine));
  expect(document.documentElement.dataset.theme).toBe('zine');
  await click(button(issue.ui.toPunk));
  expect(document.documentElement.dataset.theme).toBe('punk');
});

it('slams the panel in, counts it, moves on and closes from outside', async () => {
  await visit('3d');
  await click(button(issue.ui.index));
  await click(button('Guitar and bansuri', $('#room-index')!));

  const { title, balloons, stat, action, art } = counted[1];
  const dialog = $('[role="dialog"][aria-modal="true"]')!;
  for (const words of [title, ...balloons, stat]) {
    expect(dialog.textContent).toContain(words);
  }
  expect(dialog.querySelector('a')!.href).toBe(action!.href);
  expect(dialog.querySelector('img')!.getAttribute('src')).toBe(
    `/assets/${art!.src}`,
  );
  expect(document.body.textContent).toContain('found 1 / 13');

  await click(button(issue.ui.next, dialog));
  expect(state().selectedId).toBe(counted[2].id);
  await click($('[role="dialog"] h2')!);
  expect(state().selectedId).toBe(counted[2].id);
  await click($('[role="dialog"]')!);
  expect(state().selectedId).toBeNull();
  expect($('[role="dialog"]')).toBeNull();
});

it('closes when the browser closes the dialog, as Esc does', async () => {
  await visit('3d');
  await act(async () => state().select('mind'));
  const dialog = $<HTMLDialogElement>('[role="dialog"]')!;
  await act(async () => {
    dialog.close();
    dialog.dispatchEvent(new Event('close'));
  });
  expect(state().selectedId).toBeNull();
});

it('keeps the secret until all 13 are found', async () => {
  await visit('3d');
  for (const { id } of counted.slice(1)) await act(async () => state().select(id));
  expect(document.body.textContent).not.toContain(issue.secret.title);
  await act(async () => state().select(counted[0].id));
  expect(document.body.textContent).toContain(issue.secret.title);
});

it('prints all 13 objects and the credits, with no canvas', async () => {
  await visit('print');
  expect($('canvas')).toBeNull();
  const cards = document.querySelectorAll('#objects li button');
  expect(cards).toHaveLength(13);
  expect(document.body.textContent).toContain(
    'Spider-Punk art © Marvel, a tribute',
  );
  await click(cards[8]);
  expect($('[role="dialog"]')!.textContent).toContain(counted[8].title);
});

it('toggles the terminal with ~ or `, but not while typing', async () => {
  await visit('3d');
  await press('`');
  const input = $<HTMLInputElement>('[role="dialog"] input')!;
  await press('~', input);
  expect(state().terminalOpen).toBe(true);
  await press('~');
  expect(state().terminalOpen).toBe(false);
});

it('runs a command, walks the history and completes with Tab', async () => {
  await visit('3d');
  await click(button(issue.ui.openTerminal));
  const input = $<HTMLInputElement>('[role="dialog"] input')!;
  const type = (value: string) =>
    act(async () => {
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        'value',
      )!.set!.call(input, value);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
  const log = () => $('[role="log"]')!;

  await type('echo https://x.test/a <i>');
  await act(async () => input.form!.requestSubmit());
  expect(log().textContent).toContain('https://x.test/a <i>');
  expect(log().querySelector<HTMLAnchorElement>('a')!.href).toBe('https://x.test/a');
  expect(input.value).toBe('');

  await press('ArrowUp', input);
  expect(input.value).toBe('echo https://x.test/a <i>');
  await press('ArrowDown', input);
  expect(input.value).toBe('');

  await type('cle');
  await press('Tab', input);
  expect(input.value).toBe('clear');
  await act(async () => input.form!.requestSubmit());
  expect(log().textContent).toBe('');
});

it('shows one dialog at a time when the laptop opens the terminal', async () => {
  await visit('3d');
  // What a click on the 3D laptop does.
  await act(async () => {
    state().select('laptop');
    state().setTerminalOpen(true);
  });
  expect(document.querySelectorAll('[role="dialog"]')).toHaveLength(1);
  await click(button(issue.ui.close));
  expect($('[role="dialog"]')).toBeNull();
  expect(state().selectedId).toBeNull();
});
