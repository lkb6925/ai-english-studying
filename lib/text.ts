export type TokenData = {
  value: string;
  isWhitespace: boolean;
  wordIndex: number | null;
};

export function tokenizeWithWhitespace(text: string): TokenData[] {
  const rawTokens = text.match(/\S+|\s+/g) ?? [];
  let wordIndex = 0;

  return rawTokens.map((token) => {
    const isWhitespace = /^\s+$/.test(token);
    const next: TokenData = {
      value: token,
      isWhitespace,
      wordIndex: isWhitespace ? null : wordIndex,
    };

    if (!isWhitespace) {
      wordIndex += 1;
    }

    return next;
  });
}

export function normalizeLemma(surface: string): string {
  return surface
    .toLowerCase()
    .replace(/^[^a-z0-9]+|[^a-z0-9]+$/gi, '')
    .trim();
}

export function findSentenceByWord(text: string, surface: string): string {
  const sentences = text
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 0);

  const loweredSurface = surface.toLowerCase();

  return (
    sentences.find((sentence) =>
      sentence
        .toLowerCase()
        .split(/\s+/)
        .some((chunk) => chunk.includes(loweredSurface)),
    ) ?? text
  );
}
