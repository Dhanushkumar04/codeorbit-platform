# Execution Tracing Implementation & Language Support

## Python (`sys.settrace`)
- **Supported:** Variable assignments, `if/elif/else` branches, `for`/`while` loops, functions, arguments, return values, recursion, lists/dicts/tuples, `try/except` exceptions, `print()` output.
- **Unsupported / Limitations:** Multi-threaded tracing, C-extension internals, and interactive `input()` prompts during tracing (only pre-supplied `stdin` is supported).

## JavaScript (`acorn` AST Instrumentation + Node.js 22.08.0)
- **Supported:** `let`/`const`/`var` declarations and assignments, `if/else`, `for`/`while` loops, `FunctionDeclaration` calls/returns/recursion, `try/catch/throw` exceptions, arrays/objects, `console.log`/`warn`/`error`.
- **Unsupported / Limitations:** `async`/`await` promises, generators, `class` methods, arrow-function call-stack frames, `for..of`/`for..in` loop headers, and ES `import` statements.
