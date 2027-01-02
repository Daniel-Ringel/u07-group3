export function buildFacts(
  login: string,
  contributions: number,
  best: string,
  language: string,
  streak: number
): string[] {
  const facts: string[] = [
    `${login} gjorde ${contributions} bidrag under 2026.`,
    `Den längsta sviten var ${streak} dagar.`,
  ];

  if (best && best !== "NO_DAYS" && best !== "NO_COMMITS") {
    facts.push(`Den bästa dagen var ${best}.`);
  }

  if (
    language &&
    language !== "NO_REPOS" &&
    language !== "NOT_FOUND" &&
    language !== "unknown"
  ) {
    facts.push(
      `Det vanligaste huvudspråket bland de analyserade repona var ${language}.`
    );
  }

  return facts;
}