export function buildFacts(
  login: string,
  contributions: number,
  best: string | null,
  language: string | null,
  streak: number
): string[] {
  const facts: string[] = [
    `${login} gjorde ${contributions} bidrag under 2026.`,
    `Den längsta sviten var ${streak} dagar.`,
  ];

  if (!best) {
    facts.push(`Den bästa dagen var ${best}.`);
  }

  if (
    language && language !== "unknown"
  ) {
    facts.push(
      `Det vanligaste huvudspråket bland de analyserade repona var ${language}.`
    );
  }

  return facts;
}
