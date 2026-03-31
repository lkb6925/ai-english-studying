import type { RankColor, RankRule } from '@/lib/types';

export const rankColorStyles: Record<RankColor, string> = {
  red: 'text-red-700 bg-red-100',
  orange: 'text-orange-700 bg-orange-100',
  yellow: 'text-yellow-700 bg-yellow-100',
  green: 'text-green-700 bg-green-100',
  blue: 'text-blue-700 bg-blue-100',
  purple: 'text-purple-700 bg-purple-100',
  master: 'text-slate-700 bg-slate-200',
};

export function getRankColorFromRules(clickCount: number, rules: RankRule[]): RankColor {
  if (clickCount <= 0) {
    return 'red';
  }

  const matchedRule = rules.find((rule) => {
    const upperBound = rule.max_click_count ?? Number.POSITIVE_INFINITY;
    return clickCount >= rule.min_click_count && clickCount <= upperBound;
  });

  return matchedRule?.rank_color ?? 'red';
}

export function rankOrderValue(rankColor: RankColor): number {
  const order: Record<RankColor, number> = {
    purple: 0,
    blue: 1,
    green: 2,
    yellow: 3,
    orange: 4,
    red: 5,
    master: 6,
  };

  return order[rankColor];
}
