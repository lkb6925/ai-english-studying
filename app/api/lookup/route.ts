import Anthropic from '@anthropic-ai/sdk';
import { NextResponse } from 'next/server';

import { normalizeLemma } from '@/lib/text';
import type { LookupResponse } from '@/lib/types';

type LookupRequestBody = {
  word: string;
  sentence: string;
};

type ToolUseBlock = {
  type: 'tool_use';
  name: string;
  input: unknown;
};

function isToolUseBlock(value: unknown): value is ToolUseBlock {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return candidate.type === 'tool_use' && typeof candidate.name === 'string' && 'input' in candidate;
}

function isLookupResponse(value: unknown): value is LookupResponse {
  if (typeof value !== 'object' || value === null) return false;

  const candidate = value as Record<string, unknown>;
  if (typeof candidate.lemma !== 'string') return false;
  if (!Array.isArray(candidate.contextual_meanings) || candidate.contextual_meanings.length === 0) return false;

  return candidate.contextual_meanings.every((item) => typeof item === 'string' && item.trim().length > 0);
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as LookupRequestBody;

    if (!body.word || !body.sentence) {
      return NextResponse.json({ error: 'word and sentence are required' }, { status: 400 });
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      const fallback: LookupResponse = {
        lemma: normalizeLemma(body.word),
        contextual_meanings: ['API key missing. Add ANTHROPIC_API_KEY for real contextual meanings.'],
      };
      return NextResponse.json(fallback);
    }

    const anthropic = new Anthropic({ apiKey });
    const response = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-latest',
      max_tokens: 300,
      tool_choice: { type: 'tool', name: 'return_contextual_lookup' },
      tools: [
        {
          name: 'return_contextual_lookup',
          description: 'Return contextual dictionary output for a target word in a sentence.',
          input_schema: {
            type: 'object',
            properties: {
              lemma: { type: 'string', description: 'Base form of the clicked word' },
              contextual_meanings: {
                type: 'array',
                items: { type: 'string' },
                minItems: 1,
                maxItems: 2,
                description: '1-2 concise contextual meanings in Korean',
              },
            },
            required: ['lemma', 'contextual_meanings'],
            additionalProperties: false,
          },
        },
      ],
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: `Analyze the clicked word in context and call the tool.\nWord: ${body.word}\nSentence: ${body.sentence}`,
            },
          ],
        },
      ],
    });

    const toolUseBlock = response.content.find((block: unknown) => {
      if (!isToolUseBlock(block)) return false;
      return block.name === 'return_contextual_lookup';
    });

    if (!toolUseBlock) {
      throw new Error('Claude did not return tool_use output.');
    }

    if (!isLookupResponse(toolUseBlock.input)) {
      throw new Error('Claude returned invalid lookup schema.');
    }

    return NextResponse.json(toolUseBlock.input);
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Lookup failed',
      },
      { status: 500 },
    );
  }
}
