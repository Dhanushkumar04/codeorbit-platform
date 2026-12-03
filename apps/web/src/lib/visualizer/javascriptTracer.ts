import * as acorn from 'acorn';
import { MAX_TRACE_EVENTS, VisualizeResponse } from '@codeorbit/shared';
import { executeWithJudge0 } from '@/lib/execution/judge0';
import { enrichTraceEvents, extractTracePayload } from './traceExplain';

interface AstNode {
  type: string;
  start: number;
  end: number;
  loc?: { start: { line: number } };
  body?: AstNode | AstNode[];
  id?: { name: string } | null;
  params?: AstNode[];
  declarations?: { id: AstNode }[];
  consequent?: AstNode;
  alternate?: AstNode | null;
  init?: AstNode | null;
  test?: AstNode | null;
  update?: AstNode | null;
  block?: AstNode;
  handler?: { param?: AstNode | null; body: AstNode } | null;
  finalizer?: AstNode | null;
}

function collectDeclaredNames(node: AstNode | null | undefined, out: Set<string>): void {
  if (!node || typeof node !== 'object') return;
  if (node.type === 'Identifier' && 'name' in node) {
    out.add((node as unknown as { name: string }).name);
    return;
  }
  if (node.type === 'VariableDeclaration' && Array.isArray(node.declarations)) {
    for (const d of node.declarations) collectDeclaredNames(d.id, out);
    return;
  }
  if (node.type === 'FunctionDeclaration' && node.id?.name) {
    out.add(node.id.name);
    return;
  }
  if (node.type === 'ArrayPattern' && 'elements' in node) {
    const els = (node as unknown as { elements: (AstNode | null)[] }).elements;
    for (const el of els) collectDeclaredNames(el, out);
    return;
  }
  if (node.type === 'ObjectPattern' && 'properties' in node) {
    const props = (node as unknown as { properties: { value?: AstNode; argument?: AstNode }[] }).properties;
    for (const p of props) collectDeclaredNames(p.value || p.argument, out);
  }
}

export function instrumentJavaScript(sourceCode: string): {
  instrumented: string;
  syntaxError?: { line: number; message: string };
} {
  let ast: AstNode;
  try {
    ast = acorn.parse(sourceCode, {
      ecmaVersion: 2022,
      locations: true,
    }) as unknown as AstNode;
  } catch (err) {
    const e = err as { loc?: { line: number }; message?: string };
    return {
      instrumented: '',
      syntaxError: {
        line: e.loc?.line ?? 1,
        message: e.message || 'SyntaxError in JavaScript source',
      },
    };
  }

  const topNames = new Set<string>();
  if (Array.isArray(ast.body)) {
    for (const stmt of ast.body) collectDeclaredNames(stmt, topNames);
  }

  function snapshotExpr(names: Set<string>): string {
    if (names.size === 0) return '{}';
    const parts = Array.from(names).map(
      (n) => `${JSON.stringify(n)}: (typeof ${n} !== "undefined" ? ${n} : undefined)`
    );
    return `{ ${parts.join(', ')} }`;
  }

  function emitStmt(node: AstNode, scopeNames: Set<string>): string {
    const line = node.loc?.start.line ?? 1;
    const raw = sourceCode.slice(node.start, node.end);

    if (node.type === 'FunctionDeclaration' && node.id?.name && node.body && !Array.isArray(node.body)) {
      const fnName = node.id.name;
      const fnNames = new Set(scopeNames);
      const paramNames: string[] = [];
      for (const p of node.params ?? []) {
        const before = fnNames.size;
        collectDeclaredNames(p, fnNames);
        if (fnNames.size > before && 'name' in p) {
          paramNames.push((p as unknown as { name: string }).name);
        }
      }
      const fnBodyArr = Array.isArray(node.body.body) ? node.body.body : [];
      for (const s of fnBodyArr) collectDeclaredNames(s, fnNames);
      const paramsSrc = (node.params ?? [])
        .map((p) => sourceCode.slice(p.start, p.end))
        .join(', ');
      const argsObj = `{ ${paramNames.map((p) => `${JSON.stringify(p)}: ${p}`).join(', ')} }`;
      const bodyStmts = fnBodyArr.map((s) => emitStmt(s, fnNames)).join('\n');

      return `function ${fnName}(${paramsSrc}) {
  __enter(${JSON.stringify(fnName)}, ${line}, ${argsObj});
  try {
    ${bodyStmts}
    __exit(${JSON.stringify(fnName)}, ${line}, undefined, () => (${snapshotExpr(fnNames)}));
  } catch (__err) {
    __exc(${line}, __err, () => (${snapshotExpr(fnNames)}));
    __pop();
    throw __err;
  }
}`;
    }

    if (node.type === 'ReturnStatement') {
      const arg = (node as unknown as { argument?: AstNode | null }).argument;
      if (!arg) {
        return `{ __exit(__curFn(), ${line}, undefined, () => (${snapshotExpr(scopeNames)})); return; }`;
      }
      const argSrc = sourceCode.slice(arg.start, arg.end);
      return `{ const __ret = (${argSrc}); __exit(__curFn(), ${line}, __ret, () => (${snapshotExpr(scopeNames)})); return __ret; }`;
    }

    if (node.type === 'IfStatement') {
      const testSrc = node.test ? sourceCode.slice(node.test.start, node.test.end) : 'false';
      const cons = node.consequent ? emitBlockOrStmt(node.consequent, scopeNames) : '{}';
      const alt = node.alternate ? ` else ${emitBlockOrStmt(node.alternate, scopeNames)}` : '';
      return `__step(${line}, "line", () => (${snapshotExpr(scopeNames)}));\nif (${testSrc}) ${cons}${alt}`;
    }

    if (node.type === 'ForStatement') {
      const loopNames = new Set(scopeNames);
      if (node.init) collectDeclaredNames(node.init, loopNames);
      const initSrc = node.init ? sourceCode.slice(node.init.start, node.init.end).replace(/;$/, '') : '';
      const testSrc = node.test ? sourceCode.slice(node.test.start, node.test.end) : '';
      const updSrc = node.update ? sourceCode.slice(node.update.start, node.update.end) : '';
      const bodySrc =
        node.body && !Array.isArray(node.body)
          ? emitInnerBlock(node.body, loopNames, line, 'loop_iteration')
          : '';
      return `for (${initSrc}; ${testSrc}; ${updSrc}) {\n${bodySrc}\n}`;
    }

    if (node.type === 'WhileStatement') {
      const testSrc = node.test ? sourceCode.slice(node.test.start, node.test.end) : 'false';
      const bodySrc =
        node.body && !Array.isArray(node.body)
          ? emitInnerBlock(node.body, scopeNames, line, 'loop_iteration')
          : '';
      return `while (${testSrc}) {\n${bodySrc}\n}`;
    }

    if (node.type === 'TryStatement') {
      const tryBody = node.block ? emitBlockOrStmt(node.block, scopeNames) : '{}';
      let catchClause = '';
      if (node.handler) {
        const catchNames = new Set(scopeNames);
        const paramName =
          node.handler.param && 'name' in node.handler.param
            ? (node.handler.param as unknown as { name: string }).name
            : '__e';
        catchNames.add(paramName);
        const catchBody = emitBlockOrStmt(node.handler.body, catchNames);
        catchClause = ` catch (${paramName}) ${catchBody}`;
      }
      const finClause = node.finalizer
        ? ` finally ${emitBlockOrStmt(node.finalizer, scopeNames)}`
        : '';
      return `try ${tryBody}${catchClause}${finClause}`;
    }

    if (node.type === 'BlockStatement' && Array.isArray(node.body)) {
      const blockNames = new Set(scopeNames);
      for (const s of node.body) collectDeclaredNames(s, blockNames);
      return `{\n${node.body.map((s) => emitStmt(s, blockNames)).join('\n')}\n}`;
    }

    // Standard statement: execute then record trace step with updated scope variables
    return `${raw}\n__step(${line}, "line", () => (${snapshotExpr(scopeNames)}));`;
  }

  function emitBlockOrStmt(node: AstNode, scopeNames: Set<string>): string {
    if (node.type === 'BlockStatement' && Array.isArray(node.body)) {
      const inner = new Set(scopeNames);
      for (const s of node.body) collectDeclaredNames(s, inner);
      return `{\n${node.body.map((s) => emitStmt(s, inner)).join('\n')}\n}`;
    }
    return `{\n${emitStmt(node, scopeNames)}\n}`;
  }

  function emitInnerBlock(
    node: AstNode,
    scopeNames: Set<string>,
    headerLine: number,
    headerType: string
  ): string {
    const inner = new Set(scopeNames);
    if (node.type === 'BlockStatement' && Array.isArray(node.body)) {
      for (const s of node.body) collectDeclaredNames(s, inner);
      return `__step(${headerLine}, "${headerType}", () => (${snapshotExpr(inner)}));\n${node.body.map((s) => emitStmt(s, inner)).join('\n')}`;
    }
    return `__step(${headerLine}, "${headerType}", () => (${snapshotExpr(inner)}));\n${emitStmt(node, inner)}`;
  }

  const transformedBody = Array.isArray(ast.body)
    ? ast.body.map((s) => emitStmt(s, topNames)).join('\n')
    : '';

  const harness = `
const __MAX_EVENTS = ${MAX_TRACE_EVENTS};
const __events = [];
let __truncated = false;
let __outBuf = "";
const __stack = [];
const __origLog = console.log;
const __origWarn = console.warn;
const __origError = console.error;

function __fmt(v) {
  if (typeof v === "string") return JSON.stringify(v);
  if (v === undefined) return "undefined";
  if (v === null) return "null";
  if (typeof v === "function") return "[Function]";
  try {
    const s = JSON.stringify(v);
    return s.length > 120 ? s.slice(0, 120) + "..." : s;
  } catch {
    return String(v);
  }
}

function __typeOf(v) {
  if (v === null) return "null";
  if (Array.isArray(v)) return "Array";
  return typeof v;
}

function __toVars(obj, scope) {
  const res = [];
  if (!obj) return res;
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || typeof v === "function") continue;
    res.push({ name: k, value: __fmt(v), type: __typeOf(v), scope });
  }
  return res;
}

function __curFn() {
  return __stack.length > 0 ? __stack[__stack.length - 1].functionName : "<module>";
}

function __cloneStack() {
  return __stack.map((f, i) => ({
    functionName: f.functionName,
    line: f.line,
    depth: i,
    parentFunction: i > 0 ? __stack[i - 1].functionName : null,
    args: f.args,
  }));
}

function __pushEvent(ev) {
  if (__events.length >= __MAX_EVENTS) {
    __truncated = true;
    throw new Error("__CODEORBIT_TRACE_LIMIT__");
  }
  __events.push({ index: __events.length, ...ev });
}

function __step(line, eventType, getVars) {
  let vars = [];
  try { vars = __toVars(getVars(), __curFn()); } catch {}
  __pushEvent({
    line,
    eventType,
    scope: __curFn(),
    variables: vars,
    callStack: __cloneStack(),
    output: __outBuf.slice(0, 8192),
  });
}

function __enter(fnName, line, argsObj) {
  const formattedArgs = {};
  for (const [k, v] of Object.entries(argsObj || {})) {
    formattedArgs[k] = __fmt(v);
  }
  __stack.push({ functionName: fnName, line, args: formattedArgs });
  __pushEvent({
    line,
    eventType: "function_call",
    scope: fnName,
    variables: __toVars(argsObj, fnName),
    callStack: __cloneStack(),
    output: __outBuf.slice(0, 8192),
  });
}

function __exit(fnName, line, retVal, getVars) {
  let vars = [];
  try { vars = __toVars(getVars(), fnName); } catch {}
  __pushEvent({
    line,
    eventType: "function_return",
    scope: fnName,
    variables: vars,
    callStack: __cloneStack(),
    output: __outBuf.slice(0, 8192),
    returnValue: __fmt(retVal),
  });
  __stack.pop();
}

function __pop() { if (__stack.length > 0) __stack.pop(); }

function __exc(line, err, getVars) {
  let vars = [];
  try { vars = __toVars(getVars(), __curFn()); } catch {}
  __pushEvent({
    line,
    eventType: "exception",
    scope: __curFn(),
    variables: vars,
    callStack: __cloneStack(),
    output: __outBuf.slice(0, 8192),
    error: err && err.message ? err.name + ": " + err.message : String(err),
  });
}

const __capture = (...args) => {
  __outBuf += args.map((a) => (typeof a === "string" ? a : __fmt(a))).join(" ") + "\\n";
};
console.log = __capture;
console.warn = __capture;
console.error = __capture;

let __status = "COMPLETED";
try {
${transformedBody}
} catch (__topErr) {
  if (!(__topErr && __topErr.message === "__CODEORBIT_TRACE_LIMIT__")) {
    __status = "RUNTIME_ERROR";
    __events.push({
      index: __events.length,
      line: __events.length > 0 ? __events[__events.length - 1].line : 1,
      eventType: "exception",
      scope: __curFn(),
      variables: __events.length > 0 ? __events[__events.length - 1].variables : [],
      callStack: __cloneStack(),
      output: __outBuf.slice(0, 8192),
      error: __topErr && __topErr.message ? __topErr.name + ": " + __topErr.message : String(__topErr),
    });
  }
} finally {
  console.log = __origLog;
  console.warn = __origWarn;
  console.error = __origError;
  if (__events.length < __MAX_EVENTS) {
    const last = __events[__events.length - 1];
    __events.push({
      index: __events.length,
      line: last ? last.line : 1,
      eventType: "program_end",
      scope: "<module>",
      variables: last ? last.variables : [],
      callStack: [],
      output: __outBuf.slice(0, 8192),
    });
  }
}

__origLog("__CODEORBIT_TRACE_START__");
__origLog(JSON.stringify({
  status: __status,
  events: __events,
  truncated: __truncated,
  userStdout: __outBuf.slice(0, 8192),
}));
__origLog("__CODEORBIT_TRACE_END__");
`;

  return { instrumented: harness };
}

export async function traceJavaScript(
  sourceCode: string,
  stdin: string,
  signal?: AbortSignal
): Promise<VisualizeResponse> {
  const { instrumented, syntaxError } = instrumentJavaScript(sourceCode);
  if (syntaxError) {
    const events = enrichTraceEvents(
      [
        {
          index: 0,
          line: syntaxError.line,
          eventType: 'exception',
          scope: '<module>',
          variables: [],
          callStack: [],
          output: '',
          error: syntaxError.message,
        },
      ],
      sourceCode
    );
    return {
      language: 'javascript',
      status: 'SYNTAX_ERROR',
      events,
      totalEvents: events.length,
      truncated: false,
      stdout: '',
      stderr: syntaxError.message,
      executionTimeMs: 0,
    };
  }

  const execRes = await executeWithJudge0(
    { language: 'javascript', sourceCode: instrumented, stdin },
    signal
  );

  if (execRes.status === 'TIMEOUT') {
    return {
      language: 'javascript',
      status: 'TIMEOUT',
      events: [],
      totalEvents: 0,
      truncated: false,
      stdout: '',
      stderr: 'Execution timed out.',
      executionTimeMs: execRes.executionTimeMs,
    };
  }

  const extracted = extractTracePayload(execRes.stdout) as
    | (ReturnType<typeof extractTracePayload> & { status?: string })
    | null;

  if (!extracted) {
    return {
      language: 'javascript',
      status: 'INTERNAL_ERROR',
      events: [],
      totalEvents: 0,
      truncated: false,
      stdout: execRes.stdout,
      stderr: execRes.stderr || 'Failed to parse JavaScript execution trace.',
      executionTimeMs: execRes.executionTimeMs,
    };
  }

  const enriched = enrichTraceEvents(extracted.events, sourceCode);
  return {
    language: 'javascript',
    status: extracted.status === 'RUNTIME_ERROR' ? 'RUNTIME_ERROR' : 'COMPLETED',
    events: enriched,
    totalEvents: enriched.length,
    truncated: extracted.truncated,
    stdout: extracted.userStdout,
    stderr: execRes.stderr,
    executionTimeMs: execRes.executionTimeMs,
  };
}
