import { describe, expect, it } from 'vitest';
import {
  evaluateExpression,
  formatDMS,
  formatEngineering,
  compileFunctionOfX,
  type EvalOptions,
} from './mathEngine';

const defaultOpts: EvalOptions = {
  angleUnit: 'DEG',
  numberFormat: 'NORM',
  fixDigits: 4,
  ans: '0',
  preAns: '0',
  variables: {},
};

describe('mathEngine', () => {
  it('handles basic arithmetic and fractions', () => {
    const res = evaluateExpression('3÷4 + 1÷6', defaultOpts);
    expect(res.exactResult).toBe('11/12');
    expect(Number(res.decimalResult)).toBeCloseTo(11 / 12, 6);
  });

  it('handles trig in DEG, RAD, GRAD', () => {
    expect(Number(evaluateExpression('Sin(30)', defaultOpts).decimalResult)).toBeCloseTo(0.5, 10);
    expect(
      Number(evaluateExpression('Sin(π÷6)', { ...defaultOpts, angleUnit: 'RAD' }).decimalResult)
    ).toBeCloseTo(0.5, 10);
    expect(
      Number(evaluateExpression('Sin(50)', { ...defaultOpts, angleUnit: 'GRAD' }).decimalResult)
    ).toBeCloseTo(Math.SQRT1_2, 10);
    expect(Number(evaluateExpression('Cos⁻¹(0.5)', defaultOpts).decimalResult)).toBeCloseTo(60, 10);
  });

  it('handles symbolic CAS operations via Nerdamer', () => {
    const expanded = evaluateExpression('EXPAND((x+1)^3)', defaultOpts);
    expect(expanded.exactResult.replace(/\s+/g, '')).toContain('x^3+3*x^2+3*x+1');

    const factored = evaluateExpression('FACTOR(x^2-1)', defaultOpts);
    expect(factored.exactResult).toContain('x');

    const diffed = evaluateExpression('d/dx(x^3 + Sin(x), x)', defaultOpts);
    expect(diffed.exactResult).toContain('3*x^2');
    expect(diffed.exactResult).toContain('cos(x)');

    const solved = evaluateExpression('x^2 - 5x + 6 = 0', defaultOpts);
    expect(solved.exactResult).toContain('2');
    expect(solved.exactResult).toContain('3');
  });

  it('handles definite integrals and limits', () => {
    const defInt = evaluateExpression('∫(x^2, x, 0, 3)', defaultOpts);
    expect(Number(defInt.decimalResult)).toBeCloseTo(9, 4);

    const lim = evaluateExpression('Limit(Sin(x)/x, x, 0)', defaultOpts);
    expect(lim.exactResult).toBe('1');
  });

  it('handles matrices and vectors', () => {
    expect(evaluateExpression('Det([[1,2],[3,4]])', defaultOpts).decimalResult).toBe('-2');
    expect(evaluateExpression('Trace([[1,2],[3,4]])', defaultOpts).decimalResult).toBe('5');
    expect(evaluateExpression('Rank([[1,2],[2,4]])', defaultOpts).decimalResult).toBe('1');
    expect(evaluateExpression('Cross([1,0,0],[0,1,0])', defaultOpts).decimalResult).toBe('[0, 0, 1]');
    expect(evaluateExpression('inv([[1,2],[3,4]])', defaultOpts).decimalResult).toBe('[[-2,1],[1.5,-0.5]]');
    expect(evaluateExpression('EiValues([[2,1],[1,2]])', defaultOpts).decimalResult).toContain('3');
  });

  it('handles complex numbers, logBase, and summation', () => {
    expect(evaluateExpression('(2+3i)×(1−i)', defaultOpts).decimalResult).toBe('5 + i');
    expect(evaluateExpression('logBase(2, 8)', defaultOpts).decimalResult).toBe('3');
    expect(evaluateExpression('Sum(k, k, 1, 10)', defaultOpts).decimalResult).toBe('55');
  });

  it('handles Log, Ln, constants, and scientific Ans', () => {
    expect(evaluateExpression('Log(100)', defaultOpts).decimalResult).toBe('2');
    expect(evaluateExpression('2Log(100)', defaultOpts).decimalResult).toBe('4');
    expect(evaluateExpression('2Sin(30)', defaultOpts).decimalResult).toBe('1');
    expect(evaluateExpression('Ln(e)', defaultOpts).decimalResult).toBe('1');
    expect(evaluateExpression('c0 ÷ 1000', defaultOpts).decimalResult).toBe('299792.458');
    expect(
      evaluateExpression('Ans × 2', { ...defaultOpts, ans: '1.5×10^3' }).decimalResult
    ).toBe('3000');
    expect(evaluateExpression('Dot([1,2,3],[4,5,6])', defaultOpts).decimalResult).toBe('32');
    expect(evaluateExpression('gamma(5)', defaultOpts).decimalResult).toBe('24');
    expect(evaluateExpression('mean([10, 20, 30])', defaultOpts).decimalResult).toBe('20');
    expect(evaluateExpression('median([10, 20, 30, 40])', defaultOpts).decimalResult).toBe('25');
    expect(evaluateExpression('pfactor(100)', defaultOpts).exactResult).toBe('[2, 2, 5, 5]');
    expect(evaluateExpression('SOLVE(x^2 - 9, x)', defaultOpts).exactResult).toContain('3');
    expect(evaluateExpression('Pol(3, 4)', defaultOpts).decimalResult).toContain('r=5');
  });

  it('handles variable assignment, Ans, DMS, and ENG', () => {
    const assigned = evaluateExpression('k := 12 + 3', defaultOpts);
    expect(assigned.assignedVar).toEqual({ name: 'k', value: '15' });

    const withAns = evaluateExpression('Ans × 2', { ...defaultOpts, ans: '21' });
    expect(withAns.decimalResult).toBe('42');

    expect(formatDMS(45.5)).toBe(`45°30'0"`);
    expect(formatEngineering('12345')).toBe('12.345×10^3');
  });

  it('compiles functions for graphing', () => {
    const fn = compileFunctionOfX('x^2 - 4', 'RAD', {});
    expect(fn).not.toBeNull();
    expect(fn!(2)).toBe(0);
    expect(fn!(3)).toBe(5);
  });
});
