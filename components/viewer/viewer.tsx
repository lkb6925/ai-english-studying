'use client';

import { useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { MeaningPopup } from '@/components/viewer/meaning-popup';
import { WordToken } from '@/components/viewer/word-token';

export function Viewer() {
  const [rawText, setRawText] = useState('');
  const [isReadingMode, setIsReadingMode] = useState(false);
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const segments = useMemo(() => rawText.split(/(\s+)/), [rawText]);

  const handleRead = () => {
    const hasText = rawText.trim().length > 0;

    if (!hasText) {
      setError('Please paste English text before pressing Read.');
      return;
    }

    setError(null);
    setSelectedWord(null);
    setIsReadingMode(true);
  };

  const resetToEdit = () => {
    setIsReadingMode(false);
    setSelectedWord(null);
  };

  return (
    <section className="rounded-xl border border-border bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="text-xl font-semibold">Text Viewer</h2>
        {isReadingMode && (
          <Button onClick={resetToEdit} variant="outline" type="button">
            Edit Text
          </Button>
        )}
      </div>

      {!isReadingMode ? (
        <>
          <Textarea
            onChange={(event) => setRawText(event.target.value)}
            placeholder="Paste English text here..."
            value={rawText}
          />
          {error ? <p className="mt-2 text-sm text-red-600">{error}</p> : null}
          <div className="mt-4 flex justify-end">
            <Button onClick={handleRead} type="button">
              Read
            </Button>
          </div>
        </>
      ) : (
        <>
          <div className="min-h-[220px] rounded-lg border border-input bg-slate-50 p-4 text-base leading-8">
            {segments.map((segment, index) => {
              if (/^\s+$/.test(segment)) {
                return <span key={`space-${index}`}>{segment}</span>;
              }

              return (
                <WordToken
                  isSelected={segment === selectedWord}
                  key={`token-${index}`}
                  onClick={setSelectedWord}
                  token={segment}
                />
              );
            })}
          </div>

          {selectedWord ? <MeaningPopup selectedWord={selectedWord} /> : null}
        </>
      )}
    </section>
  );
}
