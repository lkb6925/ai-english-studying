import { cn } from '@/lib/utils';

type WordTokenProps = {
  token: string;
  isSelected: boolean;
  onClick: (token: string) => void;
};

export function WordToken({ token, isSelected, onClick }: WordTokenProps) {
  return (
    <span
      aria-pressed={isSelected}
      className={cn(
        'cursor-pointer rounded px-0.5 py-0.5 transition-colors',
        'hover:bg-muted',
        isSelected && 'bg-yellow-100 text-yellow-900',
      )}
      onClick={() => onClick(token)}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onClick(token);
        }
      }}
    >
      {token}
    </span>
  );
}
