import nerdamer from 'nerdamer';
import * as math from 'mathjs';
import type { AngleUnit, NumberFormat, VariableMap } from '../types/calculator';

export interface EvalOptions {
  angleUnit: AngleUnit;
  numberFormat: NumberFormat;
  fixDigits: number;
  ans: string;
  preAns: string;
  variables: VariableMap;
}

export interface EvalResult {
  exactResult: string;
  decimalResult: string;
  latex?: string;
  isError?: boolean;
  assignedVar?: { name: string; value: string };
}

const ANGLE_FACTORS: Record<AngleUnit, number> = {
  DEG: Math.PI / 180,
  RAD: 1,
  GRAD: Math.PI / 200,
};

function toRadians(val: number, unit: AngleUnit): number {
  return val * ANGLE_FACTORS[unit];
}

function fromRadians(rad: number, unit: AngleUnit): number {
  return rad / ANGLE_FACTORS[unit];
}

// Physical constants available in expressions
export const BUILTIN_CONSTANTS: Record<string, number> = {
  pi: Math.PI,
  π: Math.PI,
  e: Math.E,
  c0: 299792458,
  h0: 6.62607015e-34,
  G0: 6.6743e-11,
  NA: 6.02214076e23,
  kB: 1.380649e-23,
  R_gas: 8.314462618,
  g0: 9.80665,
  qe: 1.602176634e-19,
  me: 9.1093837015e-31,
  mp: 1.67262192369e-27,
  eps0: 8.8541878128e-12,
  mu0: 1.25663706212e-6,
  phi: (1 + Math.sqrt(5)) / 2,
};

/**
 * Format a numeric value according to NORM-11 / FIX / SCI rules.
 */
export function formatNumber(
  num: number,
  format: NumberFormat = 'NORM',
  fixDigits = 4
): string {
  if (!Number.isFinite(num)) {
    if (Number.isNaN(num)) return 'NaN';
    return num > 0 ? '∞' : '−∞';
  }
  if (Math.abs(num) < 1e-14) num = 0;

  if (format === 'FIX') {
    return num.toFixed(Math.max(0, Math.min(10, fixDigits)));
  }
  if (format === 'SCI') {
    return num.toExponential(Math.max(1, Math.min(10, fixDigits))).replace('e+', '×10^').replace('e', '×10^');
  }

  // NORM-11: up to 11 significant digits, exponential for extreme magnitudes
  const abs = Math.abs(num);
  if (abs !== 0 && (abs >= 1e11 || abs < 1e-9)) {
    const expStr = num.toPrecision(10);
    const [mantissa, exp] = expStr.split('e');
    if (exp !== undefined) {
      const cleanMantissa = mantissa.replace(/\.?0+$/, '');
      const cleanExp = parseInt(exp, 10);
      return `${cleanMantissa}×10^${cleanExp}`;
    }
  }
  const rounded = Number(num.toPrecision(11));
  return String(rounded);
}

/**
 * Format a number in engineering notation (power of 10 is a multiple of 3).
 */
export function formatEngineering(valStr: string): string {
  const cleaned = valStr.replace(/×10\^/g, 'e').replace(/−/g, '-');
  const num = Number(cleaned);
  if (!Number.isFinite(num)) return valStr;
  if (num === 0) return '0×10^0';
  const exp = Math.floor(Math.log10(Math.abs(num)) / 3) * 3;
  const mantissa = Number((num / Math.pow(10, exp)).toPrecision(10));
  return `${mantissa}×10^${exp}`;
}

/**
 * Format decimal degrees to DMS (degrees, minutes, seconds) string.
 */
export function formatDMS(degVal: number): string {
  const sign = degVal < 0 ? '−' : '';
  const abs = Math.abs(degVal);
  const d = Math.floor(abs);
  const minFloat = (abs - d) * 60;
  const m = Math.floor(minFloat);
  const s = Number(((minFloat - m) * 60).toFixed(4));
  return `${sign}${d}°${m}'${s}"`;
}

/**
 * Try converting a decimal into a clean rational fraction string (for S<=>D).
 */
export function toFractionString(val: number): string | null {
  if (!Number.isFinite(val) || Number.isInteger(val)) return null;
  try {
    const frac = math.fraction(val);
    if (frac.d <= 100000 && frac.d > 1) {
      const sign = frac.s < 0n ? '-' : '';
      return `${sign}${frac.n}/${frac.d}`;
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Convert calculator display notation into standard mathjs / nerdamer expression syntax.
 */
export function normalizeExpression(
  raw: string,
  options: Pick<EvalOptions, 'ans' | 'preAns' | 'variables'>
): string {
  let expr = raw.trim();
  if (!expr) return '';

  // Handle substitution operator `/.` -> `sub(expr, var, val)` e.g. `x^2+1 /. x->3`
  const subMatch = expr.match(/^(.+?)\s*\/\.\s*([a-zA-Z]\w*)\s*(?:->|→|=)\s*(.+)$/);
  if (subMatch) {
    const [, body, v, val] = subMatch;
    expr = `sub(${body}, ${v}, ${val})`;
  }

  // Normalize DMS literals like 45°30'15" or 45°30'
  expr = expr.replace(
    /(\d+(?:\.\d+)?)°(\d+(?:\.\d+)?)'(?:(\d+(?:\.\d+)?)"?)?/g,
    (_, d, m, s) => `(${d} + ${m}/60 + ${s || 0}/3600)`
  );

  // Replace visual operators and symbols
  expr = expr
    .replace(/×10\^/g, '*10^')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/π/g, 'pi')
    .replace(/∞/g, 'Infinity')
    .replace(/≠/g, '!=')
    .replace(/≤/g, '<=')
    .replace(/≥/g, '>=')
    .replace(/¬/g, '!')
    .replace(/•/g, '*')
    .replace(/³√\(/g, 'cbrt(')
    .replace(/√\(/g, 'sqrt(')
    .replace(/√(\d+(?:\.\d+)?|[a-zA-Z])/g, 'sqrt($1)')
    .replace(/(\d+(?:\.\d+)?|\))%/g, '($1/100)');

  // Mixed fraction syntax `a_b/c` or `a⌟b⌟c`
  expr = expr.replace(/(\d+)⌟(\d+)⌟(\d+)/g, '($1+$2/$3)').replace(/(\d+)⌟(\d+)/g, '($1/$2)');

  // Function names from calculator labels (allow leading digit like `2Sin(30)` or `2Log(100)`)
  expr = expr
    .replace(/(?<![a-zA-Z_])Sin⁻¹\(/g, 'asin(')
    .replace(/(?<![a-zA-Z_])Cos⁻¹\(/g, 'acos(')
    .replace(/(?<![a-zA-Z_])Tan⁻¹\(/g, 'atan(')
    .replace(/(?<![a-zA-Z_])Cot⁻¹\(/g, 'acot(')
    .replace(/(?<![a-zA-Z_])Sinh⁻¹\(/g, 'asinh(')
    .replace(/(?<![a-zA-Z_])Cosh⁻¹\(/g, 'acosh(')
    .replace(/(?<![a-zA-Z_])Tanh⁻¹\(/g, 'atanh(')
    .replace(/(?<![a-zA-Z_])Sin\(/g, 'sin(')
    .replace(/(?<![a-zA-Z_])Cos\(/g, 'cos(')
    .replace(/(?<![a-zA-Z_])Tan\(/g, 'tan(')
    .replace(/(?<![a-zA-Z_])Cot\(/g, 'cot(')
    .replace(/(?<![a-zA-Z_])Sinh\(/g, 'sinh(')
    .replace(/(?<![a-zA-Z_])Cosh\(/g, 'cosh(')
    .replace(/(?<![a-zA-Z_])Tanh\(/g, 'tanh(')
    .replace(/(?<![a-zA-Z_])Ln\(/g, 'log(')
    .replace(/(?<![a-zA-Z_])Log\(/g, 'log10(')
    .replace(/(?<![a-zA-Z_])logBase\(/g, 'logBase(')
    .replace(/(?<![a-zA-Z_])Det\(/g, 'det(')
    .replace(/(?<![a-zA-Z_])Transpose\(/g, 'transpose(')
    .replace(/(?<![a-zA-Z_])Trace\(/g, 'trace(')
    .replace(/(?<![a-zA-Z_])Rank\(/g, 'rank(')
    .replace(/(?<![a-zA-Z_])RowReduce\(/g, 'rref(')
    .replace(/(?<![a-zA-Z_])EiValues\(/g, 'eigvals(')
    .replace(/(?<![a-zA-Z_])EiVectors\(/g, 'eigvecs(')
    .replace(/(?<![a-zA-Z_])Cross\(/g, 'cross(')
    .replace(/(?<![a-zA-Z_])Dot\(/g, 'dot(')
    .replace(/(?<![a-zA-Z_])Ceil\(/g, 'ceil(')
    .replace(/(?<![a-zA-Z_])Floor\(/g, 'floor(')
    .replace(/(?<![a-zA-Z_])Abs\(/g, 'abs(')
    .replace(/(?<![a-zA-Z_])GCD\(/g, 'gcd(')
    .replace(/(?<![a-zA-Z_])LCM\(/g, 'lcm(')
    .replace(/(?<![a-zA-Z_])Pol\(/g, 'pol(')
    .replace(/(?<![a-zA-Z_])Rec\(/g, 'rec(')
    .replace(/(?<![a-zA-Z_])FACTOR\(/g, 'factor(')
    .replace(/(?<![a-zA-Z_])EXPAND\(/g, 'expand(')
    .replace(/(?<![a-zA-Z_])SIMPLY\(/g, 'simplify(')
    .replace(/(?<![a-zA-Z_])SOLVE\(/g, 'solve(')
    .replace(/(?<![a-zA-Z_])Limit\(/g, 'limit(')
    .replace(/(?<![a-zA-Z_])d\/dx\(/g, 'diff(')
    .replace(/∫\(/g, 'integrate(')
    .replace(/(?<![a-zA-Z_])Sum\(/g, 'sum(')
    .replace(/(?<![a-zA-Z_])Prod\(/g, 'prod(')
    .replace(/(?<![a-zA-Z_])Mod\(/g, 'mod(');

  const normalizeSub = (s: string) =>
    s
      .replace(/×10\^/g, '*10^')
      .replace(/×/g, '*')
      .replace(/÷/g, '/')
      .replace(/−/g, '-');

  // Replace Ans and PreAns
  const safeAns = options.ans ? `(${normalizeSub(options.ans)})` : '0';
  const safePreAns = options.preAns ? `(${normalizeSub(options.preAns)})` : '0';
  expr = expr.replace(/\bPreAns\b/g, safePreAns).replace(/\bAns\b/g, safeAns);

  return expr;
}

/**
 * Add implicit multiplication for user convenience (e.g. `2x`, `3(x+1)`, `(x+1)(x-1)`, `2pi`, `2sin(x)`).
 * Uses a leading word boundary so digits inside identifiers like `log10(100)` or `c0` are untouched.
 */
export function addImplicitMultiplication(expr: string): string {
  return expr
    // standalone number followed by letter or `(` (avoiding scientific notation 1e-5 / 1E5)
    .replace(/\b(\d+(?:\.\d+)?)(?=[a-zA-Z(])/g, (num, _g, offset, str) => {
      const next = str[offset + num.length];
      const after = str[offset + num.length + 1];
      if ((next === 'e' || next === 'E') && after && /[+\-\d]/.test(after)) {
        return num;
      }
      return `${num}*`;
    })
    // `)` followed by `(` or number or letter
    .replace(/\)(?=[a-zA-Z0-9(])/g, ')*')
    // `]` followed by `[` or `(` or number or letter
    .replace(/\](?=[a-zA-Z0-9(\[])/g, ']*');
}

function isSymbolicFunctionCall(expr: string): boolean {
  return /\b(factor|expand|simplify|diff|integrate|limit|solve|solveSystem|partfrac|pfactor|laplace|ilt|sub|rref|rank|trace|eigvals|eigvecs|det|transpose|inv|cross|dot|sum|prod)\s*\(/.test(
    expr
  );
}

function containsFreeVariables(expr: string, variables: VariableMap): boolean {
  // Strip known function names, constants, and assigned variables
  const stripped = expr
    .replace(
      /\b(sin|cos|tan|cot|sec|csc|asin|acos|atan|acot|sinh|cosh|tanh|asinh|acosh|atanh|sqrt|cbrt|root|abs|log|log10|logBase|ln|exp|ceil|floor|round|sign|mod|gcd|lcm|nPr|nCr|pol|rec|factor|expand|simplify|diff|integrate|limit|solve|partfrac|pfactor|laplace|sub|det|transpose|inv|trace|rank|rref|eigvals|eigvecs|cross|dot|mean|median|std|variance|min|max|gamma|erf|rand|randInt|sum|prod|pi|e|i|Infinity|NaN|true|false|and|or|xor|True|False|c0|h0|G0|NA|kB|R_gas|g0|qe|me|mp|eps0|mu0|phi)\b/g,
      ' '
    )
    .replace(/\b\d+(?:\.\d+)?(?:e[+-]?\d+)?\b/gi, ' ');

  const tokens = stripped.match(/[a-zA-Z_]\w*/g) || [];
  return tokens.some((t) => !(t in variables));
}

function buildMathScope(angleUnit: AngleUnit, variables: VariableMap): Record<string, unknown> {
  const scope: Record<string, unknown> = {
    ...BUILTIN_CONSTANTS,
    sin: (x: number | math.Complex) =>
      typeof x === 'number' ? Math.sin(toRadians(x, angleUnit)) : math.sin(x),
    cos: (x: number | math.Complex) =>
      typeof x === 'number' ? Math.cos(toRadians(x, angleUnit)) : math.cos(x),
    tan: (x: number | math.Complex) =>
      typeof x === 'number' ? Math.tan(toRadians(x, angleUnit)) : math.tan(x),
    cot: (x: number) => 1 / Math.tan(toRadians(x, angleUnit)),
    asin: (x: number) => fromRadians(Math.asin(x), angleUnit),
    acos: (x: number) => fromRadians(Math.acos(x), angleUnit),
    atan: (x: number) => fromRadians(Math.atan(x), angleUnit),
    acot: (x: number) => fromRadians(Math.atan(1 / x), angleUnit),
    log10: (x: number) => Math.log10(x),
    log: (x: number | math.Complex) =>
      typeof x === 'number' ? Math.log(x) : math.log(x),
    logBase: (base: number, val: number) => Math.log(val) / Math.log(base),
    root: (val: number, n: number) => Math.pow(val, 1 / n),
    nPr: (n: number, r: number) => math.permutations(n, r),
    nCr: (n: number, r: number) => math.combinations(n, r),
    pol: (x: number, y: number) => {
      const r = Math.hypot(x, y);
      const theta = fromRadians(Math.atan2(y, x), angleUnit);
      return `r=${formatNumber(r)}, θ=${formatNumber(theta)}°`;
    },
    rec: (r: number, theta: number) => {
      const rad = toRadians(theta, angleUnit);
      const x = r * Math.cos(rad);
      const y = r * Math.sin(rad);
      return `x=${formatNumber(x)}, y=${formatNumber(y)}`;
    },
    randInt: (min: number, max: number) =>
      Math.floor(Math.random() * (max - min + 1)) + min,
    rand: () => Math.random(),
  };

  for (const [k, v] of Object.entries(variables)) {
    const num = Number(v);
    if (!Number.isNaN(num)) {
      scope[k] = num;
    } else {
      try {
        scope[k] = math.evaluate(v, scope);
      } catch {
        // skip non-numeric variable
      }
    }
  }
  return scope;
}

/**
 * Evaluate a `sum(expr, var, start, end)` or `prod(expr, var, start, end)` numerically.
 */
function evalSeries(
  kind: 'sum' | 'prod',
  argsStr: string,
  scope: Record<string, unknown>
): number | null {
  const parts = splitTopLevelArgs(argsStr);
  if (parts.length !== 4) return null;
  const [body, varNameRaw, startExpr, endExpr] = parts;
  const varName = varNameRaw.trim();
  const start = Math.round(Number(math.evaluate(startExpr, scope)));
  const end = Math.round(Number(math.evaluate(endExpr, scope)));
  if (!Number.isFinite(start) || !Number.isFinite(end) || end - start > 10000) {
    return null;
  }
  let acc = kind === 'sum' ? 0 : 1;
  const compiled = math.compile(body);
  for (let idx = start; idx <= end; idx++) {
    const val = Number(compiled.evaluate({ ...scope, [varName]: idx }));
    if (kind === 'sum') acc += val;
    else acc *= val;
  }
  return acc;
}

function splitTopLevelArgs(str: string): string[] {
  const args: string[] = [];
  let depth = 0;
  let current = '';
  for (const ch of str) {
    if (ch === '(' || ch === '[' || ch === '{') depth++;
    else if (ch === ')' || ch === ']' || ch === '}') depth--;
    if (ch === ',' && depth === 0) {
      args.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.trim()) args.push(current.trim());
  return args;
}

/**
 * Convert `[[1,2],[3,4]]` math syntax into Nerdamer `matrix([1,2],[3,4])` if needed.
 */
function toNerdamerMatrixSyntax(expr: string): string {
  // Replace [[...],[...]] with matrix([...],[...])
  return expr.replace(/\[\s*(\[[^\]]+\](?:\s*,\s*\[[^\]]+\])*)\s*\]/g, 'matrix($1)');
}

function formatMatrixArray(val: unknown): string | null {
  if (val && typeof val === 'object' && 'isMatrix' in val && (val as { isMatrix: boolean }).isMatrix) {
    const arr = (val as unknown as math.Matrix).toArray();
    return JSON.stringify(arr);
  }
  if (Array.isArray(val)) {
    return JSON.stringify(val);
  }
  return null;
}

/**
 * Main expression evaluator combining Nerdamer CAS + Math.js numeric evaluation.
 */
export function evaluateExpression(rawExpr: string, options: EvalOptions): EvalResult {
  const trimmed = rawExpr.trim();
  if (!trimmed) {
    return { exactResult: '', decimalResult: '' };
  }

  // Variable assignment `a := 5` or `f(x) := x^2`
  const assignMatch = trimmed.match(/^([a-zA-Z]\w*(?:\([^)]+\))?)\s*:=\s*(.+)$/);
  if (assignMatch) {
    const [, lhs, rhsRaw] = assignMatch;
    if (lhs.includes('(')) {
      // Function definition in Nerdamer
      try {
        const res = nerdamer(`${lhs}:=${addImplicitMultiplication(normalizeExpression(rhsRaw, options))}`);
        return {
          exactResult: `${lhs} = ${rhsRaw}`,
          decimalResult: res.text(),
          assignedVar: { name: lhs, value: rhsRaw },
        };
      } catch (err) {
        return {
          exactResult: err instanceof Error ? err.message : 'Syntax Error',
          decimalResult: 'Error',
          isError: true,
        };
      }
    }
    const evaluated = evaluateExpression(rhsRaw, options);
    if (evaluated.isError) return evaluated;
    return {
      exactResult: `${lhs} = ${evaluated.exactResult}`,
      decimalResult: evaluated.decimalResult,
      assignedVar: { name: lhs, value: evaluated.decimalResult || evaluated.exactResult },
    };
  }

  const normalized = normalizeExpression(trimmed, options);
  const expr = addImplicitMultiplication(normalized);
  const scope = buildMathScope(options.angleUnit, options.variables);

  // Handle Sum(...) / Prod(...)
  const seriesMatch = expr.match(/^(sum|prod)\((.+)\)$/i);
  if (seriesMatch) {
    const kind = seriesMatch[1].toLowerCase() as 'sum' | 'prod';
    const val = evalSeries(kind, seriesMatch[2], scope);
    if (val !== null) {
      const formatted = formatNumber(val, options.numberFormat, options.fixDigits);
      return {
        exactResult: toFractionString(val) ?? formatted,
        decimalResult: formatted,
      };
    }
  }

  // Handle RREF, Rank, Eigenvalues, Eigenvectors, Trace via mathjs / linear algebra helpers
  const laMatch = expr.match(/^(rref|rank|trace|eigvals|eigvecs|inv|det|transpose)\((.+)\)$/);
  if (laMatch) {
    try {
      const [, fn, argStr] = laMatch;
      const evaluatedArg = math.evaluate(argStr, scope);
      const arr: number[][] =
        evaluatedArg && typeof evaluatedArg === 'object' && 'toArray' in evaluatedArg
          ? (evaluatedArg as math.Matrix).toArray() as number[][]
          : (evaluatedArg as number[][]);

      if (fn === 'det') {
        const d = math.det(arr);
        const f = formatNumber(Number(d), options.numberFormat, options.fixDigits);
        return { exactResult: toFractionString(Number(d)) ?? f, decimalResult: f };
      }
      if (fn === 'transpose') {
        const t = formatMatrixArray(math.transpose(arr)) ?? String(arr);
        return { exactResult: t, decimalResult: t };
      }
      if (fn === 'inv') {
        const invMat = math.inv(arr);
        const s = formatMatrixArray(invMat) ?? String(invMat);
        return { exactResult: s, decimalResult: s };
      }
      if (fn === 'trace') {
        const tr = math.trace(arr);
        const f = formatNumber(Number(tr), options.numberFormat, options.fixDigits);
        return { exactResult: f, decimalResult: f };
      }
      if (fn === 'rank') {
        const r = computeMatrixRank(arr);
        return { exactResult: String(r), decimalResult: String(r) };
      }
      if (fn === 'rref') {
        const rrefMat = computeRREF(arr);
        const s = JSON.stringify(rrefMat);
        return { exactResult: s, decimalResult: s };
      }
      if (fn === 'eigvals') {
        const eigs = math.eigs(arr);
        const vals = (eigs.values as math.MathCollection).valueOf() as number[];
        const formatted = `{${vals.map((v) => formatNumber(Number(v), options.numberFormat, options.fixDigits)).join(', ')}}`;
        return { exactResult: formatted, decimalResult: formatted };
      }
      if (fn === 'eigvecs') {
        const eigs = math.eigs(arr);
        const vecs = eigs.eigenvectors.map((ev) => ev.vector);
        const s = JSON.stringify(vecs);
        return { exactResult: s, decimalResult: s };
      }
    } catch (err) {
      return {
        exactResult: err instanceof Error ? err.message : 'Matrix Error',
        decimalResult: 'Error',
        isError: true,
      };
    }
  }

  // Handle `solve(...)` or top-level equations `lhs = rhs` (excluding `==`, `<=`, `>=`, `!=`)
  const hasSingleEquals = /(^|[^<>!=])=([^=]|$)/.test(expr) && !isSymbolicFunctionCall(expr);
  if (hasSingleEquals) {
    try {
      // Detect variable to solve for (default x, or first letter found)
      const vars = expr.match(/[a-zA-Z]\w*/g)?.filter(
        (v) => !['sin', 'cos', 'tan', 'log', 'ln', 'exp', 'sqrt', 'pi', 'e', 'i'].includes(v)
      );
      const targetVar = vars?.includes('x') ? 'x' : vars?.[0] ?? 'x';
      const sol = nerdamer.solve(expr, targetVar);
      const text = sol.text();
      let evalText = text;
      try {
        if (typeof sol.evaluate === 'function') {
          evalText = sol.evaluate().text();
        }
      } catch {
        evalText = text;
      }
      return {
        exactResult: `${targetVar} ∈ ${text}`,
        decimalResult: evalText,
        latex:
          'toTeX' in sol && typeof (sol as unknown as { toTeX?: () => string }).toTeX === 'function'
            ? (sol as unknown as { toTeX: () => string }).toTeX()
            : undefined,
      };
    } catch {
      // Fallback: boolean comparison with mathjs
      try {
        const boolExpr = expr.replace(/([^<>!=])=([^=])/g, '$1==$2');
        const res = math.evaluate(boolExpr, scope);
        const label = res ? 'True' : 'False';
        return { exactResult: label, decimalResult: label };
      } catch (err) {
        return {
          exactResult: err instanceof Error ? err.message : 'Solve Error',
          decimalResult: 'Error',
          isError: true,
        };
      }
    }
  }

  // Symbolic CAS call or expression with free variables -> Nerdamer first
  if (isSymbolicFunctionCall(expr) || containsFreeVariables(expr, options.variables)) {
    try {
      // Handle definite integral integrate(fn, var, a, b)
      const defIntMatch = expr.match(/^integrate\((.+)\)$/);
      if (defIntMatch) {
        const args = splitTopLevelArgs(defIntMatch[1]);
        if (args.length === 4) {
          const [fnExpr, varName, aExpr, bExpr] = args;
          const val = numericIntegrate(fnExpr, varName.trim(), aExpr, bExpr, scope);
          if (val !== null) {
            const f = formatNumber(val, options.numberFormat, options.fixDigits);
            return {
              exactResult: toFractionString(val) ?? f,
              decimalResult: f,
            };
          }
        }
      }

      const nerdExpr = toNerdamerMatrixSyntax(expr);
      const result = nerdamer(nerdExpr);
      const exactText = result.text({ sort: true });
      let decimalText = exactText;
      try {
        const evaluated = result.evaluate();
        const evalText = evaluated.text();
        const asNum = Number(evalText);
        if (!Number.isNaN(asNum) && Number.isFinite(asNum)) {
          decimalText = formatNumber(asNum, options.numberFormat, options.fixDigits);
        } else {
          decimalText = evalText;
        }
      } catch {
        decimalText = exactText;
      }

      return {
        exactResult: exactText,
        decimalResult: decimalText,
        latex: typeof (result as { toTeX?: () => string }).toTeX === 'function'
          ? (result as { toTeX: () => string }).toTeX()
          : undefined,
      };
    } catch (err) {
      // Fall through to mathjs if nerdamer didn't recognize a mathjs function like cross/dot
      if (!isSymbolicFunctionCall(expr)) {
        return {
          exactResult: err instanceof Error ? err.message : 'CAS Error',
          decimalResult: 'Error',
          isError: true,
        };
      }
    }
  }

  // Numeric / Complex / Matrix / Boolean evaluation via mathjs
  try {
    const val = math.evaluate(expr, scope);
    if (typeof val === 'boolean') {
      return { exactResult: val ? 'True' : 'False', decimalResult: val ? 'True' : 'False' };
    }
    if (typeof val === 'string') {
      return { exactResult: val, decimalResult: val };
    }
    const matStr = formatMatrixArray(val);
    if (matStr !== null) {
      return { exactResult: matStr, decimalResult: matStr };
    }
    if (val && typeof val === 'object' && 're' in val && 'im' in val) {
      const c = val as math.Complex;
      const re = Math.abs(c.re) < 1e-13 ? 0 : Number(c.re.toPrecision(10));
      const im = Math.abs(c.im) < 1e-13 ? 0 : Number(c.im.toPrecision(10));
      if (im === 0) {
        const f = formatNumber(re, options.numberFormat, options.fixDigits);
        return { exactResult: toFractionString(re) ?? f, decimalResult: f };
      }
      const sign = im >= 0 ? '+' : '−';
      const imAbs = Math.abs(im) === 1 ? '' : String(Math.abs(im));
      const formatted = re === 0 ? `${im < 0 ? '−' : ''}${imAbs}i` : `${re} ${sign} ${imAbs}i`;
      return { exactResult: formatted, decimalResult: formatted };
    }
    if (typeof val === 'number') {
      const decimal = formatNumber(val, options.numberFormat, options.fixDigits);
      // Try exact fraction or symbolic radical via Nerdamer if neat
      let exact = toFractionString(val) ?? decimal;
      if (exact === decimal && !Number.isInteger(val)) {
        try {
          if (options.angleUnit === 'RAD' || !/\b(sin|cos|tan)\(/.test(expr)) {
            const sym = nerdamer(expr).text();
            if (sym && sym !== expr && !sym.includes('Error') && sym.length < 28) {
              // Keep exact radical like sqrt(2) or pi/2 if nerdamer kept it symbolic
              if (/[a-zA-Z√π]/.test(sym) && !sym.includes('.')) {
                exact = sym;
              }
            }
          }
        } catch {
          // ignore
        }
      }
      return { exactResult: exact, decimalResult: decimal };
    }

    const str = String(val);
    return { exactResult: str, decimalResult: str };
  } catch (err) {
    return {
      exactResult: err instanceof Error ? err.message : 'Syntax Error',
      decimalResult: 'Error',
      isError: true,
    };
  }
}

/**
 * Simpson's rule numerical integration for definite integrals ∫(f(x), x, a, b).
 */
function numericIntegrate(
  fnExpr: string,
  varName: string,
  aExpr: string,
  bExpr: string,
  scope: Record<string, unknown>
): number | null {
  try {
    const a = Number(math.evaluate(aExpr, scope));
    const b = Number(math.evaluate(bExpr, scope));
    if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
    if (a === b) return 0;
    const n = 200;
    const h = (b - a) / n;
    const compiled = math.compile(fnExpr);
    let sum =
      Number(compiled.evaluate({ ...scope, [varName]: a })) +
      Number(compiled.evaluate({ ...scope, [varName]: b }));
    for (let i = 1; i < n; i++) {
      const x = a + i * h;
      const fx = Number(compiled.evaluate({ ...scope, [varName]: x }));
      sum += (i % 2 === 0 ? 2 : 4) * fx;
    }
    return (h / 3) * sum;
  } catch {
    return null;
  }
}

/**
 * Compile a single-variable function f(x) for graphing and value tables.
 */
export function compileFunctionOfX(
  rawExpr: string,
  angleUnit: AngleUnit,
  variables: VariableMap
): ((x: number) => number) | null {
  try {
    const cleaned = rawExpr.replace(/^\s*y\s*=\s*/i, '');
    const expr = addImplicitMultiplication(
      normalizeExpression(cleaned, { ans: '0', preAns: '0', variables })
    );
    const scope = buildMathScope(angleUnit, variables);
    const compiled = math.compile(expr);
    return (x: number) => {
      try {
        const res = compiled.evaluate({ ...scope, x });
        if (typeof res === 'number' && Number.isFinite(res)) return res;
        return NaN;
      } catch {
        return NaN;
      }
    };
  } catch {
    return null;
  }
}

function computeRREF(matrix: number[][]): number[][] {
  const m = matrix.map((row) => row.map(Number));
  const rows = m.length;
  const cols = m[0]?.length ?? 0;
  let lead = 0;
  for (let r = 0; r < rows; r++) {
    if (lead >= cols) break;
    let i = r;
    while (Math.abs(m[i][lead]) < 1e-12) {
      i++;
      if (i === rows) {
        i = r;
        lead++;
        if (lead === cols) return cleanMatrixZeros(m);
      }
    }
    [m[i], m[r]] = [m[r], m[i]];
    const lv = m[r][lead];
    if (Math.abs(lv) > 1e-12) {
      m[r] = m[r].map((v) => v / lv);
    }
    for (let j = 0; j < rows; j++) {
      if (j !== r) {
        const factor = m[j][lead];
        m[j] = m[j].map((v, k) => v - factor * m[r][k]);
      }
    }
    lead++;
  }
  return cleanMatrixZeros(m);
}

function cleanMatrixZeros(m: number[][]): number[][] {
  return m.map((row) =>
    row.map((v) => (Math.abs(v) < 1e-10 ? 0 : Number(v.toPrecision(8))))
  );
}

function computeMatrixRank(matrix: number[][]): number {
  const rref = computeRREF(matrix);
  return rref.filter((row) => row.some((v) => Math.abs(v) > 1e-9)).length;
}
