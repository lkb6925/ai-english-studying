'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

import { getRankColorFromRules } from '@/lib/rank';
import { normalizeLemma } from '@/lib/text';
import type { RankColor, RankRule } from '@/lib/types';

type WordStat = {
  lemma: string;
  surface: string;
  clickCount: number;
  rankColor: RankColor;
};

type WordbookState = {
  wordStats: Record<string, WordStat>;
  rankRules: RankRule[];
  setRankRules: (rules: RankRule[]) => void;
  incrementWordOptimistic: (surface: string) => WordStat;
  reconcileWord: (surface: string, clickCount: number, rankColor: RankColor) => void;
};

const defaultRules: RankRule[] = [
  { id: 1, rank_color: 'red', min_click_count: 1, max_click_count: 2 },
  { id: 2, rank_color: 'orange', min_click_count: 3, max_click_count: 3 },
  { id: 3, rank_color: 'yellow', min_click_count: 4, max_click_count: 5 },
  { id: 4, rank_color: 'green', min_click_count: 6, max_click_count: 7 },
  { id: 5, rank_color: 'blue', min_click_count: 8, max_click_count: 9 },
  { id: 6, rank_color: 'purple', min_click_count: 10, max_click_count: null },
];

export const useWordbookStore = create<WordbookState>()(
  persist(
    (set, get) => ({
      wordStats: {},
      rankRules: defaultRules,
      setRankRules: (rules) => {
        if (rules.length === 0) return;
        set({ rankRules: rules });
      },
      incrementWordOptimistic: (surface) => {
        const lemma = normalizeLemma(surface);
        const current = get().wordStats[lemma];
        const nextCount = (current?.clickCount ?? 0) + 1;
        const rankColor = getRankColorFromRules(nextCount, get().rankRules);
        const nextWord: WordStat = {
          lemma,
          surface,
          clickCount: nextCount,
          rankColor,
        };

        set((state) => ({
          wordStats: {
            ...state.wordStats,
            [lemma]: nextWord,
          },
        }));

        return nextWord;
      },
      reconcileWord: (surface, clickCount, rankColor) => {
        const lemma = normalizeLemma(surface);
        const existing = get().wordStats[lemma];
        set((state) => ({
          wordStats: {
            ...state.wordStats,
            [lemma]: {
              lemma,
              surface: existing?.surface ?? surface,
              clickCount,
              rankColor,
            },
          },
        }));
      },
    }),
    {
      name: 'tap-know-wordbook-store',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        wordStats: state.wordStats,
        rankRules: state.rankRules,
      }),
    },
  ),
);

export type { WordStat };
