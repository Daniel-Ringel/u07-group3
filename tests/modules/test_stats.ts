/**
 * @fileoverview Utför assertions på funktionalitet inom modulen `stats`
 * @module tests/test_stats
 * @requires 
 * @see {@link doc/tests}
 * @author @lumiwyou
 */

import { assert } from "../common.ts"
import type { TestSuite } from "../common.ts"
import { mostUsedLanguage, longestRun, total, bestDay } from "../../src/domain/stats.ts"
import type { Year } from "../../src/domain/year"
import { githubFake } from "../../src/data/github-fake.ts"

const fake: Year = await githubFake.getYear("test")

function test_mostUsedLanguage(): void {
    assert("mostUsedLanguage", mostUsedLanguage(fake.repos)?.toLowerCase(), "==", "typescript")
}

function test_longestRun(): void {
    assert("longestRun", longestRun(fake.days), "==", 5)
}

function test_bestDay(): void {
    assert("bestDay", bestDay(fake.days), "==", "2026-12-09")
}

function test_total(): void {
    assert("total", total(fake.days), "==", 34)
}

const suite: TestSuite = {
    tests: [
        test_total,
        test_bestDay,
        test_longestRun,
        test_mostUsedLanguage
    ]
}

export default { suite }
