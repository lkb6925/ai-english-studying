import type { RankColor, RankRule } from '@/lib/types/domain';

export const rankClasses: Record<RankColor, string> = {
  red: 'text-red-600 bg-red-50 hover:bg-red-100',
  orange: 'text-orange-600 bg-orange-50 hover:bg-orange-100',
  yellow: 'text-yellow-700 bg-yellow-50 hover:bg-yellow-100',
  green: 'text-green-600 bg-green-50 hover:bg-green-100',
  blue: 'text-blue-600 bg-blue-50 hover:bg-blue-100',
  purple: 'text-purple-600 bg-purple-50 hover:bg-purple-100',
  master: 'text-slate-700 bg-slate-100 hover:bg-slate-200',
};

export function resolveRank(clickCount: number, rules: RankRule[]): RankColor {
  const sorted = [...rules].sort((a, b) => (a.min_click_count ?? 0) - (b.min_click_count ?? 0));
  const matched = sorted.find((rule) => {
    const minOkay = rule.min_click_count === null || clickCount >= rule.min_click_count;
    const maxOkay = rule.max_click_count === null || clickCount <= rule.max_click_count;
    return minOkay && maxOkay;
  });

  return matched?.rank_color ?? 'red';
}
