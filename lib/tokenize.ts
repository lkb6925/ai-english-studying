import type { WordToken } from '@/lib/types';

const SENTENCE_TERMINATOR_PATTERN = /[.!?]["')\]]?$/;

export function tokenizeWithWhitespace(text: string): WordToken[] {
  const rawTokens = text.match(/\S+|\s+/g) ?? [];

  return rawTokens.map((token) => {
    const isWhitespace = /^\s+$/.test(token);

    return {
      text: token,
      isWhitespace,
      normalized: isWhitespace ? '' : normalizeWord(token),
    };
  });
}

export function normalizeWord(token: string): string {
  return token
    .toLowerCase()
    .replace(/^[^a-z0-9]+|[^a-z0-9]+$/gi, '');
}

export function extractSentence(tokens: WordToken[], targetIndex: number): string {
  let start = targetIndex;
  let end = targetIndex;

  while (start > 0) {
    const candidate = tokens[start - 1];
    if (candidate.isWhitespace) {
      start -= 1;
      continue;
    }

    if (SENTENCE_TERMINATOR_PATTERN.test(candidate.text)) {
      break;
    }

    start -= 1;
  }

  while (end < tokens.length - 1) {
    const candidate = tokens[end];
    if (!candidate.isWhitespace && SENTENCE_TERMINATOR_PATTERN.test(candidate.text)) {
      break;
    }

    end += 1;
  }

  return tokens
    .slice(start, end + 1)
    .map((token) => token.text)
    .join('')
    .trim();
}
