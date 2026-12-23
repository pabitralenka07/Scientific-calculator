import React, { useMemo, useState } from 'react';
import { X, Search, Trash2 } from 'lucide-react';
import {
  CATALOG_FUNCTIONS,
  CATEGORY_LABELS,
  SCIENTIFIC_CONSTANTS,
  UNIT_CONVERSIONS,
} from '../data/catalog';
import { compileFunctionOfX, evaluateExpression, formatNumber } from '../engine/mathEngine';
import type {
  AngleUnit,
  CalcMode,
  DisplayMode,
  HistoryItem,
  ModalType,
  NumberFormat,
  ThemeId,
  VariableMap,
} from '../types/calculator';

interface ModalsProps {
  modal: ModalType;
  categoryKey: string;
  theme: ThemeId;
  angleUnit: AngleUnit;
  displayMode: DisplayMode;
  numberFormat: NumberFormat;
  fixDigits: number;
  calcMode: CalcMode;
  currentExpression: string;
  currentResult: string;
  history: HistoryItem[];
  variables: VariableMap;
  onClose: () => void;
  onOpenModal: (m: ModalType, categoryKey?: string) => void;
  onInsertText: (text: string, cursorOffset?: number) => void;
  onSetExpression: (expr: string) => void;
  onRunExpression: (expr: string) => void;
  onChangeTheme: (theme: ThemeId) => void;
  onChangeAngle: (a: AngleUnit) => void;
  onChangeDisplayMode: (d: DisplayMode) => void;
  onChangeNumberFormat: (f: NumberFormat) => void;
  onChangeFixDigits: (n: number) => void;
  onChangeCalcMode: (m: CalcMode) => void;
  onClearHistory: () => void;
  onSetVariable: (name: string, val: string) => void;
  onClearVariables: () => void;
}

export const Modals: React.FC<ModalsProps> = ({
  modal,
  categoryKey,
  theme,
  angleUnit,
  displayMode,
  numberFormat,
  fixDigits,
  calcMode,
  currentExpression,
  currentResult,
  history,
  variables,
  onClose,
  onOpenModal,
  onInsertText,
  onSetExpression,
  onRunExpression,
  onChangeTheme,
  onChangeAngle,
  onChangeDisplayMode,
  onChangeNumberFormat,
  onChangeFixDigits,
  onChangeCalcMode,
  onClearHistory,
  onSetVariable,
  onClearVariables,
}) => {
  const [query, setQuery] = useState('');
  const [convVal, setConvVal] = useState(() => {
    const n = Number(currentResult);
    return Number.isFinite(n) ? String(n) : '1';
  });

  // Matrix Builder state
  const [matRows, setMatRows] = useState(2);
  const [matCols, setMatCols] = useState(2);
  const [matData, setMatData] = useState<string[][]>([
    ['1', '2', '0', '0'],
    ['3', '4', '0', '0'],
    ['0', '0', '1', '0'],
    ['0', '0', '0', '1'],
  ]);

  // Equation Solver state
  const [eqInput, setEqInput] = useState(
    currentExpression.includes('=') ? currentExpression : 'x^2 - 5x + 6 = 0'
  );
  const [eqVar, setEqVar] = useState('x');

  // Stat state
  const [statInput, setStatInput] = useState('12, 15, 18, 22, 25, 30');

  // Base-N state
  const [baseDec, setBaseDec] = useState('255');

  // Table state
  const [tableFn, setTableFn] = useState('x^2 + 1');
  const [tableStart, setTableStart] = useState(-3);
  const [tableEnd, setTableEnd] = useState(5);
  const [tableStep, setTableStep] = useState(1);

  const filteredCatalog = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CATALOG_FUNCTIONS.filter((fn) => {
      if (modal === 'category' && categoryKey && fn.category !== categoryKey) {
        return false;
      }
      if (!q) return true;
      return (
        fn.name.toLowerCase().includes(q) ||
        fn.description.toLowerCase().includes(q) ||
        fn.syntax.toLowerCase().includes(q) ||
        fn.category.toLowerCase().includes(q)
      );
    });
  }, [modal, categoryKey, query]);

  const statSummary = useMemo(() => {
    const nums = statInput
      .split(/[\s,;]+/)
      .map(Number)
      .filter((n) => Number.isFinite(n));
    if (nums.length === 0) return null;
    const sorted = [...nums].sort((a, b) => a - b);
    const sum = nums.reduce((a, b) => a + b, 0);
    const mean = sum / nums.length;
    const mid = Math.floor(sorted.length / 2);
    const median =
      sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
    const variance = nums.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / nums.length;
    const std = Math.sqrt(variance);
    return { count: nums.length, sum, mean, median, min: sorted[0], max: sorted[sorted.length - 1], variance, std };
  }, [statInput]);

  const tableRows = useMemo(() => {
    if (modal !== 'table') return [];
    const fn = compileFunctionOfX(tableFn, angleUnit, variables);
    if (!fn || tableStep <= 0) return [];
    const rows: { x: number; y: string }[] = [];
    for (let x = tableStart; x <= tableEnd + 1e-9 && rows.length < 60; x += tableStep) {
      const cleanX = Number(x.toPrecision(8));
      const y = fn(cleanX);
      rows.push({ x: cleanX, y: Number.isFinite(y) ? formatNumber(y, numberFormat, fixDigits) : 'undef' });
    }
    return rows;
  }, [modal, tableFn, tableStart, tableEnd, tableStep, angleUnit, variables, numberFormat, fixDigits]);

  if (!modal || modal === 'graph') return null;

  const buildMatrixLiteral = () => {
    const rows: string[] = [];
    for (let r = 0; r < matRows; r++) {
      const cols: string[] = [];
      for (let c = 0; c < matCols; c++) {
        cols.push(matData[r][c]?.trim() || '0');
      }
      rows.push(`[${cols.join(',')}]`);
    }
    return `[${rows.join(',')}]`;
  };

  const titleMap: Record<Exclude<ModalType, null | 'graph'>, string> = {
    menu: 'Calculator Menu',
    mode: 'Calculation Modes',
    settings: 'Calculator Settings',
    theme: 'Select Theme',
    constants: 'Scientific Constants (CONST)',
    conversions: 'Unit Conversions (CONV)',
    matrix: 'Matrix & Vector Builder',
    history: 'Calculation History',
    variables: 'Stored Variables & Memory',
    search: 'Search CAS & Functions',
    category: CATEGORY_LABELS[categoryKey] || 'Functions',
    equation: 'Equation & Symbolic Solver',
    stat: 'Statistics Calculator',
    baseN: 'Base-N Converter (DEC / HEX / BIN / OCT)',
    table: 'Function Table f(x)',
    help: 'Shortcuts & Syntax Guide',
  };

  return (
    <div className="calc-modal-backdrop" onClick={onClose}>
      <div className="calc-modal" onClick={(e) => e.stopPropagation()}>
        <div className="calc-modal-header">
          <span>{titleMap[modal]}</span>
          <button type="button" className="calc-modal-close" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="calc-modal-body">
          {/* MENU / MODE */}
          {(modal === 'menu' || modal === 'mode') && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {(
                  [
                    ['COMP', 'General Compute', 'COMP'],
                    ['CMPLX', 'Complex Numbers (a+bi)', 'CMPLX'],
                    ['EQUATION', 'Equation Solver', 'equation'],
                    ['MATRIX', 'Matrix & Linear Alg', 'matrix'],
                    ['STAT', '1-Var Statistics', 'stat'],
                    ['BASE-N', 'DEC / HEX / BIN / OCT', 'baseN'],
                    ['TABLE', 'f(x) Value Table', 'table'],
                    ['GRAPH', '2D Function Plotter', 'graph'],
                  ] as const
                ).map(([m, desc, target]) => (
                  <button
                    key={m}
                    type="button"
                    className="modal-list-item"
                    style={{
                      flexDirection: 'column',
                      alignItems: 'flex-start',
                      borderColor: calcMode === m ? 'var(--key-alpha)' : undefined,
                    }}
                    onClick={() => {
                      if (target === 'COMP' || target === 'CMPLX') {
                        onChangeCalcMode(target);
                        onClose();
                      } else {
                        if (m === 'MATRIX' || m === 'STAT' || m === 'BASE-N' || m === 'TABLE' || m === 'EQUATION') {
                          onChangeCalcMode(m);
                        }
                        onOpenModal(target as ModalType);
                      }
                    }}
                  >
                    <strong style={{ fontSize: 13 }}>{m}</strong>
                    <span style={{ fontSize: 11, opacity: 0.7 }}>{desc}</span>
                  </button>
                ))}
              </div>
              {modal === 'menu' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 4 }}>
                  <button type="button" className="modal-secondary-btn" onClick={() => onOpenModal('history')}>
                    History ({history.length})
                  </button>
                  <button type="button" className="modal-secondary-btn" onClick={() => onOpenModal('variables')}>
                    Variables & Memory
                  </button>
                  <button type="button" className="modal-secondary-btn" onClick={() => onOpenModal('constants')}>
                    Constants (CONST)
                  </button>
                  <button type="button" className="modal-secondary-btn" onClick={() => onOpenModal('conversions')}>
                    Conversions (CONV)
                  </button>
                </div>
              )}
            </>
          )}

          {/* THEME */}
          {modal === 'theme' && (
            <>
              {(
                [
                  ['retro', 'Retro Tactile (Default)', 'Warm stone background, slate body & sage LCD'],
                  ['dark', 'CalcES Dark', 'Deep graphite housing with mint LCD'],
                  ['light', 'Daylight Studio', 'Clean light chassis with crisp contrast'],
                ] as const
              ).map(([id, name, desc]) => (
                <button
                  key={id}
                  type="button"
                  className="modal-list-item"
                  style={{ borderColor: theme === id ? 'var(--key-alpha)' : undefined }}
                  onClick={() => {
                    onChangeTheme(id);
                    onClose();
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{name}</div>
                    <div style={{ fontSize: 11, opacity: 0.7 }}>{desc}</div>
                  </div>
                  {theme === id && <span style={{ color: 'var(--legend-shift)', fontSize: 12 }}>Active</span>}
                </button>
              ))}
            </>
          )}

          {/* SETTINGS */}
          {modal === 'settings' && (
            <>
              <div>
                <div style={{ fontSize: 12, opacity: 0.75, marginBottom: 6 }}>Angle Unit</div>
                <div style={{ display: 'flex', gap: 8 }}>
                  {(['DEG', 'RAD', 'GRAD'] as const).map((u) => (
                    <button
                      key={u}
                      type="button"
                      className={angleUnit === u ? 'modal-primary-btn' : 'modal-secondary-btn'}
                      style={{ flex: 1 }}
                      onClick={() => onChangeAngle(u)}
                    >
                      {u}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 12, opacity: 0.75, marginBottom: 6 }}>Number Format</div>
                <div style={{ display: 'flex', gap: 8 }}>
                  {(['NORM', 'FIX', 'SCI'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      className={numberFormat === f ? 'modal-primary-btn' : 'modal-secondary-btn'}
                      style={{ flex: 1 }}
                      onClick={() => onChangeNumberFormat(f)}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>
              {numberFormat !== 'NORM' && (
                <div>
                  <div style={{ fontSize: 12, opacity: 0.75, marginBottom: 6 }}>
                    Decimal / Sig Digits: {fixDigits}
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={10}
                    value={fixDigits}
                    onChange={(e) => onChangeFixDigits(Number(e.target.value))}
                    style={{ width: '100%' }}
                  />
                </div>
              )}
              <div>
                <div style={{ fontSize: 12, opacity: 0.75, marginBottom: 6 }}>Display Mode</div>
                <div style={{ display: 'flex', gap: 8 }}>
                  {(['MATH', 'LINE'] as const).map((d) => (
                    <button
                      key={d}
                      type="button"
                      className={displayMode === d ? 'modal-primary-btn' : 'modal-secondary-btn'}
                      style={{ flex: 1 }}
                      onClick={() => onChangeDisplayMode(d)}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* CONSTANTS */}
          {modal === 'constants' && (
            <>
              <input
                className="modal-input"
                placeholder="Search constants (c, h, G, Avogadro...)"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                autoFocus
              />
              {SCIENTIFIC_CONSTANTS.filter(
                (c) =>
                  c.name.toLowerCase().includes(query.toLowerCase()) ||
                  c.symbol.toLowerCase().includes(query.toLowerCase())
              ).map((c) => (
                <button
                  key={c.insert}
                  type="button"
                  className="modal-list-item"
                  onClick={() => {
                    onInsertText(c.insert);
                    onClose();
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>
                      {c.symbol} — {c.name}
                    </div>
                    <div style={{ fontSize: 11, opacity: 0.7 }}>
                      {c.value} {c.unit}
                    </div>
                  </div>
                  <code style={{ fontSize: 12, color: 'var(--legend-shift)' }}>{c.insert}</code>
                </button>
              ))}
            </>
          )}

          {/* CONVERSIONS */}
          {modal === 'conversions' && (
            <>
              <input
                className="modal-input"
                value={convVal}
                onChange={(e) => setConvVal(e.target.value)}
                placeholder="Value to convert"
              />
              {UNIT_CONVERSIONS.map((item) => {
                const n = Number(convVal);
                const converted = Number.isFinite(n)
                  ? formatNumber(item.convert(n), 'NORM', 4)
                  : '—';
                return (
                  <button
                    key={item.id}
                    type="button"
                    className="modal-list-item"
                    onClick={() => {
                      if (converted !== '—') {
                        onSetExpression(converted);
                        onClose();
                      }
                    }}
                  >
                    <span style={{ fontWeight: 600, fontSize: 13 }}>{item.label}</span>
                    <span style={{ fontFamily: 'Share Tech Mono, monospace', fontSize: 13, color: 'var(--legend-shift)' }}>
                      {converted} {item.toUnit}
                    </span>
                  </button>
                );
              })}
            </>
          )}

          {/* MATRIX BUILDER */}
          {modal === 'matrix' && (
            <>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <label style={{ fontSize: 12 }}>
                  Rows:{' '}
                  <select
                    className="modal-input"
                    style={{ width: 64, padding: 4 }}
                    value={matRows}
                    onChange={(e) => setMatRows(Number(e.target.value))}
                  >
                    {[1, 2, 3, 4].map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </label>
                <label style={{ fontSize: 12 }}>
                  Cols:{' '}
                  <select
                    className="modal-input"
                    style={{ width: 64, padding: 4 }}
                    value={matCols}
                    onChange={(e) => setMatCols(Number(e.target.value))}
                  >
                    {[1, 2, 3, 4].map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: `repeat(${matCols}, 1fr)`,
                  gap: 6,
                }}
              >
                {Array.from({ length: matRows }).map((_, r) =>
                  Array.from({ length: matCols }).map((__, c) => (
                    <input
                      key={`${r}-${c}`}
                      className="modal-input"
                      style={{ textAlign: 'center' }}
                      value={matData[r][c]}
                      onChange={(e) => {
                        const copy = matData.map((row) => [...row]);
                        copy[r][c] = e.target.value;
                        setMatData(copy);
                      }}
                    />
                  ))
                )}
              </div>

              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="modal-primary-btn"
                  onClick={() => {
                    onInsertText(buildMatrixLiteral());
                    onClose();
                  }}
                >
                  Insert Matrix
                </button>
                {(['Det', 'inv', 'Transpose', 'RowReduce', 'EiValues'] as const).map((op) => (
                  <button
                    key={op}
                    type="button"
                    className="modal-secondary-btn"
                    onClick={() => {
                      onRunExpression(`${op}(${buildMatrixLiteral()})`);
                      onClose();
                    }}
                  >
                    {op}
                  </button>
                ))}
              </div>
            </>
          )}

          {/* EQUATION SOLVER */}
          {modal === 'equation' && (
            <>
              <div style={{ fontSize: 12, opacity: 0.75 }}>
                Enter an equation (e.g. <code>x^2 - 5x + 6 = 0</code> or <code>Sin(x) = 0.5</code>)
              </div>
              <input
                className="modal-input"
                value={eqInput}
                onChange={(e) => setEqInput(e.target.value)}
                placeholder="x^2 - 5x + 6 = 0"
              />
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span style={{ fontSize: 12 }}>Variable:</span>
                <input
                  className="modal-input"
                  style={{ width: 64 }}
                  value={eqVar}
                  onChange={(e) => setEqVar(e.target.value)}
                />
                <button
                  type="button"
                  className="modal-primary-btn"
                  style={{ flex: 1 }}
                  onClick={() => {
                    onRunExpression(eqInput.includes('=') ? eqInput : `${eqInput} = 0`);
                    onClose();
                  }}
                >
                  Solve for {eqVar || 'x'}
                </button>
              </div>
            </>
          )}

          {/* STATISTICS */}
          {modal === 'stat' && (
            <>
              <div style={{ fontSize: 12, opacity: 0.75 }}>
                Enter numbers separated by commas or spaces:
              </div>
              <input
                className="modal-input"
                value={statInput}
                onChange={(e) => setStatInput(e.target.value)}
              />
              {statSummary && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 12 }}>
                  <div className="modal-list-item"><span>n (Count)</span><strong>{statSummary.count}</strong></div>
                  <div className="modal-list-item"><span>Sum (Σx)</span><strong>{formatNumber(statSummary.sum)}</strong></div>
                  <div className="modal-list-item"><span>Mean (x̄)</span><strong>{formatNumber(statSummary.mean)}</strong></div>
                  <div className="modal-list-item"><span>Median</span><strong>{formatNumber(statSummary.median)}</strong></div>
                  <div className="modal-list-item"><span>Std Dev (σ)</span><strong>{formatNumber(statSummary.std)}</strong></div>
                  <div className="modal-list-item"><span>Variance (σ²)</span><strong>{formatNumber(statSummary.variance)}</strong></div>
                  <div className="modal-list-item"><span>Min</span><strong>{statSummary.min}</strong></div>
                  <div className="modal-list-item"><span>Max</span><strong>{statSummary.max}</strong></div>
                </div>
              )}
            </>
          )}

          {/* BASE-N */}
          {modal === 'baseN' && (
            <>
              <div style={{ fontSize: 12, opacity: 0.75 }}>Decimal Integer Input:</div>
              <input
                className="modal-input"
                value={baseDec}
                onChange={(e) => setBaseDec(e.target.value)}
              />
              {(() => {
                const n = parseInt(baseDec, 10);
                const valid = Number.isFinite(n);
                return (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {[
                      ['DEC', valid ? n.toString(10) : '—'],
                      ['HEX', valid ? '0x' + (n >>> 0).toString(16).toUpperCase() : '—'],
                      ['BIN', valid ? '0b' + (n >>> 0).toString(2) : '—'],
                      ['OCT', valid ? '0o' + (n >>> 0).toString(8) : '—'],
                    ].map(([label, val]) => (
                      <div key={label} className="modal-list-item">
                        <strong>{label}</strong>
                        <code style={{ fontFamily: 'Share Tech Mono, monospace' }}>{val}</code>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </>
          )}

          {/* TABLE */}
          {modal === 'table' && (
            <>
              <input
                className="modal-input"
                value={tableFn}
                onChange={(e) => setTableFn(e.target.value)}
                placeholder="f(x), e.g. x^2 + 1"
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
                <input
                  type="number"
                  className="modal-input"
                  value={tableStart}
                  onChange={(e) => setTableStart(Number(e.target.value))}
                  placeholder="Start"
                />
                <input
                  type="number"
                  className="modal-input"
                  value={tableEnd}
                  onChange={(e) => setTableEnd(Number(e.target.value))}
                  placeholder="End"
                />
                <input
                  type="number"
                  className="modal-input"
                  value={tableStep}
                  onChange={(e) => setTableStep(Number(e.target.value))}
                  placeholder="Step"
                />
              </div>
              <div style={{ maxHeight: 220, overflowY: 'auto', border: '1px solid var(--modal-border)', borderRadius: 10 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'Share Tech Mono, monospace', fontSize: 12 }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--modal-border)', textAlign: 'left' }}>
                      <th style={{ padding: '6px 10px' }}>x</th>
                      <th style={{ padding: '6px 10px' }}>f(x)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tableRows.map((r) => (
                      <tr key={r.x} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                        <td style={{ padding: '5px 10px' }}>{r.x}</td>
                        <td style={{ padding: '5px 10px' }}>{r.y}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* HISTORY */}
          {modal === 'history' && (
            <>
              {history.length === 0 ? (
                <div style={{ fontSize: 13, opacity: 0.7, textAlign: 'center', padding: 16 }}>
                  No calculations yet.
                </div>
              ) : (
                <>
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button type="button" className="modal-secondary-btn" onClick={onClearHistory}>
                      <Trash2 size={13} style={{ marginRight: 4, verticalAlign: 'middle' }} />
                      Clear History
                    </button>
                  </div>
                  {history.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className="modal-list-item"
                      onClick={() => {
                        onSetExpression(item.expression);
                        onClose();
                      }}
                    >
                      <div style={{ overflow: 'hidden' }}>
                        <div style={{ fontFamily: 'Share Tech Mono, monospace', fontSize: 12, opacity: 0.8 }}>
                          {item.expression}
                        </div>
                        <div style={{ fontFamily: 'Share Tech Mono, monospace', fontSize: 14, fontWeight: 700, color: 'var(--legend-shift)' }}>
                          = {item.exactResult}
                        </div>
                      </div>
                    </button>
                  ))}
                </>
              )}
            </>
          )}

          {/* VARIABLES */}
          {modal === 'variables' && (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 12, opacity: 0.75 }}>Tap a variable to insert it</span>
                <button type="button" className="modal-secondary-btn" onClick={onClearVariables}>
                  Clear All
                </button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {['a', 'b', 'c', 'd', 'e', 'f', 'x', 'y', 'm'].map((v) => (
                  <button
                    key={v}
                    type="button"
                    className="modal-list-item"
                    onClick={() => {
                      onInsertText(v);
                      onClose();
                    }}
                  >
                    <strong style={{ color: 'var(--legend-alpha)' }}>{v.toUpperCase()}</strong>
                    <span style={{ fontFamily: 'Share Tech Mono, monospace', fontSize: 12 }}>
                      {variables[v] ?? '0'}
                    </span>
                  </button>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
                <button
                  type="button"
                  className="modal-primary-btn"
                  style={{ flex: 1 }}
                  onClick={() => {
                    if (!currentExpression.trim()) {
                      if (currentResult && currentResult !== 'Error') {
                        onSetVariable('m', currentResult);
                      }
                      return;
                    }
                    const evalRes = evaluateExpression(currentExpression, {
                      angleUnit,
                      numberFormat,
                      fixDigits,
                      ans: currentResult,
                      preAns: '0',
                      variables,
                    });
                    if (!evalRes.isError && evalRes.decimalResult) {
                      onSetVariable('m', evalRes.decimalResult);
                    }
                  }}
                >
                  Store current into M
                </button>
              </div>
            </>
          )}

          {/* SEARCH & CATEGORY FUNCTIONS */}
          {(modal === 'search' || modal === 'category') && (
            <>
              <div style={{ position: 'relative' }}>
                <Search
                  size={15}
                  style={{ position: 'absolute', left: 10, top: 11, opacity: 0.5 }}
                />
                <input
                  className="modal-input"
                  style={{ paddingLeft: 32 }}
                  placeholder="Search functions (factor, integrate, det, nCr...)"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  autoFocus
                />
              </div>
              {filteredCatalog.map((fn) => (
                <button
                  key={`${fn.category}-${fn.name}`}
                  type="button"
                  className="modal-list-item"
                  onClick={() => {
                    onInsertText(fn.insert, fn.cursorOffset);
                    onClose();
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{fn.name}</div>
                    <div style={{ fontSize: 11, opacity: 0.7 }}>{fn.description}</div>
                  </div>
                  <code style={{ fontFamily: 'Share Tech Mono, monospace', fontSize: 11, color: 'var(--legend-shift)' }}>
                    {fn.syntax}
                  </code>
                </button>
              ))}
            </>
          )}

          {/* HELP */}
          {modal === 'help' && (
            <div style={{ fontSize: 12, lineHeight: 1.6, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div><strong>1st / 2nd Keypad:</strong> Tap <code>2nd</code> (top-right) to switch to the CAS/Algebra/Matrix keypad; tap <code>1st</code> to return.</div>
              <div><strong>SHIFT / ALPHA:</strong> Tap <code>SHIFT</code> (gold) or <code>ALPHA</code> (purple) before any key to trigger its gold or purple sub-function.</div>
              <div><strong>Symbolic CAS Examples:</strong></div>
              <code>FACTOR(x^2 - 1)</code>
              <code>EXPAND((x + 1)^3)</code>
              <code>d/dx(x^3 + Sin(x), x)</code>
              <code>∫(x^2, x, 0, 3)</code>
              <code>x^2 - 5x + 6 = 0</code>
              <code>Det([[1,2],[3,4]])</code>
              <div><strong>Keyboard Support:</strong> Numbers, <code>+ - * / ^ ( ) = Enter Backspace Escape ArrowLeft ArrowRight</code>.</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
