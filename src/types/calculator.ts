export type KeypadPage = '1st' | '2nd';
export type ModifierState = 'none' | 'SHIFT' | 'ALPHA';
export type AngleUnit = 'DEG' | 'RAD' | 'GRAD';
export type DisplayMode = 'MATH' | 'LINE';
export type NumberFormat = 'NORM' | 'FIX' | 'SCI';
export type ThemeId = 'retro' | 'dark' | 'light';
export type CalcMode = 'COMP' | 'CMPLX' | 'STAT' | 'BASE-N' | 'MATRIX' | 'VECTOR' | 'EQUATION' | 'TABLE';

export interface HistoryItem {
  id: string;
  expression: string;
  exactResult: string;
  decimalResult: string;
  latex?: string;
  isError?: boolean;
  timestamp: number;
}

export type VariableMap = Record<string, string>;

export type KeyVariant =
  | 'default'
  | 'shift'
  | 'alpha'
  | 'number'
  | 'operator'
  | 'accent'
  | 'category'
  | 'equals'
  | 'blank';

export interface KeyAction {
  type:
    | 'insert'
    | 'evaluate'
    | 'backspace'
    | 'clear'
    | 'shift'
    | 'alpha'
    | 'togglePage'
    | 'toggleSD'
    | 'cursorLeft'
    | 'cursorRight'
    | 'cursorUp'
    | 'cursorDown'
    | 'cursorCenter'
    | 'openModal'
    | 'casAction'
    | 'memoryAdd'
    | 'memorySub'
    | 'stoMode'
    | 'rclMode'
    | 'negate'
    | 'eng'
    | 'copy'
    | 'paste'
    | 'ran'
    | 'ranInt'
    | 'history'
    | 'graph'
    | 'hypToggle';
  value?: string;
  cursorOffset?: number; // how many chars back from end of inserted string to place cursor
  modal?: ModalType;
  categoryKey?: string;
  casOp?: 'factor' | 'expand' | 'simplify' | 'diff' | 'integrate' | 'solve';
}

export interface CalcKeySpec {
  id: string;
  label: string;
  subLabel?: string; // optional small subtext
  shiftLabel?: string;
  alphaLabel?: string;
  variant?: KeyVariant;
  colSpan?: number;
  rowSpan?: number;
  action: KeyAction;
  shiftAction?: KeyAction;
  alphaAction?: KeyAction;
}

export type ModalType =
  | null
  | 'menu'
  | 'mode'
  | 'settings'
  | 'theme'
  | 'constants'
  | 'conversions'
  | 'matrix'
  | 'history'
  | 'variables'
  | 'search'
  | 'category'
  | 'graph'
  | 'equation'
  | 'stat'
  | 'baseN'
  | 'table'
  | 'help';
