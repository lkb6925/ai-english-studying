import { NextResponse } from 'next/server';
import { z } from 'zod';

import type { LookupResult } from '@/lib/types/domain';

const bodySchema = z.object({
  word: z.string().min(1),
  sentence: z.string().min(1),
});

function fallbackMeaning(word: string, sentence: string): LookupResult {
  return {
    lemma: word,
    contextual_meanings: [
      `"${word}" in this context likely means: inferred from "${sentence.slice(0, 64)}..."`,
      'Set ANTHROPIC_API_KEY for high-quality contextual results.',
    ],
  };
}

export async function POST(request: Request) {
  const parseResult = bodySchema.safeParse(await request.json());
  if (!parseResult.success) {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  }

  const { word, sentence } = parseResult.data;

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json(fallbackMeaning(word, sentence));
  }

  const prompt = [
    'You are an English tutor focused on contextual meaning.',
    'Return JSON only with this shape: {"lemma":"...","contextual_meanings":["...","..."]}.',
    `Word: ${word}`,
    `Sentence: ${sentence}`,
  ].join('\n');

  const anthropicResponse = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-3-5-sonnet-latest',
      max_tokens: 300,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (!anthropicResponse.ok) {
    return NextResponse.json({ error: 'Claude API request failed' }, { status: 502 });
  }

  const data = (await anthropicResponse.json()) as {
    content?: Array<{ type: string; text?: string }>;
  };

  const textPayload = data.content?.find((item) => item.type === 'text')?.text;
  if (!textPayload) {
    return NextResponse.json({ error: 'Invalid Claude response' }, { status: 502 });
  }

  try {
    const parsed = JSON.parse(textPayload) as LookupResult;
    return NextResponse.json(parsed);
  } catch {
    return NextResponse.json(fallbackMeaning(word, sentence));
  }
}
