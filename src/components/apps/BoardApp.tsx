import { useMemo, useRef, useState } from 'react';
import {
  Building2,
  CircleDot,
  GitBranch,
  HelpCircle,
  Link2,
  Lock,
  Package,
  Server,
  Trash2,
  Unlink,
  User,
} from 'lucide-react';
import { useGame } from '../../game/state';
import { getCase } from '../../data/cases';
import type { BoardEntity, BoardLink } from '../../types';

const CARD_W = 200;
const CARD_H = 92;
const COLS = 4;
const COL_GAP = 60;
const ROW_GAP = 78;
const PAD_X = 56;
const PAD_Y = 48;

const KIND_ICON: Record<BoardEntity['kind'], React.ReactNode> = {
  person: <User size={14} />,
  org: <Building2 size={14} />,
  account: <CircleDot size={14} />,
  infra: <Server size={14} />,
  artifact: <Package size={14} />,
  mystery: <HelpCircle size={14} />,
};

const KIND_COLOR: Record<BoardEntity['kind'], string> = {
  person: '#3d9bff',
  org: '#42e2a2',
  account: '#c084fc',
  infra: '#3dd6f5',
  artifact: '#ffb454',
  mystery: '#ff6174',
};

const LINK_META: Record<BoardLink['kind'], { label: string; color: string; desc: string }> = {
  associates: { label: 'Associates', color: '#3d9bff', desc: 'Two entities work together or know each other' },
  supports: { label: 'Supports', color: '#42e2a2', desc: 'One entity provides access, data, or cover for the other' },
  contradicts: { label: 'Contradicts', color: '#ffb454', desc: 'Two facts or claims conflict' },
};

function defaultPosition(index: number): { x: number; y: number } {
  const col = index % COLS;
  const row = Math.floor(index / COLS);
  return {
    x: PAD_X + col * (CARD_W + COL_GAP),
    y: PAD_Y + row * (CARD_H + ROW_GAP) + (col % 2 === 1 ? 26 : 0),
  };
}

export default function BoardApp() {
  const { state, addBoardLink, removeBoardLink, setBoardPosition, pushToast } = useGame();
  const caseData = useMemo(() => getCase(state?.activeCaseId ?? 'case-001'), [state?.activeCaseId]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [connectMode, setConnectMode] = useState(false);
  const [linkKind, setLinkKind] = useState<BoardLink['kind']>('associates');
  const [pendingFrom, setPendingFrom] = useState<string | null>(null);
  const [drag, setDrag] = useState<{ id: string; x: number; y: number } | null>(null);
  const dragOrigin = useRef<{ ox: number; oy: number; sx: number; sy: number } | null>(null);

  const found = state?.discoveredEvidence[caseData.id] ?? [];
  const links = state?.boardLinks[caseData.id] ?? [];
  const storedPositions = state?.boardPositions[caseData.id] ?? {};

  const canvas = useMemo(() => {
    const rows = Math.ceil(caseData.entities.length / COLS);
    return {
      w: PAD_X * 2 + COLS * CARD_W + (COLS - 1) * COL_GAP,
      h: PAD_Y * 2 + rows * CARD_H + (rows - 1) * ROW_GAP + 60,
    };
  }, [caseData.entities.length]);

  const posOf = (entity: BoardEntity, index: number) => {
    if (drag && drag.id === entity.id) return { x: drag.x, y: drag.y };
    return storedPositions[entity.id] ?? defaultPosition(index);
  };

  const isLocked = (e: BoardEntity) =>
    Boolean(e.revealOnEvidence && e.revealOnEvidence.length > 0 && !e.revealOnEvidence.some((id) => found.includes(id)));

  const selected = selectedId ? caseData.entities.find((e) => e.id === selectedId) ?? null : null;

  const startDrag = (e: React.PointerEvent, entity: BoardEntity, index: number) => {
    if (connectMode || (e.target as HTMLElement).closest('button') || isLocked(entity)) return;
    const pos = posOf(entity, index);
    dragOrigin.current = { ox: pos.x, oy: pos.y, sx: e.clientX, sy: e.clientY };
    setSelectedId(entity.id);
    const move = (ev: PointerEvent) => {
      const d = dragOrigin.current;
      if (!d) return;
      setDrag({
        id: entity.id,
        x: Math.max(0, Math.min(canvas.w - CARD_W, d.ox + ev.clientX - d.sx)),
        y: Math.max(0, Math.min(canvas.h - CARD_H, d.oy + ev.clientY - d.sy)),
      });
    };
    const up = (ev: PointerEvent) => {
      const d = dragOrigin.current;
      dragOrigin.current = null;
      if (d) {
        const nx = Math.max(0, Math.min(canvas.w - CARD_W, d.ox + ev.clientX - d.sx));
        const ny = Math.max(0, Math.min(canvas.h - CARD_H, d.oy + ev.clientY - d.sy));
        if (Math.abs(nx - d.ox) > 3 || Math.abs(ny - d.oy) > 3) setBoardPosition(caseData.id, entity.id, nx, ny);
      }
      setDrag(null);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

  const handleCardClick = (entity: BoardEntity) => {
    if (isLocked(entity)) {
      setSelectedId(entity.id);
      return;
    }
    if (!connectMode) {
      setSelectedId(entity.id);
      return;
    }
    if (!pendingFrom) {
      setPendingFrom(entity.id);
      setSelectedId(entity.id);
      return;
    }
    if (pendingFrom === entity.id) {
      setPendingFrom(null);
      return;
    }
    const ok = addBoardLink(caseData.id, pendingFrom, entity.id, linkKind);
    if (ok) {
      const a = caseData.entities.find((x) => x.id === pendingFrom)?.label ?? '';
      pushToast('Link created', 'success', `${a} — ${entity.label} (${LINK_META[linkKind].label})`);
    } else {
      pushToast('Link already exists', 'info', 'These two cards are already connected.');
    }
    setPendingFrom(null);
  };

  const entityById = (id: string) => caseData.entities.find((x) => x.id === id);

  return (
    <div className="app-col board-app">
      <div className="app-toolbar">
        <div className="seg-tabs">
          <button
            className={`seg ${!connectMode ? 'seg-active' : ''}`}
            onClick={() => {
              setConnectMode(false);
              setPendingFrom(null);
            }}
          >
            <User size={14} /> Inspect &amp; move
          </button>
          <button
            className={`seg ${connectMode ? 'seg-active seg-connect' : ''}`}
            onClick={() => {
              setConnectMode(true);
              setPendingFrom(null);
            }}
          >
            <Link2 size={14} /> Connect cards
          </button>
        </div>
        {connectMode && (
          <div className="chip-row board-kinds">
            {(Object.keys(LINK_META) as BoardLink['kind'][]).map((k) => (
              <button
                key={k}
                className={`chip ${linkKind === k ? 'chip-active' : ''}`}
                style={linkKind === k ? { borderColor: LINK_META[k].color, color: LINK_META[k].color } : undefined}
                onClick={() => setLinkKind(k)}
                title={LINK_META[k].desc}
              >
                <i className="dot" style={{ background: LINK_META[k].color }} /> {LINK_META[k].label}
              </button>
            ))}
          </div>
        )}
        <div className="toolbar-meta">
          <span className="pill pill-dim">
            <GitBranch size={12} /> {links.length} link{links.length === 1 ? '' : 's'}
          </span>
        </div>
      </div>

      {connectMode && (
        <div className="board-hint">
          <Link2 size={14} />
          {pendingFrom
            ? `Now click the second card to link it with "${entityById(pendingFrom)?.label ?? 'card'}".`
            : `Click a first card. Link type: ${LINK_META[linkKind].label} — ${LINK_META[linkKind].desc}.`}
          {pendingFrom && (
            <button className="btn btn-ghost btn-sm" onClick={() => setPendingFrom(null)}>
              Cancel
            </button>
          )}
        </div>
      )}
      <div className="board-layout">
        <div className="board-scroll">
          <div className="board-canvas" style={{ width: canvas.w, height: canvas.h }}>
            <svg className="board-lines" width={canvas.w} height={canvas.h}>
              {links.map((l) => {
                const ia = caseData.entities.findIndex((e) => e.id === l.from);
                const ib = caseData.entities.findIndex((e) => e.id === l.to);
                const a = caseData.entities[ia];
                const b = caseData.entities[ib];
                if (!a || !b || ia < 0 || ib < 0) return null;
                const pa = posOf(a, ia);
                const pb = posOf(b, ib);
                const x1 = pa.x + CARD_W / 2;
                const y1 = pa.y + CARD_H / 2;
                const x2 = pb.x + CARD_W / 2;
                const y2 = pb.y + CARD_H / 2;
                const color = LINK_META[l.kind].color;
                return (
                  <g key={l.id} className="board-link" onClick={() => removeBoardLink(caseData.id, l.id)}>
                    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={2} strokeOpacity={0.85} strokeDasharray={l.kind === 'contradicts' ? '7 5' : undefined} />
                    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="transparent" strokeWidth={16} />
                    <circle cx={(x1 + x2) / 2} cy={(y1 + y2) / 2} r={4.5} fill={color} />
                  </g>
                );
              })}
            </svg>

            {caseData.entities.map((e, i) => {
              const pos = posOf(e, i);
              const locked = isLocked(e);
              const isSelected = selectedId === e.id;
              const isPending = pendingFrom === e.id;
              const color = locked ? '#56657f' : KIND_COLOR[e.kind];
              return (
                <div
                  key={e.id}
                  className={`board-card ${isSelected ? 'board-card-selected' : ''} ${locked ? 'board-card-locked' : ''} ${isPending ? 'board-card-pending' : ''} ${connectMode ? 'board-card-connectable' : ''}`}
                  style={{ left: pos.x, top: pos.y, width: CARD_W, height: CARD_H, borderColor: isSelected || isPending ? color : undefined }}
                  onPointerDown={(ev) => startDrag(ev, e, i)}
                  onClick={() => handleCardClick(e)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(ev) => {
                    if (ev.key === 'Enter' || ev.key === ' ') handleCardClick(e);
                  }}
                >
                  <div className="board-card-top">
                    <span className="board-card-kind" style={{ color }}>
                      {locked ? <Lock size={13} /> : KIND_ICON[e.kind]}
                      <span>{locked ? 'LOCKED' : e.kind.toUpperCase()}</span>
                    </span>
                    {isPending && <span className="board-pending-tag">START</span>}
                  </div>
                  <div className="board-card-label">{locked ? 'Unidentified entity' : e.label}</div>
                  <div className="board-card-sub">{locked ? 'Recover more evidence to reveal' : e.sublabel}</div>
                </div>
              );
            })}
          </div>
        </div>

        <aside className="board-side">
          {selected ? (
            <div className="detail-panel">
              {isLocked(selected) ? (
                <>
                  <div className="detail-kicker" style={{ color: '#ff6174' }}>
                    LOCKED ENTITY
                  </div>
                  <h3 className="detail-title">Unidentified entity</h3>
                  <p className="detail-text">
                    This card is tied to evidence you have not recovered yet. Search every app — including hidden files
                    and the terminal — to reveal it.
                  </p>
                </>
              ) : (
                <>
                  <div className="detail-kicker" style={{ color: KIND_COLOR[selected.kind] }}>
                    {selected.kind.toUpperCase()}
                  </div>
                  <h3 className="detail-title">{selected.label}</h3>
                  <div className="detail-sub">{selected.sublabel}</div>
                  <p className="detail-text">{selected.detail}</p>
                </>
              )}
            </div>
          ) : (
            <div className="detail-empty">
              <GitBranch size={22} />
              <h4>Build the theory</h4>
              <p>
                Drag cards to arrange them. Switch to <strong>Connect cards</strong>, pick a link type, then click two
                cards to join them. Click a link line to remove it.
              </p>
            </div>
          )}

          <div className="board-links-panel">
            <div className="board-side-title">
              <Unlink size={13} /> CONNECTIONS ({links.length})
            </div>
            {links.length === 0 ? (
              <p className="dim small">No links yet. Connect the cards that explain how the incident happened.</p>
            ) : (
              <ul className="board-link-list">
                {links.map((l) => (
                  <li key={l.id}>
                    <span className="dot" style={{ background: LINK_META[l.kind].color }} />
                    <span className="board-link-text">
                      {entityById(l.from)?.label ?? '?'} ↔ {entityById(l.to)?.label ?? '?'}
                      <em>{LINK_META[l.kind].label}</em>
                    </span>
                    <button
                      className="icon-btn"
                      onClick={() => removeBoardLink(caseData.id, l.id)}
                      aria-label="Remove link"
                      title="Remove link"
                    >
                      <Trash2 size={13} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="board-legend">
            {Object.entries(KIND_COLOR).map(([k, c]) => (
              <span key={k}>
                <i style={{ background: c }} /> {k}
              </span>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
