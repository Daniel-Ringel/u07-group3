import type { Year, Day, Repo } from "../domain/year";

// Kollar att värdet är ett objekt, inte null och inte en lista.
export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

// Kollar svaret från GitHub och gör om det till appens Year, med dagar och repos.
export const parseYear = (data: unknown): Year => {
  if (!isRecord(data))
    throw new Error("Svaret från GitHub är inte ett objekt.");
  if (typeof data.login !== "string") throw new Error("Svaret saknar login.");
  if (!Array.isArray(data.contributionDays))
    throw new Error("Dagarna är inte en lista");
  if (!Array.isArray(data.repositories))
    throw new Error("Repos är inte en lista");

  const rawDays: unknown[] = data.contributionDays;
  const days: Day[] = [];

  for (const raw of rawDays) {
    const day = parseDay(raw);
    days.push(day);
  }

  const rawRepos: unknown[] = data.repositories;
  const repos: Repo[] = [];

  for (const raw of rawRepos) {
    const repo = parseRepo(raw);
    repos.push(repo);
  }

  return { login: data.login, days: days, repos: repos };
};

// Kollar en dag från GitHub och gör om den till appens Day.
export const parseDay = (data: unknown): Day => {
  if (!isRecord(data)) throw new Error("En dag är inte ett objekt.");
  if (typeof data.date !== "string")
    throw new Error("Datum är inte ett string.");
  if (typeof data.contributionCount !== "number")
    throw new Error("Antal bidrag den dagen är inte ett number");

  return { date: data.date, count: data.contributionCount };
};

// Kollar ett repo från GitHub och gör om den till appens Repo.
export const parseRepo = (data: unknown): Repo => {
  if (!isRecord(data)) throw new Error("Ett repo är inte ett objekt.");
  if (typeof data.name !== "string")
    throw new Error("Repots namn är inte en string");
  if (typeof data.primaryLanguage !== "string" && data.primaryLanguage !== null)
    throw new Error("Repots huvudspråk är inte en string");
  if (typeof data.totalCount !== "number")
    throw new Error("Repots antal commits är inte en number");

  return {
    name: data.name,
    language: data.primaryLanguage,
    commits: data.totalCount,
  };
};
