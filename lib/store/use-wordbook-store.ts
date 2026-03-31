'use client';

import { create } from 'zustand';

import type { RankColor } from '@/lib/types/domain';

type WordbookState = {
  tokenRanks: Record<string, RankColor>;
  setTokenRank: (lemma: string, rank: RankColor) => void;
};

export const useWordbookStore = create<WordbookState>((set) => ({
  tokenRanks: {},
  setTokenRank: (lemma, rank) =>
    set((state) => ({
      tokenRanks: {
        ...state.tokenRanks,
        [lemma]: rank,
      },
    })),
}));
