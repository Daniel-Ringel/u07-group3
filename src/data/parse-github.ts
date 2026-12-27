import type { Year, Day } from "../domain/year";

const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === "object" && value !== null && !Array.isArray(value);

export const parseYear = (data: unknown): Year => {
    if (!isRecord(data)) throw new Error("Svaret från GitHub är inte ett objekt.");
    if (typeof data.login !== "string") throw new Error("Svaret saknar login.");
    if (!Array.isArray(data.contributionDays)) throw new Error("Dagarna är inte en lista");

    const rawDays: unknown[] = data.contributionDays;
    const days: Day[] = [];

    for (const raw of rawDays) {
        const day = parseDay(raw);
        days.push(day);
    }

    return { login: data.login, days: days, repos: [] };
};

export const parseDay = (data: unknown): Day => {
    if (!isRecord(data)) throw new Error("En dag är inte ett objekt.")
    if (typeof data.date !== "string") throw new Error("Datum är inte ett string.")
    if (typeof data.contributionCount !== "number") throw new Error("Antal bidrag den dagen är inte ett number")

    return { date: data.date, count: data.contributionCount };
};