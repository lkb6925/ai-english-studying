'use client';

type MeaningPopupProps = {
  word: string;
  x: number;
  y: number;
  meanings: string[];
  isLoading: boolean;
  error: string | null;
  onClose: () => void;
};

export function MeaningPopup({ word, x, y, meanings, isLoading, error, onClose }: MeaningPopupProps) {
  return (
    <div
      className="fixed z-20 w-80 max-w-[calc(100vw-1rem)] rounded-xl border border-border bg-white p-4 shadow-lg"
      style={{ left: x, top: y }}
    >
      <div className="mb-2 flex items-center justify-between gap-4">
        <p className="font-semibold text-slate-900">{word}</p>
        <button
          type="button"
          onClick={onClose}
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          Close
        </button>
      </div>
      {isLoading ? <p className="text-sm text-muted-foreground">Loading meaning...</p> : null}
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      {!isLoading && !error ? (
        <ul className="space-y-1 text-sm text-muted-foreground">
          {meanings.map((meaning) => (
            <li key={meaning}>• {meaning}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
