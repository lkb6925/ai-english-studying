import { rankColorClassMap } from '@/lib/rank';
import type { PlanTier, RankColor, UserWord } from '@/lib/types';

type WordbookListProps = {
  words: UserWord[];
  planTier: PlanTier;
};

const rankSortOrder: RankColor[] = ['purple', 'blue', 'green', 'yellow', 'orange', 'red'];

export function WordbookList({ words, planTier }: WordbookListProps) {
  const grouped = rankSortOrder.map((rankColor) => ({
    rankColor,
    items: words.filter((word) => word.rank_color === rankColor),
  }));

  const isFree = planTier === 'free';

  return (
    <section className="relative mt-6 rounded-2xl border border-border bg-white p-6 shadow-sm">
      <div className={isFree ? 'pointer-events-none blur-sm select-none' : ''}>
        {grouped.map(({ rankColor, items }) => (
          <div key={rankColor} className="mb-6 last:mb-0">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
              {rankColor} ({items.length})
            </h2>
            {items.length === 0 ? (
              <p className="text-sm text-slate-400">No words yet.</p>
            ) : (
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {items.map((item) => (
                  <li
                    key={item.id}
                    className={`rounded-lg border border-slate-100 p-3 ${rankColorClassMap[item.rank_color]}`}
                  >
                    <p className="font-medium">{item.surface}</p>
                    <p className="text-xs text-slate-500">{item.lemma}</p>
                    <p className="text-xs text-slate-500">clicks: {item.click_count}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>

      {isFree ? (
        <div className="absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-white/20">
          <div className="rounded-xl border border-border bg-white/95 p-5 text-center shadow-lg">
            <p className="font-semibold text-slate-900">Subscribe to Unlock Wordbook</p>
            <p className="mt-1 text-sm text-slate-500">
              Free plan users can track words, but full list is premium.
            </p>
          </div>
        </div>
      ) : null}
    </section>
  );
}
