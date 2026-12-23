import React from 'react';
import {
  PAGE1_NUM_ROWS,
  PAGE1_SCI_ROWS,
  PAGE1_TOP_LEFT,
  PAGE1_TOP_RIGHT,
} from '../data/keypadLayout';
import type { CalcKeySpec, ModifierState } from '../types/calculator';
import { CalcKey } from './CalcKey';

interface KeypadPage1Props {
  modifier: ModifierState;
  hypActive: boolean;
  onPress: (spec: CalcKeySpec) => void;
  onDpad: (dir: 'up' | 'down' | 'left' | 'right' | 'center') => void;
}

export const KeypadPage1: React.FC<KeypadPage1Props> = ({
  modifier,
  hypActive,
  onPress,
  onDpad,
}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
      {/* Top 2 rows with centered D-pad */}
      <div className="page1-top-grid">
        {/* Row 1 Left */}
        <CalcKey spec={PAGE1_TOP_LEFT[0][0]} modifier={modifier} onPress={onPress} />
        <CalcKey spec={PAGE1_TOP_LEFT[0][1]} modifier={modifier} onPress={onPress} />

        {/* Central D-pad spanning cols 3-4, rows 1-2 */}
        <div className="dpad-slot">
          <div className="dpad-disc" role="group" aria-label="Navigation pad">
            <button
              type="button"
              className="dpad-btn dpad-up"
              aria-label="Up (Previous history)"
              title="Up / Previous history"
              onClick={() => onDpad('up')}
            >
              ▲
            </button>
            <button
              type="button"
              className="dpad-btn dpad-left"
              aria-label="Move cursor left"
              title="Cursor left"
              onClick={() => onDpad('left')}
            >
              ◀
            </button>
            <button
              type="button"
              className="dpad-btn dpad-center"
              aria-label="Evaluate"
              title="Evaluate"
              onClick={() => onDpad('center')}
            />
            <button
              type="button"
              className="dpad-btn dpad-right"
              aria-label="Move cursor right"
              title="Cursor right"
              onClick={() => onDpad('right')}
            >
              ▶
            </button>
            <button
              type="button"
              className="dpad-btn dpad-down"
              aria-label="Down (Next history)"
              title="Down / Next history"
              onClick={() => onDpad('down')}
            >
              ▼
            </button>
          </div>
        </div>

        {/* Row 1 Right */}
        <CalcKey spec={PAGE1_TOP_RIGHT[0][0]} modifier={modifier} onPress={onPress} />
        <CalcKey spec={PAGE1_TOP_RIGHT[0][1]} modifier={modifier} onPress={onPress} />

        {/* Row 2 Left */}
        <CalcKey spec={PAGE1_TOP_LEFT[1][0]} modifier={modifier} onPress={onPress} />
        <CalcKey spec={PAGE1_TOP_LEFT[1][1]} modifier={modifier} onPress={onPress} />

        {/* Row 2 Right */}
        <CalcKey spec={PAGE1_TOP_RIGHT[1][0]} modifier={modifier} onPress={onPress} />
        <CalcKey spec={PAGE1_TOP_RIGHT[1][1]} modifier={modifier} onPress={onPress} />
      </div>

      {/* Scientific 6-column rows */}
      {PAGE1_SCI_ROWS.map((row, rIdx) => (
        <div key={rIdx} className="grid-6col">
          {row.map((spec) => (
            <CalcKey
              key={spec.id}
              spec={spec}
              modifier={modifier}
              hypActive={hypActive}
              onPress={onPress}
            />
          ))}
        </div>
      ))}

      {/* Number & Operator 5-column rows */}
      {PAGE1_NUM_ROWS.map((row, rIdx) => (
        <div key={rIdx} className="grid-5col">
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
