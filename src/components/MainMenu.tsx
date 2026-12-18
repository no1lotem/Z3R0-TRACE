import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Cpu,
  Lock,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Terminal,
  X,
} from 'lucide-react';
import { hasSave, useGame } from '../game/state';
import Tutorial from './Tutorial';
import { CASES, formatMoney } from '../data/cases';
import { getRankInfo } from '../data/ranks';
import type { GameState } from '../types';

const BOOT_LINES = [
  { t: 'zero-trace secure shell · v1.0.0', cls: 'dim' },
  { t: '$ zt-auth --session', cls: 'cmd' },
  { t: 'verifying workstation certificate ........ OK', cls: 'ok' },
  { t: 'mounting encrypted case vault ........... OK', cls: 'ok' },
  { t: 'spawning investigation sandbox .......... OK', cls: 'ok' },
  { t: 'active clients on retainer: 3', cls: 'out' },
  { t: 'pending case files: ZT-1147 · ZT-2031 · ZT-3096', cls: 'out' },
  { t: 'awaiting analyst ........................', cls: 'cmd' },
];

export default function MainMenu() {
  const { startNewCareer, continueCareer } = useGame();
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [confirmNew, setConfirmNew] = useState(false);
  const saved = useMemo<Partial<GameState> | null>(() => {
    if (!hasSave()) return null;
    try {
      const raw = localStorage.getItem('zero-trace-save-v1');
      return raw ? (JSON.parse(raw) as Partial<GameState>) : null;
    } catch {
      return null;
    }
  }, [tutorialOpen]);

  const handleNew = () => {
    if (saved) setConfirmNew(true);
    else startNewCareer();
  };

  return (
    <div className="menu-screen">
      <div className="menu-grid-bg" />
      <div className="menu-glow menu-glow-a" />
      <div className="menu-glow menu-glow-b" />
      <svg className="menu-nodes" viewBox="0 0 1400 800" preserveAspectRatio="none" aria-hidden="true">
        <g stroke="rgba(61,155,255,0.18)" strokeWidth="1" fill="none">
          <path d="M60 620 L240 520 L420 600 L610 470 L800 560 L980 430 L1180 500 L1340 380" />
          <path d="M240 520 L310 330 L520 260 L690 340 L880 220 L1080 290 L1260 170" />
          <path d="M420 600 L520 260 M690 340 L610 470 M880 220 L980 430 M1080 290 L1180 500" />
        </g>
        <g fill="#3d9bff">
          {[
            [60, 620], [240, 520], [420, 600], [610, 470], [800, 560], [980, 430], [1180, 500], [1340, 380],
            [310, 330], [520, 260], [690, 340], [880, 220], [1080, 290], [1260, 170],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 3.2 : 2} opacity={0.55}>
              <animate attributeName="opacity" values="0.25;0.85;0.25" dur={`${3 + (i % 5)}s`} repeatCount="indefinite" />
            </circle>
          ))}
        </g>
      </svg>

      <header className="menu-top">
        <div className="brand">
          <div className="brand-mark">
            <ShieldCheck size={18} />
          </div>
          <div>
            <div className="brand-name">ZERO TRACE</div>
            <div className="brand-sub">DIGITAL INVESTIGATIONS</div>
          </div>
        </div>
        <div className="menu-top-meta">
          <span className="pill pill-dim">
            <Lock size={12} /> LOCAL SAVE · OFFLINE
          </span>
        </div>
      </header>

      <main className="menu-main">
        <section className="menu-hero">
          <div className="menu-kicker">
            <span className="live-dot" /> CYBERSECURITY INVESTIGATION SIMULATOR
          </div>
          <h1 className="menu-title">
            ZERO<span>TRACE</span>
          </h1>
          <p className="menu-tagline">
            Someone got in. Someone left a trace. Your job is to find it before the trail goes cold.
          </p>
          <p className="menu-desc">
            Step into the workstation of a digital forensics analyst. Examine logs, map networks, recover hidden
            artifacts, and close three connected cases while a network called PHANTOM watches from the dark.
          </p>

          <div className="menu-actions">
            {saved && (
              <button className="btn btn-primary btn-lg" onClick={continueCareer}>
                <Play size={18} /> Continue Career
              </button>
            )}
            <button className={`btn btn-lg ${saved ? 'btn-secondary' : 'btn-primary'}`} onClick={handleNew}>
              {saved ? <RotateCcw size={18} /> : <ArrowRight size={18} />}
              {saved ? 'New Career' : 'Start Career'}
            </button>
            <button className="btn btn-ghost btn-lg" onClick={() => setTutorialOpen(true)}>
              <BookOpen size={18} /> How to Play
            </button>
          </div>

          {saved && (
            <div className="menu-save-card">
              <div className="menu-save-head">
                <span className="pill pill-blue">SAVED CAREER</span>
                <span className="dim">
                  {saved.casesSolved ?? 0} / {CASES.length} cases closed
                </span>
              </div>
              <div className="menu-save-grid">
                <div>
                  <span className="stat-label">CLEARANCE</span>
                  <strong>
                    L{getRankInfo(saved.xp ?? 0).level} · {getRankInfo(saved.xp ?? 0).name}
                  </strong>
                </div>
                <div>
                  <span className="stat-label">FUNDS</span>
                  <strong>{formatMoney(saved.money ?? 0)}</strong>
                </div>
                <div>
                  <span className="stat-label">REPUTATION</span>
                  <strong>{saved.reputation ?? 0}</strong>
                </div>
              </div>
            </div>
          )}

          <div className="menu-features">
            <div className="menu-feature">
              <Briefcase size={16} />
              <div>
                <strong>3 connected investigations</strong>
                <span>From a midnight VPN breach to the PHANTOM ledger</span>
              </div>
            </div>
            <div className="menu-feature">
              <Terminal size={16} />
              <div>
                <strong>7 workstation apps</strong>
                <span>Terminal, network map, logs, files, board, comms, case manager</span>
              </div>
            </div>
            <div className="menu-feature">
              <Sparkles size={16} />
              <div>
                <strong>6 clearance levels</strong>
                <span>Earn XP, buy upgrades, choose how the story ends</span>
              </div>
            </div>
          </div>
        </section>

        <section className="menu-visual">
          <div className="boot-card">
            <div className="boot-bar">
              <span className="win-dots">
                <i /> <i /> <i />
              </span>
              <span className="boot-title">zt-terminal — secure shell</span>
              <Cpu size={14} />
            </div>
            <div className="boot-body">
              {BOOT_LINES.map((line, i) => (
                <div key={i} className={`boot-line boot-${line.cls}`} style={{ animationDelay: `${0.25 + i * 0.22}s` }}>
                  {line.t}
                </div>
              ))}
              <div
                className="boot-line boot-cmd boot-cursor"
                style={{ animationDelay: `${0.25 + BOOT_LINES.length * 0.22}s` }}
              >
                $ <span className="boot-caret" />
              </div>
            </div>
          </div>

          <div className="menu-case-strip">
            {CASES.map((c, i) => (
              <div key={c.id} className="menu-case-chip">
                <div className="menu-case-num">{c.caseNumber}</div>
                <div className="menu-case-name">{c.title}</div>
                <div className="menu-case-meta">
                  <span className={`diff diff-${c.difficulty.toLowerCase()}`}>{c.difficulty}</span>
                  <span className="dim">0{i + 1}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="menu-foot">
        <span>All companies, people, systems, and network activity in ZERO TRACE are fictional and simulated.</span>
        <span className="dim">v1.0 · LOCAL SAVE</span>
      </footer>

      {tutorialOpen && <Tutorial onClose={() => setTutorialOpen(false)} />}

      {confirmNew && (
        <div className="modal-backdrop" onMouseDown={() => setConfirmNew(false)}>
          <div className="confirm-card" onMouseDown={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <button className="icon-btn confirm-close" onClick={() => setConfirmNew(false)} aria-label="Close">
              <X size={16} />
            </button>
            <h3>Start a new career?</h3>
            <p>
              Your saved career will be replaced. Your current clearance, funds, upgrades, and case results will be
              lost.
            </p>
            <div className="confirm-actions">
              <button className="btn btn-ghost" onClick={() => setConfirmNew(false)}>
                Keep my career
              </button>
              <button className="btn btn-danger" onClick={startNewCareer}>
                Replace and start new
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
