'use client';

import { cn } from '@/lib/utils';

type WordTokenProps = {
  token: string;
  rankClassName?: string;
  onClick: (token: string, rect: DOMRect) => void;
};

export function WordToken({ token, rankClassName, onClick }: WordTokenProps) {
  const baseClass = cn(
    'cursor-pointer rounded px-0.5 py-0.5 transition',
    'hover:bg-blue-100 hover:text-blue-900',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
    rankClassName,
  );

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
      className={baseClass}
    >
      {token}
    </span>
  );
}
