/**
 * @fileoverview Utför assertions på funktionalitet inom modulen `stats`
 * @module tests/test_stats
 * @requires 
 * @see {@link doc/tests}
 * @author @lumiwyou
 */

import { assert } from "./common.ts"
import { mostUsedLanguage, longestRun, total, bestDay } from "../src/domain/stats.ts"
import type { Year } from "../src/domain/year"
import { githubFake } from "../src/data/github-fake.ts"

const fake: Year = await githubFake.getYear("test")

export function test_mostUsedLanguage(): void {
    assert("mostUsedLanguage", mostUsedLanguage(fake.repos)?.toLowerCase(), "==", "typescript")
}

export function test_longestRun(): void {
    assert("longestRun", longestRun(fake.days), "==", 5)
}

export function test_bestDay(): void {
    assert("bestDay", bestDay(fake.days), "==", "2026-12-09")
}

export function test_total(): void {
    assert("total", total(fake.days), "==", 13)
}
