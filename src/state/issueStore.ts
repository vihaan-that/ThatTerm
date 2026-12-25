import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { issue } from '../../content/issue';
import type { ObjectId } from '../../content/schema';

export type View = 'cover' | 'stage';
export type Theme = 'punk' | 'zine';
export type QualityTier = 'high' | 'mid' | 'low' | 'print';

/** Amber, magenta, teal. */
export const LANTERN_COLORS = ['#FFB347', '#E0218A', '#2EC4B6'];

interface IssueState {
  view: View;
  theme: Theme;
  lanternColorIdx: number;
  selectedId: ObjectId | null;
  hoveredId: ObjectId | null;
  foundIds: ObjectId[];
  terminalOpen: boolean;
  indexOpen: boolean;
  qualityTier: QualityTier;
  /** What this device can do, whichever edition is on screen. Null until it is checked. */
  deviceTier: QualityTier | null;
  /** The stage has drawn its first frame. */
  stageReady: boolean;
  /** The selected object had not been found before. */
  newlyFound: boolean;
  setView: (view: View) => void;
  toggleTheme: () => void;
  cycleLantern: () => void;
  /** Selecting an object also opens the issue, and marks a counted one found. */
  select: (id: ObjectId | null) => void;
  hover: (id: ObjectId | null) => void;
  setTerminalOpen: (open: boolean) => void;
  setIndexOpen: (open: boolean) => void;
  setQualityTier: (tier: QualityTier) => void;
  /** Sets the device's tier, and starts in the edition it suits. */
  setDeviceTier: (tier: QualityTier) => void;
  setStageReady: (ready: boolean) => void;
}

/** The 13 objects in "found n / 13", without the easter eggs. */
export const counted = issue.objects.filter((o) => !o.hidden);
const countedIds = new Set<unknown>(counted.map((o) => o.id));
const isCounted = (id: unknown): id is ObjectId => countedIds.has(id);

export const useIssueStore = create<IssueState>()(
  persist(
    (set) => ({
      view: 'cover',
      theme: 'punk',
      lanternColorIdx: 0,
      selectedId: null,
      hoveredId: null,
      foundIds: [],
      terminalOpen: false,
      indexOpen: false,
      // Print until the device is checked, so the three.js chunk never loads by default.
      qualityTier: 'print',
      deviceTier: null,
      stageReady: false,
      newlyFound: false,
      setView: (view) => set({ view }),
      toggleTheme: () =>
        set((s) => ({ theme: s.theme === 'punk' ? 'zine' : 'punk' })),
      cycleLantern: () =>
        set((s) => ({
          lanternColorIdx: (s.lanternColorIdx + 1) % LANTERN_COLORS.length,
        })),
      select: (id) =>
        set((s) => {
          const newlyFound = isCounted(id) && !s.foundIds.includes(id);
          return {
            selectedId: id,
            view: id ? 'stage' : s.view,
            newlyFound,
            foundIds: newlyFound ? [...s.foundIds, id] : s.foundIds,
          };
        }),
      hover: (hoveredId) => set({ hoveredId }),
      setTerminalOpen: (terminalOpen) => set({ terminalOpen }),
      setIndexOpen: (indexOpen) => set({ indexOpen }),
      setQualityTier: (qualityTier) => set({ qualityTier }),
      setDeviceTier: (tier) => set({ deviceTier: tier, qualityTier: tier }),
      setStageReady: (stageReady) => set({ stageReady }),
    }),
    {
      name: 'issue-1',
      partialize: ({ theme, foundIds }) => ({ theme, foundIds }),
      // Saved data can be stale or hand-edited; unknown ids would break "found n / 13".
      merge: (saved, current) => {
        const { theme, foundIds } = (saved ?? {}) as Record<string, unknown>;
        return {
          ...current,
          theme: theme === 'zine' ? 'zine' : 'punk',
          foundIds: Array.isArray(foundIds)
            ? [...new Set(foundIds.filter(isCounted))]
            : [],
        };
      },
    },
  ),
);
