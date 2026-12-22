import type { Year } from "../domain/year";

const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === "object" && value !== null && !Array.isArray(value);

export const parseYear = (data: unknown): Year => {
    if (!isRecord(data)) throw new Error("Svaret från GitHub är inte ett objekt.")
    if (typeof data.login !== "string") throw new Error("Svaret saknar login.")

    return { login: data.login, days: [], repos: [] };
};