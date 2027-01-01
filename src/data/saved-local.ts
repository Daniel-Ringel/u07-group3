import { isValidLogin } from "../domain/login";
import type { SavedYears } from "../domain/ports";
import type { Day, Repo, Year } from "../domain/year";

const KEY = "saved-years";

function isRecord(value: unknown): value is Record<string,unknown>{
    return typeof value === "object" && value !== null;

}

function isDay(value: unknown): value is Day {
    return isRecord(value) && typeof value.date === "string" && 
    typeof value.count === "number";
}

function isRepo(value: unknown): value is Repo {
    return ( 
        isRecord(value) && typeof value.name === "string" && 
        (typeof value.language === "string" || value.language === null) &&
        typeof value.commits === "number"
    );
}

function isYear(value: unknown): value is Year {
    return (
        isRecord(value) &&
        typeof value.login === "string"  &&
        isValidLogin(value.login) &&
        Array.isArray(value.days) &&
        value.days.every(isDay) &&
        Array.isArray(value.repos) &&
        value.repos.every(isRepo)
    );
}

function list(): Year[] {
    try {
        const data: unknown =
        JSON.parse(localStorage.getItem(KEY) ?? "[]");
        return Array.isArray(data) ? data.filter(isYear) : [];
    } catch {
        return [];
    }
}

function save(year: Year): void {
    const others = list().filter((saved) => 
        saved.login.toLowerCase() !== year.login.toLowerCase());
    localStorage.setItem(KEY, JSON.stringify([...others,year]));
}

export const savedLocal: SavedYears = { list, save};