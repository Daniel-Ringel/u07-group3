/**
 * @fileoverview Utför assertions på funktionalitet inom modulen `stats`
 * @module tests/test_stats
 * @requires 
 * @see {@link doc/tests}
 * @author @lumiwyou
 */

import { assert, log_message } from "../common.ts"
import type { AnyFn, ComparisonOperator, TestSuite, Dictionary } from "../common.ts"
import { mostUsedLanguage, longestRun, total, bestDay } from "../../src/domain/stats.ts"
import type { Year, Repo, Day } from "../../src/domain/year"
import { githubFake } from "../../src/data/github-fake.ts"

const original_fake: Year = await githubFake.getYear("test")

// prp - pre-processing används i detta fall för att bearbeta input innan den passeras till assert
// pp  - post-processing
// [prp] -> func -> [pp] -> if func operator value
//    good match = continue
//    bad match = throw error
// TestCase är tailored till Fakeset<Year>
// Ex: typescript kommer inte att vara det mest använda språket i ett fakeset där mesta repos använder C++
//        därför behöver vi definiera TestCase
interface TestCase {    func: AnyFn,    operator: ComparisonOperator,     value: unknown,     prp: AnyFn | null,    pp: AnyFn | null     }

// Test på givet fakeset
interface FakesetTest {
    fakeset: Year,
    cases: TestCase[]
}

// Flera fakeset tester
const fakesetTests: Dictionary<FakesetTest> = {
    'normal': {
        fakeset: original_fake,
        cases: [
            {    func: mostUsedLanguage,     operator: "==",    value: "typescript",    prp: (fake: Year): Repo[] => { return fake.repos },   pp: (topLanguage: string) => { return topLanguage.toLowerCase() } },
            {    func: longestRun,           operator: "==",    value: 5,               prp: (fake: Year): Day[]  => { return fake.days  },   pp: null                                                          },
            {    func: bestDay,              operator: "==",    value: "2026-12-09",    prp: (fake: Year): Day[]  => { return fake.days  },   pp: (bestDay: string) => { return bestDay.toLowerCase() }         },
            {    func: total,                operator: "==",    value: 34,              prp: (fake: Year): Day[]  => { return fake.days  },   pp: null                                                          }
        ]
    },
    'zero_commits': {
        fakeset: ((): Year => {
            const _fake = structuredClone(original_fake)
            for (const d in _fake.days) {
                _fake.days[d].count = 0
            }
            return _fake
        })(),
        cases: [
            {    func: mostUsedLanguage,     operator: "==",    value: "typescript",    prp: (fake: Year): Repo[] => { return fake.repos },   pp: (topLanguage: string) => { return topLanguage.toLowerCase() } },
            {    func: longestRun,           operator: "==",    value: 0,               prp: (fake: Year): Day[]  => { return fake.days  },   pp: null                                                          },
            {    func: bestDay,              operator: "==",    value: "no_commits",    prp: (fake: Year): Day[]  => { return fake.days  },   pp: (bestDay: string) => { return bestDay.toLowerCase() }         },
            {    func: total,                operator: "==",    value: 0,               prp: (fake: Year): Day[]  => { return fake.days  },   pp: null                                                          }
        ]
    },
    'zero_days_repos': {
        fakeset: ((): Year => {
            const _fake = structuredClone(original_fake)
            _fake.days = []
            _fake.repos = []
            return _fake
        })(),
        cases: [
            {    func: mostUsedLanguage,     operator: "==",    value: "no_repos",      prp: (fake: Year): Repo[] => { return fake.repos },   pp: (topLanguage: string) => { return topLanguage.toLowerCase() } },
            {    func: longestRun,           operator: "==",    value: 0,               prp: (fake: Year): Day[]  => { return fake.days  },   pp: null                                                          },
            {    func: bestDay,              operator: "==",    value: "no_days",       prp: (fake: Year): Day[]  => { return fake.days  },   pp: (bestDay: string) => { return bestDay.toLowerCase() }         },
            {    func: total,                operator: "==",    value: 0,               prp: (fake: Year): Day[]  => { return fake.days  },   pp: null                                                          }
        ]
    },
    'trailing_run': {
        fakeset: ((): Year => {
            const _fake = structuredClone(original_fake)
            _fake.days = [0, 2, 0, 1, 3, 4].map((count, i) => ({ date: `2026-01-0${i + 1}`, count }))
            return _fake
        })(),
        cases: [
            {    func: mostUsedLanguage,     operator: "==",    value: "typescript",    prp: (fake: Year): Repo[] => { return fake.repos },   pp: (topLanguage: string) => { return topLanguage.toLowerCase() } },
            {    func: longestRun,           operator: "==",    value: 3,               prp: (fake: Year): Day[]  => { return fake.days  },   pp: null                                                          },
            {    func: bestDay,              operator: "==",    value: "2026-01-06",    prp: (fake: Year): Day[]  => { return fake.days  },   pp: (bestDay: string) => { return bestDay.toLowerCase() }         },
            {    func: total,                operator: "==",    value: 10,              prp: (fake: Year): Day[]  => { return fake.days  },   pp: null                                                          }
        ]
    },
    'single_active_day': {
        fakeset: ((): Year => {
            const _fake = structuredClone(original_fake)
            _fake.days = [0, 9, 0].map((count, i) => ({ date: `2026-02-0${i + 1}`, count }))
            return _fake
        })(),
        cases: [
            {    func: mostUsedLanguage,     operator: "==",    value: "typescript",    prp: (fake: Year): Repo[] => { return fake.repos },   pp: (topLanguage: string) => { return topLanguage.toLowerCase() } },
            {    func: longestRun,           operator: "==",    value: 1,               prp: (fake: Year): Day[]  => { return fake.days  },   pp: null                                                          },
            {    func: bestDay,              operator: "==",    value: "2026-02-02",    prp: (fake: Year): Day[]  => { return fake.days  },   pp: (bestDay: string) => { return bestDay.toLowerCase() }         },
            {    func: total,                operator: "==",    value: 9,               prp: (fake: Year): Day[]  => { return fake.days  },   pp: null                                                          }
        ]
    },
    'best_day_tie_last_wins': {
        fakeset: ((): Year => {
            const _fake = structuredClone(original_fake)
            _fake.days = [5, 1, 5].map((count, i) => ({ date: `2026-03-0${i + 1}`, count }))
            return _fake
        })(),
        cases: [
            {    func: mostUsedLanguage,     operator: "==",    value: "typescript",    prp: (fake: Year): Repo[] => { return fake.repos },   pp: (topLanguage: string) => { return topLanguage.toLowerCase() } },
            {    func: longestRun,           operator: "==",    value: 3,               prp: (fake: Year): Day[]  => { return fake.days  },   pp: null                                                          },
            {    func: bestDay,              operator: "==",    value: "2026-03-03",    prp: (fake: Year): Day[]  => { return fake.days  },   pp: (bestDay: string) => { return bestDay.toLowerCase() }         },
            {    func: total,                operator: "==",    value: 11,              prp: (fake: Year): Day[]  => { return fake.days  },   pp: null                                                          }
        ]
    },
    'javascript_majority': {
        fakeset: ((): Year => {
            const _fake = structuredClone(original_fake)
            _fake.repos = [
                { name: "a", language: "TypeScript", commits: 100 },
                { name: "b", language: "JavaScript", commits: 1 },
                { name: "c", language: "JavaScript", commits: 1 },
                { name: "d", language: null, commits: 1 },
            ]
            return _fake
        })(),
        cases: [
            {    func: mostUsedLanguage,     operator: "==",    value: "javascript",    prp: (fake: Year): Repo[] => { return fake.repos },   pp: (topLanguage: string) => { return topLanguage.toLowerCase() } },
            {    func: longestRun,           operator: "==",    value: 5,               prp: (fake: Year): Day[]  => { return fake.days  },   pp: null                                                          },
            {    func: bestDay,              operator: "==",    value: "2026-12-09",    prp: (fake: Year): Day[]  => { return fake.days  },   pp: (bestDay: string) => { return bestDay.toLowerCase() }         },
            {    func: total,                operator: "==",    value: 34,              prp: (fake: Year): Day[]  => { return fake.days  },   pp: null                                                          }
        ]
    },
    'unknown_language_majority': {
        fakeset: ((): Year => {
            const _fake = structuredClone(original_fake)
            _fake.repos = [
                { name: "a", language: "TypeScript", commits: 10 },
                { name: "b", language: null, commits: 1 },
                { name: "c", language: null, commits: 1 },
            ]
            return _fake
        })(),
        cases: [
            {    func: mostUsedLanguage,     operator: "==",    value: "unknown",       prp: (fake: Year): Repo[] => { return fake.repos },   pp: (topLanguage: string) => { return topLanguage.toLowerCase() } },
            {    func: longestRun,           operator: "==",    value: 5,               prp: (fake: Year): Day[]  => { return fake.days  },   pp: null                                                          },
            {    func: bestDay,              operator: "==",    value: "2026-12-09",    prp: (fake: Year): Day[]  => { return fake.days  },   pp: (bestDay: string) => { return bestDay.toLowerCase() }         },
            {    func: total,                operator: "==",    value: 34,              prp: (fake: Year): Day[]  => { return fake.days  },   pp: null                                                          }
        ]
    },
    /* FUNGERAR ENBART VID githubLive
    'false_login': {
        fakeset: ((): Year => {
            const _fake = structuredClone(original_fake)
            _fake.login = "thisdoesntexist__22839423084023042234_yet"
            return _fake
        })(),
        cases: [
            {    func: mostUsedLanguage,     operator: "==",    value: "no_repos",      prp: (fake: Year): Repo[] => { return fake.repos },   pp: (topLanguage: string) => { return topLanguage.toLowerCase() } },
            {    func: longestRun,           operator: "==",    value: 0,               prp: (fake: Year): Day[]  => { return fake.days  },   pp: null                                                          },
            {    func: bestDay,              operator: "==",    value: "no_days",       prp: (fake: Year): Day[]  => { return fake.days  },   pp: null                                                          },
            {    func: total,                operator: "==",    value: 0,               prp: (fake: Year): Day[]  => { return fake.days  },   pp: null                                                          }
        ]
    },*/
}

function runTestCase(tc: TestCase, fs: Year): void {
    let input: unknown = fs
    log_message("debug", `IN 1 ${Object.values(input)}`)
    // Run pre-process
    if(tc.prp) {
        input = tc.prp(input as never)
    }
    log_message("debug", `IN 2 ${Object.values(input)}`)
    
    // Execute
    let output: unknown = tc.func(input as never)
    log_message("debug", `OUT ${Object.values(output)}`)
    
    // Run post-proces
    if(tc.pp) {
        output = tc.pp(output as never)
    }
    
    // Run assertion
    assert(tc.func.name, output, tc.operator, tc.value)
}

function runFakesetTests(): void {
    // Get fakeset scenario test
    for (const f in fakesetTests) {
        const ft = fakesetTests[f]
        // Get case
        for (const c in ft.cases) {
            const tc = ft.cases[c]
            log_message("log", `Checking if ${tc.func.name} ${tc.operator} ${tc.value} on ${f} fakeset`)
            runTestCase(tc, ft.fakeset)
        }
    }
}

const suite: TestSuite = {
    tests: [
        runFakesetTests
    ]
}

export default { suite }
