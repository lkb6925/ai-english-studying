import { NextResponse } from 'next/server';

import type { LookupResponse } from '@/lib/types';

type LookupRequest = {
  word: string;
  sentence: string;
};

function safeParseLookup(content: string): LookupResponse {
  const parsed = JSON.parse(content) as Partial<LookupResponse>;

  const lemma = typeof parsed.lemma === 'string' ? parsed.lemma : '';
  const contextualMeanings = Array.isArray(parsed.contextual_meanings)
    ? parsed.contextual_meanings.filter((value): value is string => typeof value === 'string')
    : [];

  return {
    lemma,
    contextual_meanings: contextualMeanings.slice(0, 2),
  };
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as LookupRequest;

    if (!body.word || !body.sentence) {
      return NextResponse.json({ error: 'word and sentence are required' }, { status: 400 });
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        {
          lemma: body.word,
          contextual_meanings: ['AI key missing. Set ANTHROPIC_API_KEY to enable live meanings.'],
        },
        { status: 200 },
      );
    }

    const prompt = `You are a dictionary assistant. Return only JSON with shape {"lemma":"...","contextual_meanings":["...","..."]}. Word: ${body.word}. Sentence: ${body.sentence}`;

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 300,
        temperature: 0,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    if (!response.ok) {
      const text = await response.text();
      return NextResponse.json({ error: `Anthropic request failed: ${text}` }, { status: 500 });
    }

    const payload = (await response.json()) as {
      content?: Array<{ type: string; text?: string }>;
    };

    const textChunk = payload.content?.find((item) => item.type === 'text')?.text;

    if (!textChunk) {
      return NextResponse.json({ error: 'No text response from AI provider.' }, { status: 500 });
    }

    const parsed = safeParseLookup(textChunk);
    return NextResponse.json(parsed, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
