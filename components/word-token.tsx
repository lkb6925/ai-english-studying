'use client';

import { rankClasses } from '@/lib/rank';
import type { RankColor } from '@/lib/types/domain';
import { cn } from '@/lib/utils';

type WordTokenProps = {
  token: string;
  rankColor?: RankColor;
  onClick: (token: string, rect: DOMRect) => void;
};

export function WordToken({ token, rankColor, onClick }: WordTokenProps) {
  const colorClass = rankColor ? rankClasses[rankColor] : 'hover:bg-blue-100 hover:text-blue-900';

  return (
    <span
      role="button"
      tabIndex={0}
      onClick={(event) => onClick(token, event.currentTarget.getBoundingClientRect())}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onClick(token, event.currentTarget.getBoundingClientRect());
        }
      }}
      className={cn(
        'cursor-pointer rounded px-0.5 py-0.5 transition',
        colorClass,
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
      )}
    >
      {token}
    </span>
  );
}
