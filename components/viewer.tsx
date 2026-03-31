'use client';

import { useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { MeaningPopup } from '@/components/meaning-popup';
import { WordToken } from '@/components/word-token';
import { rankColorClassMap } from '@/lib/rank';
import { extractSentence, tokenizeWithWhitespace } from '@/lib/tokenize';
import { useVocabularyStore } from '@/store/vocabulary-store';
import type { LookupResponse, RankColor, WordClickResponse } from '@/lib/types';

type PopupState = {
  word: string;
  x: number;
  y: number;
  isLoading: boolean;
  errorMessage: string | null;
  meanings: string[];
  lemma: string | null;
  clickCount: number | null;
  rankColor: RankColor | null;
} | null;

const LOOKUP_CACHE_KEY = 'tap-and-know.lookup-cache';

function getCachedLookup(key: string): LookupResponse | null {
  if (typeof window === 'undefined') {
    return null;
  }

  const rawCache = window.localStorage.getItem(LOOKUP_CACHE_KEY);
  if (!rawCache) {
    return null;
  }

  try {
    const parsed = JSON.parse(rawCache) as Record<string, LookupResponse>;
    return parsed[key] ?? null;
  } catch {
    return null;
  }
}

function setCachedLookup(key: string, value: LookupResponse): void {
  if (typeof window === 'undefined') {
    return;
  }

  const rawCache = window.localStorage.getItem(LOOKUP_CACHE_KEY);
  const parsed = rawCache ? (JSON.parse(rawCache) as Record<string, LookupResponse>) : {};
  parsed[key] = value;
  window.localStorage.setItem(LOOKUP_CACHE_KEY, JSON.stringify(parsed));
}

export function Viewer() {
  const [rawText, setRawText] = useState('');
  const [isReaderMode, setIsReaderMode] = useState(false);
  const [popup, setPopup] = useState<PopupState>(null);
  const rankByWord = useVocabularyStore((state) => state.ranks);
  const setRank = useVocabularyStore((state) => state.setRank);

  const tokens = useMemo(() => tokenizeWithWhitespace(rawText), [rawText]);

  const handleRead = () => {
    if (!rawText.trim()) return;
    setIsReaderMode(true);
    setPopup(null);
  };

  const handleEditAgain = () => {
    setIsReaderMode(false);
    setPopup(null);
  };

  const onWordClick = async (index: number, rect: DOMRect) => {
    const token = tokens[index];
    if (!token || token.isWhitespace || !token.normalized) {
      return;
    }

    const sentence = extractSentence(tokens, index);
    const lookupCacheKey = `${token.normalized}__${sentence}`;

    setPopup({
      word: token.text,
      x: rect.left,
      y: rect.bottom + 8,
      isLoading: true,
      errorMessage: null,
      meanings: [],
      lemma: null,
      clickCount: null,
      rankColor: rankByWord[token.normalized] ?? null,
    });

    try {
      const cached = getCachedLookup(lookupCacheKey);
      const lookupPromise = cached
        ? Promise.resolve(cached)
        : fetch('/api/lookup', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ word: token.normalized, sentence }),
          }).then(async (response) => {
            if (!response.ok) {
              throw new Error('Failed to fetch meaning from AI API.');
            }

            const payload = (await response.json()) as LookupResponse;
            setCachedLookup(lookupCacheKey, payload);
            return payload;
          });

      const clickPromise = fetch('/api/word-click', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ surface: token.text, lemma: token.normalized }),
      }).then(async (response) => {
        if (!response.ok) {
          throw new Error('Failed to update click count. Please login first.');
        }

        return (await response.json()) as WordClickResponse;
      });

      const [lookup, click] = await Promise.all([lookupPromise, clickPromise]);

      setRank(token.normalized, click.rankColor);

      setPopup({
        word: token.text,
        x: rect.left,
        y: rect.bottom + 8,
        isLoading: false,
        errorMessage: null,
        meanings: lookup.contextual_meanings,
        lemma: lookup.lemma,
        clickCount: click.clickCount,
        rankColor: click.rankColor,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      setPopup((prev) =>
        prev
          ? {
              ...prev,
              isLoading: false,
              errorMessage: message,
            }
          : null,
      );
    }
  };

  return (
    <section className="mx-auto w-full max-w-4xl rounded-2xl border border-border bg-white p-6 shadow-sm">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Text Viewer</h1>
          <p className="text-sm text-muted-foreground">
            Paste English text, click any word for contextual AI meaning + rank update.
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
              return <span key={`space-${index}`}>{token.text}</span>;
            }

            const rankColor = rankByWord[token.normalized];
            const rankClassName = rankColor ? rankColorClassMap[rankColor] : undefined;

            return (
              <WordToken
                key={`${token.text}-${index}`}
                token={token.text}
                rankClassName={rankClassName}
                onClick={(_, rect) => {
                  void onWordClick(index, rect);
                }}
              />
            );
          })}
        </article>
      )}

      {popup ? (
        <MeaningPopup
          word={popup.word}
          x={popup.x}
          y={popup.y}
          onClose={() => setPopup(null)}
          isLoading={popup.isLoading}
          errorMessage={popup.errorMessage}
          meanings={popup.meanings}
          lemma={popup.lemma}
          clickCount={popup.clickCount}
          rankColor={popup.rankColor}
        />
      ) : null}
    </section>
  );
}
