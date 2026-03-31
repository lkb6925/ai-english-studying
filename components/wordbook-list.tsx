'use client';

import { Crown, Lock } from 'lucide-react';

import { rankClasses } from '@/lib/rank';
import type { WordRecord } from '@/lib/types/domain';

type WordbookListProps = {
  words: WordRecord[];
  planTier: 'free' | 'premium';
};

export function WordbookList({ words, planTier }: WordbookListProps) {
  const isLocked = planTier === 'free';

  return (
    <div className="relative rounded-xl border border-border bg-white p-4">
      {isLocked ? (
        <div className="absolute inset-0 z-10 flex items-center justify-center rounded-xl bg-white/70 backdrop-blur-sm">
          <div className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white">
            <Lock className="h-4 w-4" />
            Subscribe to Unlock
          </div>
        </div>
      ) : null}

      <ul className={isLocked ? 'pointer-events-none blur-sm' : ''}>
        {words.length > 0 ? (
          words.map((word) => (
            <li
              key={word.id}
              className="mb-2 flex items-center justify-between rounded-md border border-slate-200 px-3 py-2"
            >
              <div>
                <p className="font-semibold">{word.lemma}</p>
                <p className="text-xs text-slate-500">surface: {word.surface}</p>
              </div>
              <div className="flex items-center gap-2">
                {word.rank_color === 'purple' ? <Crown className="h-4 w-4 text-purple-600" /> : null}
                <span className={`rounded px-2 py-1 text-xs font-medium ${rankClasses[word.rank_color]}`}>
                  {word.rank_color}
                </span>
                <span className="text-sm text-slate-600">{word.click_count}</span>
              </div>
            </li>
          ))
        ) : (
          <li className="text-sm text-muted-foreground">아직 저장된 단어가 없습니다.</li>
        )}
      </ul>
    </div>
  );
}
