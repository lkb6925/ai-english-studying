'use client';

import { useEffect, useState } from 'react';

import { Header } from '@/components/header';
import { WordbookList } from '@/components/wordbook-list';
import type { WordRecord } from '@/lib/types/domain';

type WordbookResponse = {
  plan_tier: 'free' | 'premium';
  words: WordRecord[];
};

export default function WordbookPage() {
  const [data, setData] = useState<WordbookResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    fetch('/api/wordbook')
      .then(async (response) => {
        if (!response.ok) {
          throw new Error('단어장 로딩 실패');
        }
        return (await response.json()) as WordbookResponse;
      })
      .then((responseData) => {
        if (!active) return;
        setData(responseData);
      })
      .catch((fetchError: unknown) => {
        if (!active) return;
        if (fetchError instanceof Error) {
          setError(fetchError.message);
          return;
        }
        setError('Unknown error');
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      <Header />
      <div className="mx-auto w-full max-w-4xl px-4 py-8">
        <h1 className="mb-4 text-2xl font-semibold">My Wordbook</h1>
        {loading ? <p className="text-sm text-muted-foreground">불러오는 중...</p> : null}
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        {data ? <WordbookList words={data.words} planTier={data.plan_tier} /> : null}
      </div>
    </main>
  );
}
