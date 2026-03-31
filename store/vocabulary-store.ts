import { create } from 'zustand';

import type { RankColor } from '@/lib/types';

type VocabularyState = {
  ranks: Record<string, RankColor>;
  setRank: (lemma: string, rank: RankColor) => void;
};

export const useVocabularyStore = create<VocabularyState>((set) => ({
  ranks: {},
  setRank: (lemma, rank) => {
    set((state) => ({
      ranks: {
        ...state.ranks,
        [lemma]: rank,
      },
    }));
  },
}));
