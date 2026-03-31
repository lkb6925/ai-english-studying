export const rankOrder = ['purple', 'blue', 'green', 'yellow', 'orange', 'red', 'master'] as const;

export type RankColor = (typeof rankOrder)[number];

export type RankRule = {
  id: string;
  rank_color: RankColor;
  min_click_count: number | null;
  max_click_count: number | null;
};

export type WordRecord = {
  id: string;
  user_id: string;
  lemma: string;
  surface: string;
  click_count: number;
  rank_color: RankColor;
  updated_at: string;
};

export type LookupResult = {
  lemma: string;
  contextual_meanings: string[];
};
