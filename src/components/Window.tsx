import React, { useCallback, useRef } from 'react';
import { Maximize2, Minus, Minimize2, X } from 'lucide-react';
import type { WindowState } from '../game/state';

interface Props {
  win: WindowState;
  active: boolean;
  bounds: { w: number; h: number };
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  accent?: string;
  onFocus: () => void;
  onClose: () => void;
  onMinimize: () => void;
  onToggleMaximize: () => void;
  onMove: (x: number, y: number) => void;
  onResize: (w: number, h: number, x: number, y: number) => void;
  children: React.ReactNode;
}

const TOPBAR_H = 0; // windows live inside the desktop area, below the top bar

export default function Window({
  win,
  active,
  bounds,
  title,
  subtitle,
  icon,
  accent,
  onFocus,
  onClose,
  onMinimize,
  onToggleMaximize,
  onMove,
  onResize,
  children,
}: Props) {
  const dragRef = useRef<{ dx: number; dy: number } | null>(null);
  const resizeRef = useRef<{ sx: number; sy: number; w: number; h: number; x: number; y: number } | null>(null);

  const startDrag = useCallback(
    (e: React.PointerEvent) => {
      if (win.maximized) return;
      if (e.button !== 0) return;
      const target = e.target as HTMLElement;
      if (target.closest('button')) return;
      onFocus();
      dragRef.current = { dx: e.clientX - win.x, dy: e.clientY - win.y };
      const move = (ev: PointerEvent) => {
        const d = dragRef.current;
        if (!d) return;
        const nx = Math.min(Math.max(0, ev.clientX - d.dx), Math.max(0, bounds.w - 120));
        const ny = Math.min(Math.max(0, ev.clientY - d.dy - TOPBAR_H), Math.max(0, bounds.h - 48));
        onMove(nx, ny);
      };
      const up = () => {
        dragRef.current = null;
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
      };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
    },
    [win.maximized, win.x, win.y, bounds.w, bounds.h, onFocus, onMove],
  );

  const startResize = useCallback(
    (e: React.PointerEvent) => {
      if (win.maximized) return;
      e.stopPropagation();
      e.preventDefault();
      onFocus();
      resizeRef.current = { sx: e.clientX, sy: e.clientY, w: win.w, h: win.h, x: win.x, y: win.y };
      const move = (ev: PointerEvent) => {
        const r = resizeRef.current;
        if (!r) return;
        const nw = Math.min(Math.max(420, r.w + (ev.clientX - r.sx)), bounds.w - r.x);
        const nh = Math.min(Math.max(300, r.h + (ev.clientY - r.sy)), bounds.h - r.y);
        onResize(nw, nh, r.x, r.y);
      };
      const up = () => {
        resizeRef.current = null;
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
      };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
    },
    [win.maximized, win.w, win.h, win.x, win.y, bounds.w, bounds.h, onFocus, onResize],
  );

  const style: React.CSSProperties = win.maximized
    ? { left: 0, top: 0, width: bounds.w, height: bounds.h, zIndex: win.z }
    : { left: win.x, top: win.y, width: win.w, height: win.h, zIndex: win.z };

  return (
    <section
      className={`window ${active ? 'window-active' : ''} ${win.maximized ? 'window-max' : ''}`}
      style={style}
      onPointerDown={onFocus}
      role="dialog"
      aria-label={title}
    >
      <header className="window-bar" onPointerDown={startDrag} onDoubleClick={onToggleMaximize}>
        <div className="window-title">
          <span className="window-app-icon" style={{ color: accent ?? 'var(--blue)' }}>
            {icon}
          </span>
          <span className="window-title-text">
            {title}
            {subtitle && <em>{subtitle}</em>}
          </span>
        </div>
        <div className="window-controls">
          <button className="win-btn" onClick={onMinimize} aria-label="Minimize window" title="Minimize">
            <Minus size={14} />
          </button>
          <button
            className="win-btn"
            onClick={onToggleMaximize}
            aria-label={win.maximized ? 'Restore window' : 'Maximize window'}
            title={win.maximized ? 'Restore' : 'Maximize'}
          >
            {win.maximized ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
          </button>
          <button className="win-btn win-btn-close" onClick={onClose} aria-label="Close window" title="Close">
            <X size={14} />
          </button>
        </div>
      </header>
      <div className="window-content">{children}</div>
      {!win.maximized && (
        <div className="window-resize" onPointerDown={startResize} title="Resize window" />
      )}
    </section>
  );
}
