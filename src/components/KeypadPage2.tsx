import React from 'react';
import { Search } from 'lucide-react';
import { PAGE2_CATEGORY_ROWS, PAGE2_TOP_ROWS } from '../data/keypadLayout';
import type { CalcKeySpec, ModifierState } from '../types/calculator';
import { CalcKey } from './CalcKey';

interface KeypadPage2Props {
  modifier: ModifierState;
  onPress: (spec: CalcKeySpec) => void;
  onOpenSearch: () => void;
  onBackspace: () => void;
  onClear: () => void;
}

export const KeypadPage2: React.FC<KeypadPage2Props> = ({
  modifier,
  onPress,
  onOpenSearch,
  onBackspace,
  onClear,
}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
      {/* Top 5 CAS / Logic / Matrix 6-column rows */}
      {PAGE2_TOP_ROWS.map((row, rIdx) => (
        <div key={rIdx} className="grid-6col">
          {row.map((spec) => (
            <CalcKey
              key={spec.id}
              spec={spec}
              modifier={modifier}
              onPress={onPress}
            />
          ))}
        </div>
      ))}

      {/* Search bar + Backspace + CLR row */}
      <div className="page2-search-row">
        <button
          type="button"
          className="search-bar-key"
          aria-label="Search functions"
          title="Search all CAS & scientific functions"
          onClick={onOpenSearch}
        >
          <Search size={18} />
        </button>
        <button
          type="button"
          className="calc-key variant-accent"
          aria-label="Backspace"
          onClick={onBackspace}
        >
          ⌫
        </button>
        <button
          type="button"
          className="calc-key variant-accent"
          aria-label="Clear"
          onClick={onClear}
        >
          CLR
        </button>
      </div>

      {/* 4-column Category Drawer grid */}
      {PAGE2_CATEGORY_ROWS.map((row, rIdx) => (
        <div key={rIdx} className="grid-4col">
          {row.map((spec) => (
            <CalcKey
              key={spec.id}
              spec={spec}
              modifier={modifier}
              onPress={onPress}
            />
          ))}
        </div>
      ))}
    </div>
  );
};
