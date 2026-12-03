# Execution API Reference

## `POST /api/execute`
Executes single-file source code in an isolated Judge0 CE sandbox.

### Request Body (`ExecuteRequestSchema`)
```json
{
  "language": "python",
  "sourceCode": "name = input()\nprint('Hello,', name)",
  "stdin": "Batman",
  "executionOptions": {
    "cpuTimeLimitSec": 5,
    "memoryLimitKb": 128000
  }
}
```

### Response Body (`ExecuteResponseSchema`)
```json
{
  "executionId": "f35ca8f9-9be7-408c-be47-d08ce8661301",
  "language": "python",
  "status": "COMPLETED",
  "statusDescription": "Accepted",
  "stdout": "Hello, Batman\n",
  "stderr": "",
  "compileOutput": "",
  "exitCode": 0,
  "executionTimeMs": 1702,
  "memoryKb": 52060,
  "errorType": "NONE",
  "truncated": false
}
```

### Statuses
`QUEUED` | `RUNNING` | `COMPLETED` | `COMPILATION_ERROR` | `RUNTIME_ERROR` | `TIMEOUT` | `RESOURCE_LIMIT_EXCEEDED` | `CANCELLED` | `INTERNAL_ERROR`

## `GET /api/languages`
Returns the list of 10 enabled languages from `SUPPORTED_LANGUAGES` (`python`, `c`, `cpp`, `java`, `javascript`, `php`, `typescript`, `csharp`, `go`, `rust`).
