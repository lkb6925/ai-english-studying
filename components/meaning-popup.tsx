'use client';

type MeaningPopupProps = {
  word: string;
  x: number;
  y: number;
  meanings: string[];
  loading: boolean;
  error: string | null;
  onClose: () => void;
};

export function MeaningPopup({
  word,
  x,
  y,
  meanings,
  loading,
  error,
  onClose,
}: MeaningPopupProps) {
  return (
    <div
      className="fixed z-20 w-80 max-w-[calc(100vw-1rem)] rounded-xl border border-border bg-white p-4 shadow-lg"
      style={{ left: Math.max(8, x), top: y }}
    >
      <div className="mb-2 flex items-center justify-between gap-4">
        <p className="font-semibold text-slate-900">{word}</p>
        <button
          type="button"
          onClick={onClose}
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          닫기
        </button>
      </div>

      {loading ? <p className="text-sm text-muted-foreground">AI가 문맥 의미를 분석 중입니다...</p> : null}
      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      {!loading && !error ? (
        <ul className="space-y-1 text-sm text-slate-700">
          {meanings.length > 0 ? (
            meanings.map((meaning) => <li key={meaning}>• {meaning}</li>)
          ) : (
            <li>Meaning goes here.</li>
          )}
        </ul>
      ) : null}
    </div>
  );
}
