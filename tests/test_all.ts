/**
 * @fileoverview Kör alla tester
 * @module tests/test_all
 * @requires 
 * @see {@link doc/tests}
 * @author @lumiwyou
 */

import { log_message, type Dictionary, type TestSuite } from "./common.ts"

// Importing suites from test modules
import { default as statsSuite } from "./modules/test_stats.ts"

const testSuites: TestSuite[] = [
    statsSuite.suite
]


export function run_all_tests(): void {
    for (const suite in testSuites) {
        for (const test of testSuites[suite].tests) {
            log_message("debug", `Running ${test.name}`)
            test()
        }
    }
}

run_all_tests()
