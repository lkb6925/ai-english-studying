import { rankOrderValue } from '@/lib/rank';
import type { PlanTier, RankColor, UserWord } from '@/lib/types';

type GroupedWords = Record<RankColor, UserWord[]>;

type WordbookListProps = {
  words: UserWord[];
  planTier: PlanTier;
};

const rankLabels: Record<RankColor, string> = {
  purple: 'Purple',
  blue: 'Blue',
  green: 'Green',
  yellow: 'Yellow',
  orange: 'Orange',
  red: 'Red',
  master: 'Master',
};

function groupWords(words: UserWord[]): GroupedWords {
  const base: GroupedWords = {
    purple: [],
    blue: [],
    green: [],
    yellow: [],
    orange: [],
    red: [],
    master: [],
  };

  for (const word of words) {
    base[word.rank_color].push(word);
  }

  return base;
}

export function WordbookList({ words, planTier }: WordbookListProps) {
  const grouped = groupWords(words);
  const orderedRanks = (Object.keys(grouped) as RankColor[]).sort(
    (left, right) => rankOrderValue(left) - rankOrderValue(right),
  );

  return (
    <section className="relative rounded-xl border border-border bg-white p-6 shadow-sm">
      <h1 className="mb-4 text-xl font-semibold">Wordbook</h1>
      <div className={planTier === 'free' ? 'pointer-events-none blur-sm select-none' : ''}>
        <div className="space-y-6">
          {orderedRanks.map((rank) => {
            const items = grouped[rank];
            if (items.length === 0) {
              return null;
            }

            return (
              <article key={rank}>
                <h2 className="mb-2 text-lg font-medium">{rankLabels[rank]}</h2>
                <ul className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
                  {items.map((item) => (
                    <li key={item.id} className="rounded-md border border-border px-3 py-2 text-sm">
                      <p className="font-medium">{item.surface}</p>
                      <p className="text-muted-foreground">Clicks: {item.click_count}</p>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </div>
      {planTier === 'free' ? (
        <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-white/70 backdrop-blur-sm">
          <div className="rounded-lg border border-border bg-white px-4 py-3 text-center shadow">
            <p className="font-semibold">Subscribe to Unlock</p>
            <p className="text-sm text-muted-foreground">Premium users can access full rainbow wordbook.</p>
          </div>
        </div>
      ) : null}
    </section>
  );
}
