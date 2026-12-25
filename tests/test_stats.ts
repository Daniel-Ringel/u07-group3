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
import { githubFake } from "../src/data/github-fake.ts"

const fake: Year = await githubFake.getYear("test")

export function test_mostUsedLanguage(): void {
    log_message("info", "Testing mostUsedLanguage")
    assert("mostUsedLanguage", mostUsedLanguage(fake.repos)?.toLowerCase(), "==", "typescript")
    log_message("debug", `${mostUsedLanguage(fake.repos)}`)
}

export function test_longestRun(): void {

}

test_mostUsedLanguage()
