'use client';

import { useEffect, useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { MeaningPopup } from '@/components/meaning-popup';
import { WordToken } from '@/components/word-token';
import { useWordbookStore } from '@/lib/stores/wordbook-store';
import { findSentenceByWord, normalizeLemma, tokenizeWithWhitespace } from '@/lib/text';
import type { LookupResponse, RankColor, RankRule } from '@/lib/types';

type PopupState = {
  word: string;
  x: number;
  y: number;
  meanings: string[];
  isLoading: boolean;
  error: string | null;
} | null;

type WordClickResponse = {
  click_count: number;
  rank_color: RankColor;
};

type RankRulesResponse = {
  rules: RankRule[];
};

const localLookupCacheKeyPrefix = 'tap-know:lookup:';

export function Viewer() {
  const [rawText, setRawText] = useState('');
  const [isReaderMode, setIsReaderMode] = useState(false);
  const [popup, setPopup] = useState<PopupState>(null);
  const [loadingWord, setLoadingWord] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const tokens = useMemo(() => tokenizeWithWhitespace(rawText), [rawText]);
  const wordStats = useWordbookStore((state) => state.wordStats);
  const incrementWordOptimistic = useWordbookStore((state) => state.incrementWordOptimistic);
  const reconcileWord = useWordbookStore((state) => state.reconcileWord);
  const setRankRules = useWordbookStore((state) => state.setRankRules);

  useEffect(() => {
    const loadRules = async () => {
      try {
        const response = await fetch('/api/rank-rules');
        if (!response.ok) return;
        const payload = (await response.json()) as RankRulesResponse;
        setRankRules(payload.rules);
      } catch {
        // Ignore and keep default rules in store.
      }
    };

    void loadRules();
  }, [setRankRules]);

  const handleRead = () => {
    if (!rawText.trim()) return;
    setIsReaderMode(true);
    setPopup(null);
    setStatusMessage(null);
  };

  const handleEditAgain = () => {
    setIsReaderMode(false);
    setPopup(null);
    setStatusMessage(null);
  };

  const handleWordClick = async (surface: string, rect: DOMRect) => {
    const lemma = normalizeLemma(surface);
    const sentence = findSentenceByWord(rawText, surface);
    const cacheKey = `${localLookupCacheKeyPrefix}${lemma}:${sentence}`;

    incrementWordOptimistic(surface);
    setLoadingWord(surface);
    setPopup({
      word: surface,
      x: rect.left,
      y: rect.bottom + 8,
      meanings: [],
      isLoading: true,
      error: null,
    });

    const persistClickPromise = (async () => {
      try {
        const wordClickResponse = await fetch('/api/word-click', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ surface, sentence }),
        });

        if (wordClickResponse.ok) {
          const clickPayload = (await wordClickResponse.json()) as WordClickResponse;
          reconcileWord(surface, clickPayload.click_count, clickPayload.rank_color);
        } else if (wordClickResponse.status === 401) {
          setStatusMessage('Login to persist click counts and unlock your cloud wordbook.');
        }
      } catch {
        setStatusMessage('Click sync failed. Showing local optimistic rank for now.');
      }
    })();

    try {
      const cachedLookup = window.localStorage.getItem(cacheKey);
      if (cachedLookup) {
        const parsed = JSON.parse(cachedLookup) as LookupResponse;
        setPopup({
          word: surface,
          x: rect.left,
          y: rect.bottom + 8,
          meanings: parsed.contextual_meanings,
          isLoading: false,
          error: null,
        });
        await persistClickPromise;
        return;
      }

      const lookupResponse = await fetch('/api/lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ word: surface, sentence }),
      });

      if (!lookupResponse.ok) {
        throw new Error('Failed to fetch AI meaning.');
      }

      const lookupPayload = (await lookupResponse.json()) as LookupResponse;
      window.localStorage.setItem(cacheKey, JSON.stringify(lookupPayload));

      setPopup({
        word: surface,
        x: rect.left,
        y: rect.bottom + 8,
        meanings: lookupPayload.contextual_meanings,
        isLoading: false,
        error: null,
      });

      await persistClickPromise;
    } catch (error) {
      setPopup({
        word: surface,
        x: rect.left,
        y: rect.bottom + 8,
        meanings: [],
        isLoading: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      await persistClickPromise;
    } finally {
      setLoadingWord(null);
    }

  };

  return (
    <section className="mx-auto w-full max-w-4xl rounded-2xl border border-border bg-white p-6 shadow-sm">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Text Viewer</h1>
          <p className="text-sm text-muted-foreground">
            Paste text, click a word for AI context meaning and automatic rainbow rank tracking.
          </p>
        </div>
        {isReaderMode ? (
          <Button variant="outline" onClick={handleEditAgain}>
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
              return <span key={`space-${index}`}>{token.value}</span>;
            }

            const rankColor = wordStats[normalizeLemma(token.value)]?.rankColor;

            return (
              <WordToken
                key={`${token.value}-${index}`}
                token={token.value}
                rankColor={rankColor}
                isLoading={loadingWord === token.value}
                onClick={handleWordClick}
              />
            );
          })}
        </article>
      )}

      {statusMessage ? <p className="mt-4 text-sm text-amber-700">{statusMessage}</p> : null}

      {popup ?
        <MeaningPopup
          word={popup.word}
          x={popup.x}
          y={popup.y}
          meanings={popup.meanings}
          isLoading={popup.isLoading}
          error={popup.error}
          onClose={() => setPopup(null)}
        />
      : null}
    </section>
  );
}
