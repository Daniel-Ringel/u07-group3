export function assert(target: unknown, variable: unknown, operation: "==" | ">" | "<" | "!=" | ">=" | "<=", condition: unknown): void {
    let is_true: boolean = false;
    switch(operation) {
        case "==":
            is_true = variable == condition
            break
        case ">":
            if(variable !instanceof Number && variable) {
                throw Error(`${variable} is not a Number`)
            }
            is_true = variable > condition
            break
        case ">=":
            if(variable !instanceof Number && variable) {
                throw Error(`${variable} is not a Number`)
            }
            is_true = variable >= condition
            break
        case "<":
            if(variable !instanceof Number && variable) {
                throw Error(`${variable} is not a Number`)
            }
            is_true = variable < condition
            break
        case "<=":
            if(variable !instanceof Number && variable) {
                throw Error(`${variable} is not a Number`)
            }
            is_true = variable <= condition
            break
        case "!=":
            is_true = variable != condition
            break
        default:
            throw Error("No valid operation")
    }    

    if(!is_true) {
        throw Error(`ASSERT: ${target} NOT ${variable} ${operation} ${condition}`)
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
            console.debug(_message)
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
