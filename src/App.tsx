import { useCallback, useEffect, useState } from 'react';
import { LcdDisplay } from './components/LcdDisplay';
import { Toolbar } from './components/Toolbar';
import { KeypadPage1 } from './components/KeypadPage1';
import { KeypadPage2 } from './components/KeypadPage2';
import { GraphModal } from './components/GraphModal';
import { Modals } from './components/Modals';
import { evaluateExpression, formatEngineering } from './engine/mathEngine';
import type {
  AngleUnit,
  CalcKeySpec,
  CalcMode,
  DisplayMode,
  HistoryItem,
  KeyAction,
  KeypadPage,
  ModalType,
  ModifierState,
  NumberFormat,
  ThemeId,
  VariableMap,
} from './types/calculator';

const STORAGE_KEY = 'cas_calc_991_state_v2';

interface PersistedState {
  theme: ThemeId;
  angleUnit: AngleUnit;
  displayMode: DisplayMode;
  numberFormat: NumberFormat;
  fixDigits: number;
  history: HistoryItem[];
  variables: VariableMap;
  memoryValue: number;
  ans: string;
  preAns: string;
}

function loadPersisted(): Partial<PersistedState> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Partial<PersistedState>) : {};
  } catch {
    return {};
  }
}

export function App() {
  const saved = loadPersisted();

  const [page, setPage] = useState<KeypadPage>('1st');
  const [modifier, setModifier] = useState<ModifierState>('none');
  const [hypActive, setHypActive] = useState(false);
  const [stoMode, setStoMode] = useState(false);
  const [rclMode, setRclMode] = useState(false);

  const [theme, setTheme] = useState<ThemeId>(saved.theme ?? 'retro');
  const [angleUnit, setAngleUnit] = useState<AngleUnit>(saved.angleUnit ?? 'DEG');
  const [displayMode, setDisplayMode] = useState<DisplayMode>(saved.displayMode ?? 'MATH');
  const [numberFormat, setNumberFormat] = useState<NumberFormat>(saved.numberFormat ?? 'NORM');
  const [fixDigits, setFixDigits] = useState<number>(saved.fixDigits ?? 4);
  const [calcMode, setCalcMode] = useState<CalcMode>('COMP');

  const [expression, setExpression] = useState('');
  const [cursorPos, setCursorPos] = useState(0);
  const [exactResult, setExactResult] = useState('0');
  const [decimalResult, setDecimalResult] = useState('0');
  const [isError, setIsError] = useState(false);
  const [showDecimal, setShowDecimal] = useState(true);

  const [history, setHistory] = useState<HistoryItem[]>(saved.history ?? []);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const [variables, setVariables] = useState<VariableMap>(saved.variables ?? {});
  const [memoryValue, setMemoryValue] = useState<number>(saved.memoryValue ?? 0);
  const [ans, setAns] = useState<string>(saved.ans ?? '0');
  const [preAns, setPreAns] = useState<string>(saved.preAns ?? '0');

  const [modal, setModal] = useState<ModalType>(null);
  const [categoryKey, setCategoryKey] = useState<string>('');
  const [toast, setToast] = useState<string | null>(null);
  const [clipboardExpr, setClipboardExpr] = useState<string>('');

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2000);
    return () => clearTimeout(t);
  }, [toast]);

  // Apply theme attribute to document root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Persist key user preferences & history
  useEffect(() => {
    try {
      const payload: PersistedState = {
        theme,
        angleUnit,
        displayMode,
        numberFormat,
        fixDigits,
        history: history.slice(0, 60),
        variables,
        memoryValue,
        ans,
        preAns,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage quota errors
    }
  }, [theme, angleUnit, displayMode, numberFormat, fixDigits, history, variables, memoryValue, ans, preAns]);

  const insertAtCursor = useCallback(
    (text: string, offsetBack = 0) => {
      setExpression((prev) => {
        const next = prev.slice(0, cursorPos) + text + prev.slice(cursorPos);
        return next;
      });
      setCursorPos((pos) => pos + text.length - offsetBack);
      setIsError(false);
    },
    [cursorPos]
  );

  const runEvaluation = useCallback(
    (exprToEval: string) => {
      const target = exprToEval.trim();
      if (!target) return;

      const res = evaluateExpression(target, {
        angleUnit,
        numberFormat,
        fixDigits,
        ans,
        preAns,
        variables,
      });

      setExactResult(res.exactResult);
      setDecimalResult(res.decimalResult);
      setIsError(Boolean(res.isError));

      if (!res.isError) {
        if (res.assignedVar) {
          setVariables((prev) => ({
            ...prev,
            [res.assignedVar!.name]: res.assignedVar!.value,
          }));
          showToast(`Saved ${res.assignedVar.name} = ${res.assignedVar.value}`);
        }
        setPreAns(ans);
        setAns(res.decimalResult || res.exactResult);
        setHistory((prev) => [
          {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            expression: target,
            exactResult: res.exactResult,
            decimalResult: res.decimalResult,
            latex: res.latex,
            timestamp: Date.now(),
          },
          ...prev.slice(0, 59),
        ]);
        setHistoryIdx(-1);
        // Default to showing exact when symbolic/fraction differs from decimal
        if (res.exactResult !== res.decimalResult && !res.exactResult.includes('.')) {
          setShowDecimal(false);
        }
      }
    },
    [angleUnit, numberFormat, fixDigits, ans, preAns, variables, showToast]
  );

  const handleBackspace = useCallback(() => {
    if (cursorPos === 0) return;
    setExpression((prev) => prev.slice(0, cursorPos - 1) + prev.slice(cursorPos));
    setCursorPos((pos) => Math.max(0, pos - 1));
    setIsError(false);
  }, [cursorPos]);

  const handleClear = useCallback(
    (mode?: string) => {
      setExpression('');
      setCursorPos(0);
      setExactResult('0');
      setDecimalResult('0');
      setIsError(false);
      setModifier('none');
      setStoMode(false);
      setRclMode(false);
      setHypActive(false);
      if (mode === 'all') {
        setHistory([]);
        setAns('0');
        setPreAns('0');
        showToast('Cleared all memory & history');
      }
    },
    [showToast]
  );

  const handleDpad = useCallback(
    (dir: 'up' | 'down' | 'left' | 'right' | 'center') => {
      if (dir === 'left') {
        setCursorPos((p) => Math.max(0, p - 1));
      } else if (dir === 'right') {
        setCursorPos((p) => Math.min(expression.length, p + 1));
      } else if (dir === 'up') {
        if (history.length === 0) return;
        const nextIdx = Math.min(history.length - 1, historyIdx + 1);
        setHistoryIdx(nextIdx);
        const item = history[nextIdx];
        setExpression(item.expression);
        setCursorPos(item.expression.length);
        setExactResult(item.exactResult);
        setDecimalResult(item.decimalResult);
        setIsError(false);
      } else if (dir === 'down') {
        if (historyIdx <= 0) {
          setHistoryIdx(-1);
          return;
        }
        const nextIdx = historyIdx - 1;
        setHistoryIdx(nextIdx);
        const item = history[nextIdx];
        setExpression(item.expression);
        setCursorPos(item.expression.length);
        setExactResult(item.exactResult);
        setDecimalResult(item.decimalResult);
        setIsError(false);
      } else if (dir === 'center') {
        runEvaluation(expression);
      }
    },
    [expression, history, historyIdx, runEvaluation]
  );

  const executeAction = useCallback(
    (action: KeyAction, spec: CalcKeySpec) => {
      // Handle hyperbolic prefix for Sin / Cos / Tan
      if (
        hypActive &&
        action.type === 'insert' &&
        (spec.id === 'sin' || spec.id === 'cos' || spec.id === 'tan')
      ) {
        const base = spec.label; // Sin, Cos, Tan
        const fnText =
          modifier === 'SHIFT' ? `${base}h⁻¹()` : `${base}h()`;
        insertAtCursor(fnText, 1);
        setHypActive(false);
        setModifier('none');
        return;
      }

      // Handle STO / RCL variable tap (a-f, x, y, m)
      if (
        (stoMode || rclMode) &&
        action.type === 'insert' &&
        action.value &&
        /^[a-fxtmy]$/.test(action.value)
      ) {
        const varName = action.value;
        if (stoMode) {
          const valToStore = decimalResult || exactResult || '0';
          setVariables((prev) => ({ ...prev, [varName]: valToStore }));
          showToast(`Stored ${varName.toUpperCase()} = ${valToStore}`);
          setStoMode(false);
        } else if (rclMode) {
          const val = variables[varName] ?? '0';
          insertAtCursor(val);
          setRclMode(false);
        }
        setModifier('none');
        return;
      }

      switch (action.type) {
        case 'shift':
          setModifier((m) => (m === 'SHIFT' ? 'none' : 'SHIFT'));
          return;
        case 'alpha':
          setModifier((m) => (m === 'ALPHA' ? 'none' : 'ALPHA'));
          return;
        case 'togglePage':
          setPage((p) => (p === '1st' ? '2nd' : '1st'));
          setModifier('none');
          return;
        case 'hypToggle':
          setHypActive((h) => !h);
          return;
        case 'insert':
          if (action.value !== undefined) {
            insertAtCursor(action.value, action.cursorOffset ?? 0);
          }
          break;
        case 'backspace':
          handleBackspace();
          break;
        case 'clear':
          handleClear(action.value);
          break;
        case 'evaluate':
          runEvaluation(expression);
          break;
        case 'toggleSD':
          setShowDecimal((d) => !d);
          break;
        case 'cursorLeft':
          handleDpad('left');
          break;
        case 'cursorRight':
          handleDpad('right');
          break;
        case 'openModal':
          if (action.categoryKey) setCategoryKey(action.categoryKey);
          setModal(action.modal ?? null);
          break;
        case 'casAction': {
          const opLabel =
            action.casOp === 'factor'
              ? 'FACTOR'
              : action.casOp === 'expand'
                ? 'EXPAND'
                : 'SIMPLY';
          if (expression.trim()) {
            const wrapped = `${opLabel}(${expression})`;
            setExpression(wrapped);
            setCursorPos(wrapped.length);
            runEvaluation(wrapped);
          } else {
            insertAtCursor(`${opLabel}()`, 1);
          }
          break;
        }
        case 'stoMode':
          setStoMode((s) => !s);
          setRclMode(false);
          showToast('Tap ALPHA + variable (A-F, X, Y, M) to store');
          break;
        case 'rclMode':
          if (rclMode) {
            setRclMode(false);
            setModal('variables');
          } else {
            setRclMode(true);
            setStoMode(false);
            showToast('Tap ALPHA + variable, or RCL again to view all');
          }
          break;
        case 'memoryAdd': {
          const num = Number(decimalResult);
          if (Number.isFinite(num)) {
            setMemoryValue((m) => m + num);
            showToast(`M = ${memoryValue + num}`);
          }
          break;
        }
        case 'memorySub': {
          const num = Number(decimalResult);
          if (Number.isFinite(num)) {
            setMemoryValue((m) => m - num);
            showToast(`M = ${memoryValue - num}`);
          }
          break;
        }
        case 'eng':
          setDecimalResult((prev) => formatEngineering(prev));
          setShowDecimal(true);
          break;
        case 'copy': {
          const toCopy = expression || decimalResult;
          setClipboardExpr(toCopy);
          navigator.clipboard?.writeText(toCopy).catch(() => {});
          showToast('Copied to clipboard');
          break;
        }
        case 'paste':
          if (clipboardExpr) {
            insertAtCursor(clipboardExpr);
          } else {
            navigator.clipboard?.readText().then((txt) => {
              if (txt) insertAtCursor(txt);
            }).catch(() => {});
          }
          break;
        case 'ran':
          insertAtCursor(String(Number(Math.random().toFixed(4))));
          break;
        case 'ranInt':
          insertAtCursor('randInt(1, 100)');
          break;
        default:
          break;
      }

      setModifier('none');
    },
    [
      hypActive,
      modifier,
      stoMode,
      rclMode,
      decimalResult,
      exactResult,
      variables,
      insertAtCursor,
      handleBackspace,
      handleClear,
      runEvaluation,
      expression,
      handleDpad,
      memoryValue,
      clipboardExpr,
      showToast,
    ]
  );

  const handleKeyPress = useCallback(
    (spec: CalcKeySpec) => {
      let chosen = spec.action;
      if (modifier === 'SHIFT' && spec.shiftAction) {
        chosen = spec.shiftAction;
      } else if (modifier === 'ALPHA' && spec.alphaAction) {
        chosen = spec.alphaAction;
      } else if (
        (stoMode || rclMode) &&
        spec.alphaAction?.type === 'insert' &&
        spec.alphaAction.value &&
        /^[a-fxtmy]$/.test(spec.alphaAction.value)
      ) {
        chosen = spec.alphaAction;
      }
      executeAction(chosen, spec);
    },
    [modifier, stoMode, rclMode, executeAction]
  );

  // Physical keyboard support when no modal is open
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (modal) {
        if (e.key === 'Escape') setModal(null);
        return;
      }
      if (e.metaKey || e.ctrlKey) return;

      if (e.key === 'Enter') {
        e.preventDefault();
        runEvaluation(expression);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        handleClear();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleDpad('left');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleDpad('right');
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        handleDpad('up');
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        handleDpad('down');
      } else if (e.key === '*') {
        e.preventDefault();
        insertAtCursor('×');
      } else if (e.key === '/') {
        e.preventDefault();
        insertAtCursor('÷');
      } else if (/^[0-9a-zA-Z+\-^().,=<>!{}[\]\s]$/.test(e.key)) {
        e.preventDefault();
        insertAtCursor(e.key === '-' ? '−' : e.key);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modal, expression, runEvaluation, handleBackspace, handleClear, handleDpad, insertAtCursor]);

  const cycleAngle = () => {
    setAngleUnit((u) => (u === 'DEG' ? 'RAD' : u === 'RAD' ? 'GRAD' : 'DEG'));
  };

  return (
    <div className="app-shell">
      <div className="calc-device">
        <LcdDisplay
          expression={expression}
          cursorPos={cursorPos}
          exactResult={exactResult}
          decimalResult={decimalResult}
          isError={isError}
          showDecimal={showDecimal}
          modifier={modifier}
          stoMode={stoMode}
          rclMode={rclMode}
          hypActive={hypActive}
          memoryValue={memoryValue}
          angleUnit={angleUnit}
          displayMode={displayMode}
          numberFormat={numberFormat}
          calcMode={calcMode}
          lastHistory={history[0]}
          onSetCursor={setCursorPos}
          onCopyResult={() => {
            const val = showDecimal ? decimalResult : exactResult;
            navigator.clipboard?.writeText(val).catch(() => {});
            showToast('Copied result');
          }}
          onCopyExpression={() => {
            navigator.clipboard?.writeText(expression).catch(() => {});
            showToast('Copied expression');
          }}
          onClearAll={() => handleClear('all')}
          onOpenGraph={() => setModal('graph')}
          onOpenHistory={() => setModal('history')}
        />

        <Toolbar
          angleUnit={angleUnit}
          onCycleAngle={cycleAngle}
          onOpenModal={(m) => setModal(m)}
          onToggleSD={() => setShowDecimal((d) => !d)}
          onExportSnapshot={() => {
            const snap = `${expression || '0'} = ${showDecimal ? decimalResult : exactResult}`;
            navigator.clipboard?.writeText(snap).catch(() => {});
            showToast('Snapshot copied: ' + snap);
          }}
        />

        {page === '1st' ? (
          <KeypadPage1
            modifier={modifier}
            hypActive={hypActive}
            onPress={handleKeyPress}
            onDpad={handleDpad}
          />
        ) : (
          <KeypadPage2
            modifier={modifier}
            onPress={handleKeyPress}
            onOpenSearch={() => setModal('search')}
            onBackspace={handleBackspace}
            onClear={() => handleClear()}
          />
        )}

        {toast && (
          <div
            style={{
              position: 'absolute',
              bottom: 16,
              left: '50%',
              transform: 'translateX(-50%)',
              background: 'rgba(18, 20, 26, 0.94)',
              color: '#f5f7fa',
              border: '1px solid #3a3f4b',
              padding: '7px 14px',
              borderRadius: 999,
              fontSize: 12,
              fontWeight: 500,
              boxShadow: '0 8px 24px rgba(0,0,0,0.45)',
              zIndex: 90,
              whiteSpace: 'nowrap',
              maxWidth: '90%',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {toast}
          </div>
        )}
      </div>

      {modal === 'graph' && (
        <GraphModal
          initialExpr={expression}
          angleUnit={angleUnit}
          variables={variables}
          onClose={() => setModal(null)}
        />
      )}

      <Modals
        modal={modal}
        categoryKey={categoryKey}
        theme={theme}
        angleUnit={angleUnit}
        displayMode={displayMode}
        numberFormat={numberFormat}
        fixDigits={fixDigits}
        calcMode={calcMode}
        currentExpression={expression}
        currentResult={decimalResult}
        history={history}
        variables={variables}
        onClose={() => setModal(null)}
        onOpenModal={(m, cat) => {
          if (cat) setCategoryKey(cat);
          setModal(m);
        }}
        onInsertText={insertAtCursor}
        onSetExpression={(expr) => {
          setExpression(expr);
          setCursorPos(expr.length);
          setIsError(false);
        }}
        onRunExpression={(expr) => {
          setExpression(expr);
          setCursorPos(expr.length);
          runEvaluation(expr);
        }}
        onChangeTheme={setTheme}
        onChangeAngle={setAngleUnit}
        onChangeDisplayMode={setDisplayMode}
        onChangeNumberFormat={setNumberFormat}
        onChangeFixDigits={setFixDigits}
        onChangeCalcMode={setCalcMode}
        onClearHistory={() => setHistory([])}
        onSetVariable={(name, val) => setVariables((p) => ({ ...p, [name]: val }))}
        onClearVariables={() => {
          setVariables({});
          setMemoryValue(0);
        }}
      />
    </div>
  );
}

export default App;
