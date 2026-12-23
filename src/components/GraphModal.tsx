import React, { useEffect, useRef, useState } from 'react';
import { X, ZoomIn, ZoomOut, RotateCcw, Plus, Trash2 } from 'lucide-react';
import { compileFunctionOfX } from '../engine/mathEngine';
import type { AngleUnit, VariableMap } from '../types/calculator';

interface GraphModalProps {
  initialExpr: string;
  angleUnit: AngleUnit;
  variables: VariableMap;
  onClose: () => void;
}

const CURVE_COLORS = ['#927fe0', '#f0c637', '#4cc9f0', '#e8924c', '#52d681'];

export const GraphModal: React.FC<GraphModalProps> = ({
  initialExpr,
  angleUnit,
  variables,
  onClose,
}) => {
  const cleanedInitial = initialExpr
    .replace(/^(?:FACTOR|EXPAND|SIMPLY)\((.+)\)$/i, '$1')
    .trim();
  const compiledCheck =
    cleanedInitial && /[x]/.test(cleanedInitial) && !/=/.test(cleanedInitial)
      ? compileFunctionOfX(cleanedInitial, angleUnit, variables)
      : null;
  const defaultFn =
    compiledCheck && Number.isFinite(compiledCheck(1))
      ? cleanedInitial
      : 'x^2 - 4';

  const [functions, setFunctions] = useState<string[]>([defaultFn]);
  const [newExpr, setNewExpr] = useState('');
  const [centerX, setCenterX] = useState(0);
  const [centerY, setCenterY] = useState(0);
  const [scale, setScale] = useState(34); // pixels per unit
  const [tracePoint, setTracePoint] = useState<{ x: number; y: number } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragRef = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const originX = width / 2 - centerX * scale;
    const originY = height / 2 + centerY * scale;

    // Background
    ctx.fillStyle = '#0f1318';
    ctx.fillRect(0, 0, width, height);

    // Choose adaptive grid step
    let step = 1;
    if (scale < 15) step = 5;
    else if (scale < 25) step = 2;
    else if (scale > 90) step = 0.5;

    const xMin = Math.floor((0 - originX) / scale / step) * step;
    const xMax = Math.ceil((width - originX) / scale / step) * step;
    const yMin = Math.floor((originY - height) / scale / step) * step;
    const yMax = Math.ceil(originY / scale / step) * step;

    // Grid lines
    ctx.lineWidth = 1;
    ctx.font = '10px "Share Tech Mono", monospace';
    ctx.fillStyle = '#738096';

    for (let x = xMin; x <= xMax; x += step) {
      const px = originX + x * scale;
      ctx.strokeStyle = Math.abs(x) < 1e-9 ? '#6b778c' : '#1e2530';
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, height);
      ctx.stroke();
      if (Math.abs(x) > 1e-9) {
        ctx.fillText(String(Number(x.toFixed(2))), px + 3, Math.min(Math.max(originY + 12, 12), height - 4));
      }
    }

    for (let y = yMin; y <= yMax; y += step) {
      const py = originY - y * scale;
      ctx.strokeStyle = Math.abs(y) < 1e-9 ? '#6b778c' : '#1e2530';
      ctx.beginPath();
      ctx.moveTo(0, py);
      ctx.lineTo(width, py);
      ctx.stroke();
      if (Math.abs(y) > 1e-9) {
        ctx.fillText(String(Number(y.toFixed(2))), Math.min(Math.max(originX + 4, 4), width - 28), py - 3);
      }
    }

    // Plot curves
    functions.forEach((expr, idx) => {
      const fn = compileFunctionOfX(expr, angleUnit, variables);
      if (!fn) return;
      ctx.strokeStyle = CURVE_COLORS[idx % CURVE_COLORS.length];
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      let started = false;
      let prevPy = 0;

      for (let px = 0; px <= width; px += 1) {
        const xVal = (px - originX) / scale;
        const yVal = fn(xVal);
        if (!Number.isFinite(yVal)) {
          started = false;
          continue;
        }
        const py = originY - yVal * scale;
        // Break line across asymptote jumps
        if (started && Math.abs(py - prevPy) > height * 0.8) {
          started = false;
        }
        if (!started) {
          ctx.moveTo(px, py);
          started = true;
        } else {
          ctx.lineTo(px, py);
        }
        prevPy = py;
      }
      ctx.stroke();
    });

    // Trace crosshair
    if (tracePoint) {
      const px = originX + tracePoint.x * scale;
      const py = originY - tracePoint.y * scale;
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, height);
      ctx.moveTo(0, py);
      ctx.lineTo(width, py);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(px, py, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }, [functions, centerX, centerY, scale, angleUnit, variables, tracePoint]);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const py = ((e.clientY - rect.top) / rect.height) * canvas.height;

    if (dragRef.current.active) {
      const dx = e.clientX - dragRef.current.lastX;
      const dy = e.clientY - dragRef.current.lastY;
      dragRef.current.lastX = e.clientX;
      dragRef.current.lastY = e.clientY;
      setCenterX((c) => c - dx / scale);
      setCenterY((c) => c + dy / scale);
      return;
    }

    const originX = canvas.width / 2 - centerX * scale;
    const xVal = (px - originX) / scale;
    const primaryFn = functions[0] ? compileFunctionOfX(functions[0], angleUnit, variables) : null;
    if (primaryFn) {
      const yVal = primaryFn(xVal);
      if (Number.isFinite(yVal)) {
        setTracePoint({ x: xVal, y: yVal });
        return;
      }
    }
    const originY = canvas.height / 2 + centerY * scale;
    setTracePoint({ x: xVal, y: (originY - py) / scale });
  };

  const addCurve = () => {
    if (!newExpr.trim()) return;
    setFunctions((prev) => [...prev, newExpr.trim()]);
    setNewExpr('');
  };

  return (
    <div className="calc-modal-backdrop" onClick={onClose}>
      <div className="calc-modal" style={{ maxWidth: 480 }} onClick={(e) => e.stopPropagation()}>
        <div className="calc-modal-header">
          <span>2D Function Graph ({angleUnit})</span>
          <button type="button" className="calc-modal-close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="calc-modal-body">
          <div style={{ position: 'relative', borderRadius: 12, overflow: 'hidden', border: '1px solid var(--modal-border)' }}>
            <canvas
              ref={canvasRef}
              width={440}
              height={260}
              style={{ width: '100%', height: 240, display: 'block', cursor: 'crosshair', touchAction: 'none' }}
              onPointerDown={(e) => {
                dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
              }}
              onPointerUp={() => {
                dragRef.current.active = false;
              }}
              onPointerLeave={() => {
                dragRef.current.active = false;
                setTracePoint(null);
              }}
              onPointerMove={handlePointerMove}
              onWheel={(e) => {
                e.preventDefault();
                setScale((s) => Math.max(6, Math.min(200, s * (e.deltaY < 0 ? 1.15 : 0.87))));
              }}
            />
            {tracePoint && (
              <div
                style={{
                  position: 'absolute',
                  bottom: 8,
                  left: 8,
                  background: 'rgba(15, 19, 24, 0.85)',
                  color: '#e5e9f0',
                  padding: '4px 8px',
                  borderRadius: 6,
                  fontSize: 11,
                  fontFamily: '"Share Tech Mono", monospace',
                }}
              >
                x = {tracePoint.x.toFixed(3)}, y = {tracePoint.y.toFixed(3)}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: 6, justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: 6 }}>
              <button type="button" className="modal-secondary-btn" onClick={() => setScale((s) => Math.min(200, s * 1.25))}>
                <ZoomIn size={14} />
              </button>
              <button type="button" className="modal-secondary-btn" onClick={() => setScale((s) => Math.max(6, s * 0.8))}>
                <ZoomOut size={14} />
              </button>
              <button
                type="button"
                className="modal-secondary-btn"
                onClick={() => {
                  setCenterX(0);
                  setCenterY(0);
                  setScale(34);
                }}
              >
                <RotateCcw size={14} />
              </button>
            </div>
            <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
              {['Sin(x)', 'x^2 - 4', 'x^3 - 3x', 'e^(-x^2)'].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className="modal-secondary-btn"
                  style={{ padding: '4px 8px', fontSize: 11 }}
                  onClick={() => setFunctions([preset])}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {functions.map((expr, idx) => (
              <div key={idx} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <span
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    background: CURVE_COLORS[idx % CURVE_COLORS.length],
                    flexShrink: 0,
                  }}
                />
                <input
                  className="modal-input"
                  value={expr}
                  onChange={(e) => {
                    const next = [...functions];
                    next[idx] = e.target.value;
                    setFunctions(next);
                  }}
                  placeholder="y = f(x)"
                />
                {functions.length > 1 && (
                  <button
                    type="button"
                    className="modal-secondary-btn"
                    onClick={() => setFunctions((prev) => prev.filter((_, i) => i !== idx))}
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 6 }}>
            <input
              className="modal-input"
              value={newExpr}
              onChange={(e) => setNewExpr(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addCurve()}
              placeholder="Add another curve, e.g. Cos(x)"
            />
            <button type="button" className="modal-primary-btn" onClick={addCurve}>
              <Plus size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
