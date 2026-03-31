import type { RankColor, RankRule } from '@/lib/types';

export const rankColorClassMap: Record<RankColor, string> = {
  red: 'text-red-600 bg-red-50',
  orange: 'text-orange-600 bg-orange-50',
  yellow: 'text-yellow-700 bg-yellow-50',
  green: 'text-green-600 bg-green-50',
  blue: 'text-blue-600 bg-blue-50',
  purple: 'text-purple-600 bg-purple-50',
};

export function computeRankFromRules(clickCount: number, rules: RankRule[]): RankColor {
  const sortedRules = [...rules].sort((a, b) => a.min_click_count - b.min_click_count);
  const matched = sortedRules.find((rule) => {
    const max = rule.max_click_count ?? Number.POSITIVE_INFINITY;
    return clickCount >= rule.min_click_count && clickCount <= max;
  });

  return matched?.rank_color ?? 'red';
}
