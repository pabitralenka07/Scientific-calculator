import React from 'react';
import type { CalcKeySpec, ModifierState } from '../types/calculator';

interface CalcKeyProps {
  spec: CalcKeySpec;
  modifier: ModifierState;
  hypActive?: boolean;
  onPress: (spec: CalcKeySpec) => void;
}

export const CalcKey: React.FC<CalcKeyProps> = ({
  spec,
  modifier,
  hypActive,
  onPress,
}) => {
  const isShiftArmed = spec.variant === 'shift' && modifier === 'SHIFT';
  const isAlphaArmed = spec.variant === 'alpha' && modifier === 'ALPHA';

  let displayLabel = spec.label;
  if (hypActive && (spec.id === 'sin' || spec.id === 'cos' || spec.id === 'tan')) {
    displayLabel =
      modifier === 'SHIFT' ? `${spec.label}h⁻¹` : `${spec.label}h`;
  }

  const isItalic =
    spec.id === 'to-2nd' ||
    spec.id === 'to-1st' ||
    spec.id === 'p2-t' ||
    spec.id === 'p2-x' ||
    spec.id === 'p2-y';

  const isSmall =
    displayLabel.length >= 6 && spec.variant !== 'category' && spec.variant !== 'number';

  const classes = [
    'calc-key',
    spec.variant ? `variant-${spec.variant}` : '',
    isShiftArmed || isAlphaArmed ? 'is-armed' : '',
    isItalic ? 'key-italic' : '',
    isSmall ? 'key-small' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="key-cell">
      <div className="key-legends">
        {spec.shiftLabel ? (
          <span
            className={`legend-shift ${modifier === 'SHIFT' ? 'legend-boost' : ''}`}
          >
            {spec.shiftLabel}
          </span>
        ) : (
          <span />
        )}
        {spec.alphaLabel ? (
          <span
            className={`legend-alpha ${modifier === 'ALPHA' ? 'legend-boost' : ''}`}
          >
            {spec.alphaLabel}
          </span>
        ) : null}
      </div>
      <button
        type="button"
        className={classes}
        onClick={() => onPress(spec)}
        aria-label={displayLabel}
        title={
          [
            displayLabel,
            spec.shiftLabel ? `SHIFT: ${spec.shiftLabel}` : '',
            spec.alphaLabel ? `ALPHA: ${spec.alphaLabel}` : '',
          ]
            .filter(Boolean)
            .join(' | ')
        }
      >
        {displayLabel}
      </button>
    </div>
  );
};
