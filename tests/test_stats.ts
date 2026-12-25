/**
 * @fileoverview Utför assertions på funktionalitet inom modulen `stats`
 * @module tests/test_stats
 * @requires 
 * @see {@link doc/tests}
 * @author @lumiwyou
 */

import { assert, log_message } from "./common.ts"
import { mostUsedLanguage, longestRun, total, bestDay } from "../src/domain/stats.ts"
import type { Day, Year } from "../src/domain/year"

const fake: Year = {
    login: "TEST",
    days: [
        { date: "2026-12-01", count: 3 },
        { date: "2026-12-02", count: 0 },
        { date: "2026-12-03", count: 5 },
        { date: "2026-12-04", count: 2 },
        { date: "2026-12-05", count: 4 },
        { date: "2026-12-06", count: 0 },
        { date: "2026-12-07", count: 0 },
        { date: "2026-12-08", count: 1 },
        { date: "2026-12-09", count: 7 },
        { date: "2026-12-10", count: 2 },
        { date: "2026-12-11", count: 6 },
        { date: "2026-12-12", count: 3 },
        { date: "2026-12-13", count: 0 },
        { date: "2026-12-14", count: 1 },
    ],
    repos: [
        { name: "u06", language: "TypeScript", commits: 40 },
        { name: "vaderappen", language: "JavaScript", commits: 25 },
        { name: "portfolio", language: "CSS", commits: 12 },
        { name: "u07", language: "TypeScript", commits: 10 },
        { name: "dotfiles", language: null, commits: 4 },
    ],
}

export function test_mostUsedLanguage(): void {
    log_message("info", "Testing mostUsedLanguage")
    assert("mostUsedLanguage", mostUsedLanguage(fake.repos)?.toLowerCase(), "==", "typescript")
    log_message("debug", `${mostUsedLanguage(fake.repos)}`)
}

export function test_longestRun(): void {

}

test_mostUsedLanguage()
