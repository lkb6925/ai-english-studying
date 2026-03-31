'use client';

import { useMemo, useState } from 'react';

import { MeaningPopup } from '@/components/meaning-popup';
import { Button } from '@/components/ui/button';
import { WordToken } from '@/components/word-token';
import { useWordbookStore } from '@/lib/store/use-wordbook-store';
import { normalizeLemma, tokenizeWithSentence } from '@/lib/text';
import type { LookupResult, RankColor } from '@/lib/types/domain';

type PopupState = {
  word: string;
  x: number;
  y: number;
  meanings: string[];
  loading: boolean;
  error: string | null;
} | null;

function buildLookupCacheKey(lemma: string, sentence: string): string {
  return `lookup:${lemma}:${sentence}`;
}

export function Viewer() {
  const [rawText, setRawText] = useState('');
  const [isReaderMode, setIsReaderMode] = useState(false);
  const [popup, setPopup] = useState<PopupState>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const tokenRanks = useWordbookStore((state) => state.tokenRanks);
  const setTokenRank = useWordbookStore((state) => state.setTokenRank);

  const tokens = useMemo(() => tokenizeWithSentence(rawText), [rawText]);

  const handleRead = () => {
    if (!rawText.trim()) return;
    setIsReaderMode(true);
    setPopup(null);
  };

  const handleWordClick = async (word: string, sentence: string, rect: DOMRect) => {
    const lemma = normalizeLemma(word);
    if (!lemma) return;

    setPopup({
      word,
      x: rect.left,
      y: rect.bottom + 8,
      meanings: [],
      loading: true,
      error: null,
    });

    const key = buildLookupCacheKey(lemma, sentence);
    const cached = typeof window !== 'undefined' ? localStorage.getItem(key) : null;

    if (cached) {
      const parsed = JSON.parse(cached) as LookupResult;
      setPopup((previous) =>
        previous
          ? {
              ...previous,
              meanings: parsed.contextual_meanings,
              loading: false,
            }
          : previous,
      );
    } else {
      try {
        const response = await fetch('/api/lookup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ word: lemma, sentence }),
        });

        if (!response.ok) {
          throw new Error('AI lookup failed');
        }

        const data = (await response.json()) as LookupResult;
        localStorage.setItem(key, JSON.stringify(data));

        setPopup((previous) =>
          previous
            ? {
                ...previous,
                meanings: data.contextual_meanings,
                loading: false,
              }
            : previous,
        );
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error';
        setPopup((previous) =>
          previous
            ? {
                ...previous,
                loading: false,
                error: message,
              }
            : previous,
        );
      }
    }

    try {
      const response = await fetch('/api/word-click', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lemma, surface: word }),
      });

      if (response.ok) {
        const payload = (await response.json()) as { rank_color: RankColor; click_count: number };
        setTokenRank(lemma, payload.rank_color);
        setStatusMessage(`'${lemma}' saved • ${payload.click_count} clicks • ${payload.rank_color}`);
      } else {
        setStatusMessage('로그인하면 단어 랭크가 저장됩니다.');
      }
    } catch {
      setStatusMessage('DB 저장에 실패했습니다. Supabase 설정을 확인하세요.');
    }
  };

  return (
    <section className="mx-auto w-full max-w-4xl rounded-2xl border border-border bg-white p-6 shadow-sm">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Text Viewer</h1>
          <p className="text-sm text-muted-foreground">
            Paste English text, click any token, and get contextual meaning + rank updates.
          </p>
        </div>
        {isReaderMode ? (
          <Button
            variant="outline"
            onClick={() => {
              setIsReaderMode(false);
              setPopup(null);
            }}
          >
            Edit Text
          </Button>
        ) : null}
      </div>

      {!isReaderMode ? (
        <div className="space-y-4">
          <textarea
            className="h-56 w-full rounded-xl border border-border p-4 text-sm outline-none transition focus:ring-2 focus:ring-primary"
            value={rawText}
            onChange={(event) => setRawText(event.target.value)}
            placeholder="Paste your English text here..."
          />
          <Button onClick={handleRead}>Read</Button>
        </div>
      ) : (
        <article className="relative rounded-xl bg-slate-50 p-6 leading-8 text-slate-800">
          {tokens.map((token, index) => {
            if (token.isWhitespace) {
              return <span key={`space-${index}`}>{token.token}</span>;
            }

            const lemma = normalizeLemma(token.token);
            return (
              <WordToken
                key={`${token.token}-${index}`}
                token={token.token}
                rankColor={tokenRanks[lemma]}
                onClick={(word, rect) => handleWordClick(word, token.sentence, rect)}
              />
            );
          })}
        </article>
      )}

      {statusMessage ? <p className="mt-4 text-sm text-muted-foreground">{statusMessage}</p> : null}

      {popup ? (
        <MeaningPopup
          word={popup.word}
          x={popup.x}
          y={popup.y}
          meanings={popup.meanings}
          loading={popup.loading}
          error={popup.error}
          onClose={() => setPopup(null)}
        />
      ) : null}
    </section>
  );
}
