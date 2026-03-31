export type TokenWithMeta = {
  token: string;
  isWhitespace: boolean;
  sentence: string;
};

const sentenceRegex = /[^.!?]+[.!?]?/g;

export function tokenizeWithWhitespace(text: string): string[] {
  return text.match(/\S+|\s+/g) ?? [];
}

function findSentenceByToken(token: string, sourceText: string): string {
  const normalized = token.trim();
  if (!normalized) return '';

  const sentences = sourceText.match(sentenceRegex) ?? [sourceText];
  const lowerToken = normalized.toLowerCase();
  const matched = sentences.find((sentence) => sentence.toLowerCase().includes(lowerToken));
  return matched?.trim() ?? sourceText.trim();
}

export function tokenizeWithSentence(text: string): TokenWithMeta[] {
  return tokenizeWithWhitespace(text).map((token) => ({
    token,
    isWhitespace: /^\s+$/.test(token),
    sentence: /^\s+$/.test(token) ? '' : findSentenceByToken(token, text),
  }));
}

export function normalizeLemma(raw: string): string {
  return raw.replace(/^[^a-zA-Z]+|[^a-zA-Z]+$/g, '').toLowerCase();
}
