export type RankColor = 'red' | 'orange' | 'yellow' | 'green' | 'blue' | 'purple';

export type PlanTier = 'free' | 'premium';

export type LookupResponse = {
  lemma: string;
  contextual_meanings: string[];
};

export type RankRule = {
  id: number;
  rank_color: RankColor;
  min_click_count: number;
  max_click_count: number | null;
};

export type UserWord = {
  id: string;
  user_id: string;
  lemma: string;
  surface: string;
  click_count: number;
  rank_color: RankColor;
  updated_at: string;
};

export type WordClickResponse = {
  clickCount: number;
  rankColor: RankColor;
};

export type WordToken = {
  text: string;
  isWhitespace: boolean;
  normalized: string;
};
