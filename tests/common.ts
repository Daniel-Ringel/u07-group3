export type ComparisonOperator = "==" | ">" | "<" | "!=" | ">=" | "<="

// Funktion som tar alla värden
export type AnyFn = (...args: never[]) => unknown

export function assert(target: unknown, output: unknown, operation: ComparisonOperator, value: unknown): void {
    let is_true: boolean = false;
    log_message("debug", `ASSERT: ${target} ${output} ${operation} ${value}`)
    switch(operation) {
        case "==":
            is_true = output == value
            break
        case ">":
            if(output !instanceof Number && output) {
                throw Error(`${output} is not a Number`)
            }
            is_true = output > value
            break
        case ">=":
            if(output !instanceof Number && output) {
                throw Error(`${output} is not a Number`)
            }
            is_true = output >= value
            break
        case "<":
            if(output !instanceof Number && output) {
                throw Error(`${output} is not a Number`)
            }
            is_true = output < value
            break
        case "<=":
            if(output !instanceof Number && output) {
                throw Error(`${output} is not a Number`)
            }
            is_true = output <= value
            break
        case "!=":
            is_true = output != value
            break
        default:
            throw Error("No valid operation")
    }    

    if(!is_true) {
        throw Error(`ASSERT: ${target}[out: ${output}] IS NOT ${operation} ${value}`)
    }
}


export function log_message(type: string, message: string) {
    const _message = `${type.toUpperCase()}: ${message}`
    switch(type.toLowerCase()) {
        case "info":
            console.info(_message)
            break
        case "error":
            console.error(_message)
            break
        case "warn":
            console.warn(_message)
            break
        case "log":
            console.log(_message)
            break
        case "debug":
            //console.debug(_message)
            break
        default:
            // Assume log
            console.log(_message)
    }
}

export interface Dictionary<T> {
    [key: string]: T;
}

export type TestFn = () => void;

export interface TestSuite {
    tests: TestFn[]
}
