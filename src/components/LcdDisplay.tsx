import React, { useState, useRef, useEffect } from 'react';
import { MoreVertical } from 'lucide-react';
import type {
  AngleUnit,
  CalcMode,
  DisplayMode,
  HistoryItem,
  ModifierState,
  NumberFormat,
} from '../types/calculator';

interface LcdDisplayProps {
  expression: string;
  cursorPos: number;
  exactResult: string;
  decimalResult: string;
  isError?: boolean;
  showDecimal: boolean;
  modifier: ModifierState;
  stoMode: boolean;
  rclMode: boolean;
  hypActive: boolean;
  memoryValue: number;
  angleUnit: AngleUnit;
  displayMode: DisplayMode;
  numberFormat: NumberFormat;
  calcMode: CalcMode;
  lastHistory?: HistoryItem;
  onSetCursor: (pos: number) => void;
  onCopyResult: () => void;
  onCopyExpression: () => void;
  onClearAll: () => void;
  onOpenGraph: () => void;
  onOpenHistory: () => void;
}

export const LcdDisplay: React.FC<LcdDisplayProps> = ({
  expression,
  cursorPos,
  exactResult,
  decimalResult,
  isError,
  showDecimal,
  modifier,
  stoMode,
  rclMode,
  hypActive,
  memoryValue,
  angleUnit,
  displayMode,
  numberFormat,
  calcMode,
  lastHistory,
  onSetCursor,
  onCopyResult,
  onCopyExpression,
  onClearAll,
  onOpenGraph,
  onOpenHistory,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const inputRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.scrollTop = inputRef.current.scrollHeight;
    }
  }, [expression]);

  const primaryResult = showDecimal ? decimalResult : exactResult || decimalResult;
  const secondaryResult =
    !isError && exactResult && decimalResult && exactResult !== decimalResult
      ? showDecimal
        ? `= ${exactResult}`
        : `≈ ${decimalResult}`
      : '';

  const beforeCursor = expression.slice(0, cursorPos);
  const afterCursor = expression.slice(cursorPos);

  return (
    <>
      {/* Top Status Strip matching screenshot: S A STO RCL NORM-11 MATH DECI */}
      <div className="status-strip">
        <div className="status-indicators">
          <span className={`ind ${modifier === 'SHIFT' ? 'active-shift' : ''}`}>S</span>
          <span className={`ind ${modifier === 'ALPHA' ? 'active-alpha' : ''}`}>A</span>
          <span className={`ind ${stoMode ? 'active-sto' : ''}`}>STO</span>
          <span className={`ind ${rclMode ? 'active-sto' : ''}`}>RCL</span>
          {hypActive && <span className="ind active-info">HYP</span>}
          {memoryValue !== 0 && <span className="ind active-info">M</span>}
        </div>
        <div className="status-indicators">
          {calcMode !== 'COMP' && <span className="ind active-shift">{calcMode}</span>}
          <span className="ind active-info">{numberFormat}-11</span>
          <span className="ind active-info">{displayMode}</span>
          <span className="ind active-info">{showDecimal ? 'DECI' : 'FRAC'}</span>
          <span className="ind active-info">{angleUnit}</span>
        </div>
      </div>

      {/* Pale Sage-Mint LCD Screen */}
      <div className="lcd-screen">
        <div className="lcd-top-row">
          <div
            className="lcd-history-preview"
            title={lastHistory ? `${lastHistory.expression} = ${lastHistory.decimalResult}` : ''}
            onClick={onOpenHistory}
            style={{ cursor: lastHistory ? 'pointer' : 'default' }}
          >
            {lastHistory
              ? `${lastHistory.expression} = ${lastHistory.decimalResult}`
              : 'CAS Ready • Type or tap keys'}
          </div>
          <button
            type="button"
            className="lcd-menu-btn"
            aria-label="Display options"
            onClick={() => setMenuOpen((v) => !v)}
          >
            <MoreVertical size={16} />
          </button>
        </div>

        {menuOpen && (
          <div className="lcd-dropdown" onMouseLeave={() => setMenuOpen(false)}>
            <button
              type="button"
              onClick={() => {
                onCopyResult();
                setMenuOpen(false);
              }}
            >
              Copy Result
            </button>
            <button
              type="button"
              onClick={() => {
                onCopyExpression();
                setMenuOpen(false);
              }}
            >
              Copy Expression
            </button>
            <button
              type="button"
              onClick={() => {
                onOpenGraph();
                setMenuOpen(false);
              }}
            >
              Plot f(x) in Graph
            </button>
            <button
              type="button"
              onClick={() => {
                onOpenHistory();
                setMenuOpen(false);
              }}
            >
              View History
            </button>
            <button
              type="button"
              onClick={() => {
                onClearAll();
                setMenuOpen(false);
              }}
            >
              Clear All
            </button>
          </div>
        )}

        {/* Active expression with clickable character segments / cursor */}
        <div
          ref={inputRef}
          className="lcd-input-line"
          onClick={() => onSetCursor(expression.length)}
        >
          {Array.from(beforeCursor).map((ch, idx) => (
            <span
              key={`b-${idx}`}
              onClick={(e) => {
                e.stopPropagation();
                onSetCursor(idx);
              }}
            >
              {ch}
            </span>
          ))}
          <span className="lcd-cursor" />
          {Array.from(afterCursor).map((ch, idx) => (
            <span
              key={`a-${idx}`}
              onClick={(e) => {
                e.stopPropagation();
                onSetCursor(beforeCursor.length + idx + 1);
              }}
            >
              {ch}
            </span>
          ))}
        </div>

        {/* Result row */}
        <div className="lcd-bottom-row">
          <div className="lcd-alt-hint">{secondaryResult}</div>
          <div className="lcd-result-wrap">
            {!isError && (
              <div className="lcd-ghost-digits" aria-hidden="true">
                8888888
              </div>
            )}
            <div className={`lcd-result ${isError ? 'is-error' : ''}`}>
              {primaryResult || '0'}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
