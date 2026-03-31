'use client';

import { cn } from '@/lib/utils';
import { rankColorStyles } from '@/lib/rank';
import type { RankColor } from '@/lib/types';

type WordTokenProps = {
  token: string;
  rankColor?: RankColor;
  isLoading?: boolean;
  onClick: (token: string, rect: DOMRect) => void;
};

export function WordToken({ token, rankColor, isLoading = false, onClick }: WordTokenProps) {
  return (
    <span
      role="button"
      tabIndex={0}
      aria-busy={isLoading}
      onClick={(event) => onClick(token, event.currentTarget.getBoundingClientRect())}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onClick(token, event.currentTarget.getBoundingClientRect());
        }
      }}
      className={cn(
        'cursor-pointer rounded px-0.5 py-0.5 transition',
        'hover:bg-blue-100 hover:text-blue-900',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
        rankColor ? rankColorStyles[rankColor] : undefined,
        isLoading ? 'animate-pulse opacity-80' : undefined,
      )}
    >
      {token}
    </span>
  );
}
