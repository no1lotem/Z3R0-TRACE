import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  BookOpen,
  Briefcase,
  Building2,
  Check,
  ChevronRight,
  Clock,
  DollarSign,
  FolderOpen,
  LayoutGrid,
  LogOut,
  MessageSquare,
  Network,
  Power,
  RotateCcw,
  ScrollText,
  ShieldCheck,
  Terminal,
  Trash2,
  X,
} from 'lucide-react';
import { useGame, type WindowState } from '../game/state';
import { formatClock, formatMoney, formatTime, getCase } from '../data/cases';
import { getRankInfo } from '../data/ranks';
import { unreadThreadCount } from '../data/comms';
import type { AppId } from '../types';
import Window from './Window';
import Tutorial from './Tutorial';
import TerminalApp from './apps/TerminalApp';
import NetworkApp from './apps/NetworkApp';
import LogsApp from './apps/LogsApp';
import FilesApp from './apps/FilesApp';
import BoardApp from './apps/BoardApp';
import CommsApp from './apps/CommsApp';
import CasesApp from './apps/CasesApp';
import HQApp from './apps/HQApp';

interface AppDef {
  id: AppId;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  color: string;
  desc: string;
  w: number;
  h: number;
}

const APPS: AppDef[] = [
  {
    id: 'cases',
    title: 'Case Manager',
    subtitle: 'Briefs · objectives · reports',
    icon: <Briefcase size={16} />,
    color: '#3d9bff',
    desc: 'Read case briefs and submit reports',
    w: 1040,
    h: 680,
  },
  {
    id: 'terminal',
    title: 'Terminal',
    subtitle: 'Simulated secure shell',
    icon: <Terminal size={16} />,
    color: '#42e2a2',
    desc: 'Run simulated lookups and trace commands',
    w: 780,
    h: 480,
  },
  {
    id: 'files',
    title: 'File Explorer',
    subtitle: 'Case vault',
    icon: <FolderOpen size={16} />,
    color: '#ffb454',
    desc: 'Read case files and hidden artifacts',
    w: 1000,
    h: 620,
  },
  {
    id: 'logs',
    title: 'Log Analyzer',
    subtitle: 'Searchable event records',
    icon: <ScrollText size={16} />,
    color: '#3d9bff',
    desc: 'Search logs, correlations, and timelines',
    w: 1080,
    h: 660,
  },
  {
    id: 'network',
    title: 'Network Monitor',
    subtitle: 'Topology · flows',
    icon: <Network size={16} />,
    color: '#3dd6f5',
    desc: 'Inspect hosts and network flows',
    w: 960,
    h: 640,
  },
  {
    id: 'board',
    title: 'Investigation Board',
    subtitle: 'Link people and evidence',
    icon: <LayoutGrid size={16} />,
    color: '#c084fc',
    desc: 'Connect entities to map the case',
    w: 1080,
    h: 690,
  },
  {
    id: 'comms',
    title: 'Communications',
    subtitle: 'Client channels',
    icon: <MessageSquare size={16} />,
    color: '#42e2a2',
    desc: 'Read client and encrypted messages',
    w: 880,
    h: 590,
  },
  {
    id: 'hq',
    title: 'HQ & Career',
    subtitle: 'Ranks · upgrades · dossier',
    icon: <Building2 size={16} />,
    color: '#ffb454',
    desc: 'Track clearance and buy upgrades',
    w: 940,
    h: 640,
  },
];

const appDef = (id: AppId) => APPS.find((a) => a.id === id) ?? APPS[0];

export default function Desktop() {
  const {
    state,
    now,
    exitToTitle,
    resetGame,
    setTutorialSeen,
    markNotificationRead,
    markAllNotificationsRead,
    clearNotifications,
  } = useGame();
  const [windows, setWindows] = useState<WindowState[]>([]);
  const [topZ, setTopZ] = useState(10);
  const [bounds, setBounds] = useState({ w: 1200, h: 720 });
  const [bellOpen, setBellOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const desktopRef = useRef<HTMLDivElement>(null);

  const activeApp = useMemo(() => {
    const visible = windows.filter((w) => !w.minimized);
    if (visible.length === 0) return null;
    return visible.reduce((a, b) => (a.z > b.z ? a : b)).app;
  }, [windows]);

  useEffect(() => {
    const el = desktopRef.current;
    if (!el) return;
    const measure = () => setBounds({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const close = () => {
      setBellOpen(false);
      setUserOpen(false);
    };
    window.addEventListener('pointerdown', close);
    return () => window.removeEventListener('pointerdown', close);
  }, []);

  // Open the tutorial automatically on the first visit.
  useEffect(() => {
    if (state && !state.tutorialSeen) setTutorialOpen(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const focusWindow = useCallback((id: string) => {
    setTopZ((z) => {
      const nz = z + 1;
      setWindows((ws) => ws.map((w) => (w.id === id ? { ...w, z: nz, minimized: false } : w)));
      return nz;
    });
  }, []);

  const openApp = useCallback(
    (app: AppId, payload?: Record<string, unknown>) => {
      setWindows((ws) => {
        const existing = ws.find((w) => w.app === app);
        if (existing) {
          setTopZ((z) => {
            const nz = z + 1;
            setWindows((cur) =>
              cur.map((w) =>
                w.id === existing.id ? { ...w, z: nz, minimized: false, payload: payload ?? w.payload } : w,
              ),
            );
            return nz;
          });
          return ws;
        }
        const def = appDef(app);
        const w = Math.min(def.w, Math.max(360, bounds.w - 24));
        const h = Math.min(def.h, Math.max(260, bounds.h - 24));
        const offset = (ws.length % 6) * 26;
        const x = Math.max(8, Math.min(bounds.w - w - 8, Math.round((bounds.w - w) / 2) - 60 + offset));
        const y = Math.max(8, Math.min(bounds.h - h - 8, Math.round((bounds.h - h) / 2) - 30 + offset));
        const nz = topZ + 1;
        setTopZ(nz);
        return [
          ...ws,
          {
            id: `${app}-${Date.now().toString(36)}`,
            app,
            x,
            y,
            w,
            h,
            z: nz,
            minimized: false,
            maximized: false,
            payload,
          },
        ];
      });
    },
    [bounds.w, bounds.h, topZ],
  );

  const closeWindow = (id: string) => setWindows((ws) => ws.filter((w) => w.id !== id));
  const minimizeWindow = (id: string) => setWindows((ws) => ws.map((w) => (w.id === id ? { ...w, minimized: true } : w)));
  const toggleMaximize = (id: string) =>
    setWindows((ws) => ws.map((w) => (w.id === id ? { ...w, maximized: !w.maximized } : w)));
  const moveWindow = (id: string, x: number, y: number) =>
    setWindows((ws) => ws.map((w) => (w.id === id ? { ...w, x, y } : w)));
  const resizeWindow = (id: string, w: number, h: number, x: number, y: number) =>
    setWindows((ws) => ws.map((win) => (win.id === id ? { ...win, w, h, x, y } : win)));

  if (!state) return null;

  const rank = getRankInfo(state.xp);
  const caseData = getCase(state.activeCaseId);
  const progress = state.caseProgress[state.activeCaseId];
  const inProgress = Boolean(progress?.startedAt && !progress.result);
  const elapsed = inProgress && progress?.startedAt ? Math.max(0, Math.round((now - progress.startedAt) / 1000)) : 0;
  const unread = state.notifications.filter((n) => !n.read).length;
  const unreadComms = unreadThreadCount(state);
  const running = new Set(windows.map((w) => w.app));

  const renderApp = (win: WindowState) => {
    switch (win.app) {
      case 'terminal':
        return <TerminalApp onOpenApp={(a) => openApp(a)} />;
      case 'network':
        return <NetworkApp />;
      case 'logs':
        return <LogsApp />;
      case 'files':
        return <FilesApp />;
      case 'board':
        return <BoardApp />;
      case 'comms':
        return <CommsApp />;
      case 'cases':
        return <CasesApp />;
      case 'hq':
        return <HQApp />;
      default:
        return null;
    }
  };

  return (
    <div className="desktop-root">
      {/* TOP BAR */}
      <header className="topbar">
        <div className="topbar-brand" onDoubleClick={() => openApp('cases')}>
          <div className="brand-mark brand-mark-sm">
            <ShieldCheck size={15} />
          </div>
          <div className="topbar-brand-text">
            <span className="topbar-name">ZERO TRACE</span>
            <span className="topbar-sub">INVESTIGATIONS</span>
          </div>
        </div>

        <button className="topbar-case" onClick={() => openApp('cases')} title="Open Case Manager">
          <span className="live-dot" />
          <span className="topbar-case-num mono">{caseData.caseNumber}</span>
          <span className="topbar-case-title">{caseData.title}</span>
          {inProgress && (
            <span className="topbar-timer mono">
              <Clock size={12} /> {formatTime(elapsed)}
            </span>
          )}
        </button>

        <div className="topbar-right">
          <div className="topbar-stat" title="Funds">
            <DollarSign size={14} />
            <span className="mono">{formatMoney(state.money)}</span>
          </div>
          <button className="topbar-rank" onClick={() => openApp('hq')} title="Open HQ & Career">
            <span className="rank-chip">L{rank.level}</span>
            <span className="topbar-rank-text">
              <strong>{rank.name}</strong>
              <em className="mono">{state.xp} XP</em>
            </span>
          </button>
          <div className="topbar-pop-wrap" onPointerDown={(e) => e.stopPropagation()}>
            <button
              className={`topbar-icon ${bellOpen ? 'topbar-icon-active' : ''}`}
              onClick={() => {
                setBellOpen((v) => !v);
                setUserOpen(false);
              }}
              aria-label="Notifications"
              title="Notifications"
            >
              <Bell size={17} />
              {unread > 0 && <span className="badge-count">{unread}</span>}
            </button>
            {bellOpen && (
              <div className="notif-panel">
                <div className="notif-head">
                  <strong>Notifications</strong>
                  <div className="notif-head-actions">
                    <button className="link-btn" onClick={markAllNotificationsRead}>
                      <Check size={12} /> Mark all read
                    </button>
                    <button className="link-btn" onClick={clearNotifications}>
                      <Trash2 size={12} /> Clear
                    </button>
                  </div>
                </div>
                <div className="notif-list">
                  {state.notifications.length === 0 && (
                    <div className="notif-empty">No notifications yet. Your case alerts will appear here.</div>
                  )}
                  {state.notifications.map((n) => (
                    <button
                      key={n.id}
                      className={`notif-item notif-${n.kind} ${n.read ? 'notif-read' : ''}`}
                      onClick={() => markNotificationRead(n.id)}
                    >
                      <span className="notif-dot" />
                      <span className="notif-body">
                        <span className="notif-title">{n.title}</span>
                        <span className="notif-text">{n.text}</span>
                        <span className="notif-time mono">{formatClock(n.ts)}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div className="topbar-pop-wrap" onPointerDown={(e) => e.stopPropagation()}>
            <button
              className={`topbar-icon ${userOpen ? 'topbar-icon-active' : ''}`}
              onClick={() => {
                setUserOpen((v) => !v);
                setBellOpen(false);
              }}
              aria-label="Session menu"
              title="Session menu"
            >
              <Power size={16} />
            </button>
            {userOpen && (
              <div className="user-menu">
                <div className="user-menu-head">
                  <div className="user-menu-name">Analyst session</div>
                  <div className="user-menu-sub">
                    {rank.clearance} · save is local
                  </div>
                </div>
                <button
                  className="user-menu-item"
                  onClick={() => {
                    setUserOpen(false);
                    setTutorialOpen(true);
                  }}
                >
                  <BookOpen size={15} /> How to play
                </button>
                <button
                  className="user-menu-item"
                  onClick={() => {
                    setUserOpen(false);
                    openApp('hq');
                  }}
                >
                  <Building2 size={15} /> HQ &amp; Career
                </button>
                <button
                  className="user-menu-item"
                  onClick={() => {
                    setUserOpen(false);
                    exitToTitle();
                  }}
                >
                  <LogOut size={15} /> Save &amp; exit to title
                </button>
                <button
                  className="user-menu-item user-menu-danger"
                  onClick={() => {
                    setUserOpen(false);
                    setConfirmReset(true);
                  }}
                >
                  <RotateCcw size={15} /> Reset career
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* DESKTOP AREA */}
      <div className="desktop-area" ref={desktopRef}>
        <div className="desk-icons">
          {APPS.map((a) => (
            <button key={a.id} className="desk-icon" onClick={() => openApp(a.id)} title={a.desc}>
              <span className="desk-icon-tile" style={{ color: a.color, borderColor: `${a.color}44` }}>
                {a.icon}
                {a.id === 'comms' && unreadComms > 0 && <span className="badge-count badge-desk">{unreadComms}</span>}
                {running.has(a.id) && <i className="desk-running" />}
              </span>
              <span className="desk-icon-label">{a.title}</span>
            </button>
          ))}
        </div>

        <div className="desk-widget">
          <div className="desk-widget-day">
            {new Date(now).toLocaleDateString('en-US', { weekday: 'long' })}
          </div>
          <div className="desk-widget-date">
            {new Date(now).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
          </div>
          <div className="desk-widget-time mono">{formatClock(now)}</div>
          <div className="desk-widget-sep" />
          <div className="desk-widget-line">
            <span>FUNDS</span>
            <strong className="mono">{formatMoney(state.money)}</strong>
          </div>
          <div className="desk-widget-line">
            <span>REPUTATION</span>
            <strong className="mono">{state.reputation}</strong>
          </div>
          <div className="desk-widget-line">
            <span>CASES CLOSED</span>
            <strong className="mono">
              {state.casesSolved} / 3
            </strong>
          </div>
          <button className="btn btn-secondary btn-sm desk-widget-btn" onClick={() => openApp(state.casesSolved === 0 ? 'cases' : 'hq')}>
            {state.casesSolved === 0 ? 'Open Case Manager' : 'Open HQ'} <ChevronRight size={14} />
          </button>
        </div>

        {windows.map((win) => {
          const def = appDef(win.app);
          if (win.minimized) return null;
          return (
            <Window
              key={win.id}
              win={win}
              active={activeApp === win.app}
              bounds={bounds}
              title={def.title}
              subtitle={def.subtitle}
              icon={def.icon}
              accent={def.color}
              onFocus={() => focusWindow(win.id)}
              onClose={() => closeWindow(win.id)}
              onMinimize={() => minimizeWindow(win.id)}
              onToggleMaximize={() => toggleMaximize(win.id)}
              onMove={(x, y) => moveWindow(win.id, x, y)}
              onResize={(w, h, x, y) => resizeWindow(win.id, w, h, x, y)}
            >
              {renderApp(win)}
            </Window>
          );
        })}
        {/* DESKTOP_OVERLAYS */}
      </div>

      {/* DOCK */}
      <footer className="dock">
        <div className="dock-apps">
          {APPS.map((a) => {
            const win = windows.find((w) => w.app === a.id);
            return (
              <button
                key={a.id}
                className={`dock-btn ${activeApp === a.id ? 'dock-active' : ''} ${win ? 'dock-open' : ''}`}
                onClick={() => openApp(a.id)}
                title={a.title}
                aria-label={a.title}
              >
                <span style={{ color: a.color }}>{a.icon}</span>
                {a.id === 'comms' && unreadComms > 0 && <span className="badge-count badge-dock">{unreadComms}</span>}
                {win && <i className="dock-indicator" />}
              </button>
            );
          })}
        </div>
        <div className="dock-right">
          <span className="dock-hint">All activity is simulated · no real systems are contacted</span>
        </div>
      </footer>

      {tutorialOpen && (
        <Tutorial
          onClose={() => {
            setTutorialOpen(false);
            setTutorialSeen();
          }}
        />
      )}

      {confirmReset && (
        <div className="modal-backdrop" onMouseDown={() => setConfirmReset(false)}>
          <div className="confirm-card" onMouseDown={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <button className="icon-btn confirm-close" onClick={() => setConfirmReset(false)} aria-label="Close">
              <X size={16} />
            </button>
            <h3>Reset your career?</h3>
            <p>
              This deletes your local save: clearance, funds, upgrades, evidence, reports, and case results. You cannot
              undo this.
            </p>
            <div className="confirm-actions">
              <button className="btn btn-ghost" onClick={() => setConfirmReset(false)}>
                Keep my career
              </button>
              <button className="btn btn-danger" onClick={resetGame}>
                Delete save and reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
