import { beforeEach, expect, it } from 'vitest';
import { LANTERN_COLORS, useIssueStore } from './issueStore';

const state = () => useIssueStore.getState();
const saved = () => JSON.parse(localStorage.getItem('issue-1')!).state;

beforeEach(() => {
  useIssueStore.setState(useIssueStore.getInitialState(), true);
});

it('counts each object once and ignores easter eggs', () => {
  state().select('mind');
  state().select(null);
  state().select('mind');
  state().select('lantern');
  expect(state().selectedId).toBe('lantern');
  expect(state().foundIds).toEqual(['mind']);
});

it('saves only the theme and the found objects', () => {
  state().toggleTheme();
  state().select('eeg');
  state().setTerminalOpen(true);
  expect(saved()).toEqual({ theme: 'zine', foundIds: ['eeg'] });
});

it('restores saved progress and drops ids it does not know', async () => {
  localStorage.setItem(
    'issue-1',
    JSON.stringify({
      state: { theme: 'neon', foundIds: ['myth', 'myth', 'poster', 'gone', 7] },
      version: 0,
    }),
  );
  await useIssueStore.persist.rehydrate();
  expect(state().foundIds).toEqual(['myth']);
  expect(state().theme).toBe('punk');
});

it('cycles the lantern back to the first colour', () => {
  LANTERN_COLORS.forEach(() => state().cycleLantern());
  expect(state().lanternColorIdx).toBe(0);
});
