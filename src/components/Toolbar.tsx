import React from 'react';
import { Menu, Palette, Settings, Camera } from 'lucide-react';
import type { AngleUnit, ModalType } from '../types/calculator';

interface ToolbarProps {
  angleUnit: AngleUnit;
  onCycleAngle: () => void;
  onOpenModal: (modal: ModalType) => void;
  onToggleSD: () => void;
  onExportSnapshot: () => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  angleUnit,
  onCycleAngle,
  onOpenModal,
  onToggleSD,
  onExportSnapshot,
}) => {
  return (
    <div className="toolbar-strip">
      <div className="toolbar-left">
        <button
          type="button"
          className="tool-pill-btn"
          title="History & Modes Menu"
          aria-label="Menu"
          onClick={() => onOpenModal('menu')}
        >
          <Menu size={16} />
        </button>
        <button
          type="button"
          className="tool-pill-btn icon-circle"
          title="Switch Theme"
          aria-label="Theme"
          onClick={() => onOpenModal('theme')}
        >
          <Palette size={15} />
        </button>
        <button
          type="button"
          className="tool-pill-btn icon-circle"
          title="CAS & Calculus Functions"
          aria-label="CAS Functions"
          onClick={() => onOpenModal('search')}
        >
          <span style={{ fontFamily: 'serif', fontSize: 15, fontWeight: 700 }}>Σ</span>
        </button>
        <button
          type="button"
          className="tool-pill-btn icon-circle"
          title="Calculator Settings"
          aria-label="Settings"
          onClick={() => onOpenModal('settings')}
        >
          <Settings size={15} />
        </button>
        <button
          type="button"
          className="tool-pill-btn icon-circle"
          title="Toggle Exact / Decimal (S⇔D)"
          aria-label="Toggle Format"
          onClick={onToggleSD}
        >
          <span style={{ fontSize: 12, fontWeight: 700 }}>+/−</span>
        </button>
        <button
          type="button"
          className="tool-pill-btn icon-circle"
          title="Copy Calculation Snapshot"
          aria-label="Snapshot"
          onClick={onExportSnapshot}
        >
          <Camera size={15} />
        </button>
      </div>
      <button
        type="button"
        className="angle-pill"
        title="Click to cycle DEG / RAD / GRAD"
        onClick={onCycleAngle}
      >
        {angleUnit}
      </button>
    </div>
  );
};
