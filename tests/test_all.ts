/**
 * @fileoverview Kör alla tester
 * @module tests/test_all
 * @requires 
 * @see {@link doc/tests}
 * @author @lumiwyou
 */

import type { Dictionary, TestFn, TestSuite } from "./common"

import {
     test_bestDay,
     test_longestRun,
     test_mostUsedLanguage
} from "./test_stats.ts"


const testSuites: Dictionary<TestSuite> = {
    // Suite
    'stats': {
        tests:[
            test_bestDay,
            test_longestRun,
            test_mostUsedLanguage
        ]
    }
}


export function run_all_tests(): void {
    for (const suite in testSuites) {
        for (const test of testSuites[suite].tests) {
            test()
        }
    }
}

run_all_tests()
