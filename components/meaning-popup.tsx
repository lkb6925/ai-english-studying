'use client';

import type { RankColor } from '@/lib/types';

type MeaningPopupProps = {
  word: string;
  x: number;
  y: number;
  onClose: () => void;
  isLoading: boolean;
  errorMessage: string | null;
  meanings: string[];
  lemma: string | null;
  clickCount: number | null;
  rankColor: RankColor | null;
};

export function MeaningPopup({
  word,
  x,
  y,
  onClose,
  isLoading,
  errorMessage,
  meanings,
  lemma,
  clickCount,
  rankColor,
}: MeaningPopupProps) {
  return (
    <div
      className="fixed z-20 w-80 max-w-[calc(100vw-1rem)] rounded-xl border border-border bg-white p-4 shadow-lg"
      style={{ left: x, top: y }}
    >
      <div className="mb-2 flex items-center justify-between">
        <div>
          <p className="font-semibold text-slate-900">{word}</p>
          {lemma ? <p className="text-xs text-slate-500">lemma: {lemma}</p> : null}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          닫기
        </button>
      </div>

      {clickCount !== null && rankColor ? (
        <p className="mb-2 text-xs text-slate-500">
          Click: {clickCount} · Rank: {rankColor.toUpperCase()}
        </p>
      ) : null}

      {isLoading ? <p className="text-sm text-slate-500">Loading AI meaning...</p> : null}
      {errorMessage ? <p className="text-sm text-red-500">{errorMessage}</p> : null}
      {!isLoading && !errorMessage && meanings.length > 0 ? (
        <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
          {meanings.map((meaning) => (
            <li key={meaning}>{meaning}</li>
          ))}
        </ul>
      ) : null}
      {!isLoading && !errorMessage && meanings.length === 0 ? (
        <p className="text-sm text-muted-foreground">No meanings found.</p>
      ) : null}
    </div>
  );
}
