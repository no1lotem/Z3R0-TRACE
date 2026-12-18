import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type {
  AppId,
  AppNotification,
  BoardLink,
  CaseProgress,
  CaseResult,
  GameState,
} from '../types';
import { CASES, getCase } from '../data/cases';
import { getRankInfo } from '../data/ranks';
import { UPGRADES } from '../data/upgrades';
import { COMMS_THREADS, conditionMet } from '../data/comms';
import { computeResult, rankUpBetween, type SubmitInput } from './scoring';

const SAVE_KEY = 'zero-trace-save-v1';
const STATE_VERSION = 1;

export type Screen = 'menu' | 'game';

export interface Toast {
  id: string;
  title: string;
  text?: string;
  kind: 'info' | 'success' | 'warning' | 'phantom';
}

export interface WindowState {
  id: string;
  app: AppId;
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
  minimized: boolean;
  maximized: boolean;
  payload?: Record<string, unknown>;
}

interface GameContextValue {
  state: GameState | null;
  screen: Screen;
  toasts: Toast[];
  now: number;
  startNewCareer: () => void;
  continueCareer: () => void;
  exitToTitle: () => void;
  resetGame: () => void;
  setTutorialSeen: () => void;
  startCase: (caseId: string) => void;
  setActiveCase: (caseId: string) => void;
  discoverEvidence: (caseId: string, evidenceId: string) => boolean;
  addBoardLink: (caseId: string, from: string, to: string, kind: BoardLink['kind']) => boolean;
  removeBoardLink: (caseId: string, linkId: string) => void;
  setBoardPosition: (caseId: string, entityId: string, x: number, y: number) => void;
  markMessagesSeen: (ids: string[]) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  clearNotifications: () => void;
  submitReport: (caseId: string, input: Omit<SubmitInput, 'elapsedSeconds'>) => CaseResult | null;
  chooseDecision: (caseId: string, optionIndex: number) => void;
  buyUpgrade: (upgradeId: string) => boolean;
  pushToast: (title: string, kind?: Toast['kind'], text?: string) => void;
  dismissToast: (id: string) => void;
  isCaseUnlocked: (caseId: string) => boolean;
  caseLockReason: (caseId: string) => string | null;
}

const GameContext = createContext<GameContextValue | null>(null);

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function makeNotification(
  title: string,
  text: string,
  kind: AppNotification['kind'] = 'info',
): AppNotification {
  return { id: uid('n'), title, text, ts: Date.now(), kind, read: false };
}

function freshState(): GameState {
  const now = Date.now();
  const notifications: AppNotification[] = [
    makeNotification('Welcome to ZERO TRACE', 'Open the Tutorial and Case Manager to begin your first investigation.', 'info'),
  ];
  return {
    version: STATE_VERSION,
    money: 0,
    xp: 0,
    reputation: 0,
    totalEarned: 0,
    casesSolved: 0,
    completedCases: [],
    caseProgress: {},
    discoveredEvidence: {},
    boardLinks: {},
    boardPositions: {},
    notifications,
    seenMessages: [],
    tutorialSeen: false,
    upgrades: [],
    activeCaseId: CASES[0].id,
    createdAt: now,
    lastSavedAt: now,
  };
}

function loadState(): GameState | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<GameState>;
    if (!parsed || typeof parsed !== 'object') return null;
    const base = freshState();
    const merged: GameState = {
      ...base,
      ...parsed,
      version: STATE_VERSION,
      completedCases: Array.isArray(parsed.completedCases) ? parsed.completedCases : [],
      upgrades: Array.isArray(parsed.upgrades) ? parsed.upgrades : [],
      seenMessages: Array.isArray(parsed.seenMessages) ? parsed.seenMessages : [],
      notifications: Array.isArray(parsed.notifications) ? parsed.notifications : base.notifications,
      caseProgress: parsed.caseProgress ?? {},
      discoveredEvidence: parsed.discoveredEvidence ?? {},
      boardLinks: parsed.boardLinks ?? {},
      boardPositions: parsed.boardPositions ?? {},
    };
    return merged;
  } catch {
    return null;
  }
}

function saveState(state: GameState): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ ...state, lastSavedAt: Date.now() }));
  } catch {
    // Storage can fail (private mode, quota). The game continues in memory.
  }
}

function addNotification(
  state: GameState,
  title: string,
  text: string,
  kind: AppNotification['kind'] = 'info',
): GameState {
  return {
    ...state,
    notifications: [makeNotification(title, text, kind), ...state.notifications].slice(0, 40),
  };
}

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<GameState | null>(null);
  const [screen, setScreen] = useState<Screen>('menu');
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [now, setNow] = useState<number>(Date.now());
  const stateRef = useRef<GameState | null>(null);
  stateRef.current = state;

  // Tick for live clocks once per second while in game.
  useEffect(() => {
    if (screen !== 'game') return;
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [screen]);

  // Persist on every state change (debounced by microtask-friendly timer).
  useEffect(() => {
    if (!state) return;
    const t = window.setTimeout(() => saveState(state), 120);
    return () => window.clearTimeout(t);
  }, [state]);

  // Flush save when the tab hides or closes.
  useEffect(() => {
    const flush = () => {
      if (stateRef.current) saveState(stateRef.current);
    };
    window.addEventListener('beforeunload', flush);
    document.addEventListener('visibilitychange', flush);
    return () => {
      window.removeEventListener('beforeunload', flush);
      document.removeEventListener('visibilitychange', flush);
    };
  }, []);

  const pushToast = useCallback((title: string, kind: Toast['kind'] = 'info', text?: string) => {
    const id = uid('t');
    setToasts((prev) => [...prev.slice(-3), { id, title, kind, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const startNewCareer = useCallback(() => {
    const fresh = freshState();
    setState(fresh);
    saveState(fresh);
    setScreen('game');
    setNow(Date.now());
  }, []);

  const continueCareer = useCallback(() => {
    const loaded = loadState();
    if (loaded) {
      setState(loaded);
      setScreen('game');
      setNow(Date.now());
    } else {
      startNewCareer();
    }
  }, [startNewCareer]);

  const exitToTitle = useCallback(() => {
    if (stateRef.current) saveState(stateRef.current);
    setScreen('menu');
  }, []);

  const resetGame = useCallback(() => {
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch {
      // ignore
    }
    setState(null);
    setScreen('menu');
    setToasts([]);
  }, []);

  const setTutorialSeen = useCallback(() => {
    setState((prev) => (prev ? { ...prev, tutorialSeen: true } : prev));
  }, []);

  const isCaseUnlocked = useCallback(
    (caseId: string): boolean => {
      const c = getCase(caseId);
      const s = stateRef.current;
      if (!s) return false;
      if (getRankInfo(s.xp).level < c.requiredRank) return false;
      if (c.requiresCase && !s.completedCases.includes(c.requiresCase)) return false;
      return true;
    },
    [],
  );

  const caseLockReason = useCallback(
    (caseId: string): string | null => {
      const c = getCase(caseId);
      const s = stateRef.current;
      if (!s) return 'Start a career to unlock cases.';
      const rank = getRankInfo(s.xp);
      if (rank.level < c.requiredRank) {
        return `Requires clearance level ${c.requiredRank}.`;
      }
      if (c.requiresCase && !s.completedCases.includes(c.requiresCase)) {
        const prev = getCase(c.requiresCase);
        return `Complete ${prev.caseNumber} · ${prev.title} first.`;
      }
      return null;
    },
    [],
  );

  const startCase = useCallback((caseId: string) => {
    const c = getCase(caseId);
    setState((prev) => {
      if (!prev) return prev;
      const existing: CaseProgress | undefined = prev.caseProgress[caseId];
      // Resume an in-progress attempt without resetting evidence.
      if (existing?.startedAt && !existing.result) {
        return { ...prev, activeCaseId: caseId };
      }
      let next: GameState = {
        ...prev,
        activeCaseId: caseId,
        caseProgress: { ...prev.caseProgress, [caseId]: { startedAt: Date.now() } },
        discoveredEvidence: { ...prev.discoveredEvidence, [caseId]: [] },
        boardLinks: { ...prev.boardLinks, [caseId]: [] },
        boardPositions: { ...prev.boardPositions, [caseId]: {} },
      };
      const alreadyKnown = prev.completedCases.includes(caseId);
      next = addNotification(
        next,
        alreadyKnown ? `Reopened ${c.caseNumber}` : `Case started: ${c.caseNumber}`,
        alreadyKnown
          ? `${c.title} has been reset for a fresh attempt.`
          : `${c.title} — ${c.client}. Review the brief, then follow the evidence.`,
        'info',
      );
      return next;
    });
    setNow(Date.now());
  }, []);

  const setActiveCase = useCallback((caseId: string) => {
    setState((prev) => (prev ? { ...prev, activeCaseId: caseId } : prev));
  }, []);

  const discoverEvidence = useCallback((caseId: string, evidenceId: string): boolean => {
    let added = false;
    setState((prev) => {
      if (!prev) return prev;
      const list = prev.discoveredEvidence[caseId] ?? [];
      if (list.includes(evidenceId)) return prev;
      added = true;
      const c = getCase(caseId);
      const meta = c.evidence.find((e) => e.id === evidenceId);
      let next: GameState = {
        ...prev,
        discoveredEvidence: { ...prev.discoveredEvidence, [caseId]: [...list, evidenceId] },
      };
      if (meta) {
        next = addNotification(
          next,
          `Evidence logged: ${meta.title}`,
          meta.summary,
          meta.phantom ? 'phantom' : 'info',
        );
        // Mark case started if it was not started yet.
        if (!next.caseProgress[caseId]?.startedAt) {
          next = {
            ...next,
            caseProgress: { ...next.caseProgress, [caseId]: { startedAt: Date.now() } },
          };
        }
      }
      return next;
    });
    return added;
  }, []);

  const addBoardLink = useCallback(
    (caseId: string, from: string, to: string, kind: BoardLink['kind']): boolean => {
      let added = false;
      setState((prev) => {
        if (!prev) return prev;
        const links = prev.boardLinks[caseId] ?? [];
        if (from === to) return prev;
        const exists = links.some(
          (l) => (l.from === from && l.to === to) || (l.from === to && l.to === from),
        );
        if (exists) return prev;
        added = true;
        const link: BoardLink = { id: uid('link'), from, to, kind };
        return {
          ...prev,
          boardLinks: { ...prev.boardLinks, [caseId]: [...links, link] },
        };
      });
      return added;
    },
    [],
  );

  const removeBoardLink = useCallback((caseId: string, linkId: string) => {
    setState((prev) => {
      if (!prev) return prev;
      const links = prev.boardLinks[caseId] ?? [];
      return {
        ...prev,
        boardLinks: { ...prev.boardLinks, [caseId]: links.filter((l) => l.id !== linkId) },
      };
    });
  }, []);

  const setBoardPosition = useCallback((caseId: string, entityId: string, x: number, y: number) => {
    setState((prev) => {
      if (!prev) return prev;
      const positions = prev.boardPositions[caseId] ?? {};
      return {
        ...prev,
        boardPositions: {
          ...prev.boardPositions,
          [caseId]: { ...positions, [entityId]: { x, y } },
        },
      };
    });
  }, []);

  const markMessagesSeen = useCallback((ids: string[]) => {
    setState((prev) => {
      if (!prev) return prev;
      const newIds = ids.filter((id) => !prev.seenMessages.includes(id));
      if (newIds.length === 0) return prev;
      return { ...prev, seenMessages: [...prev.seenMessages, ...newIds] };
    });
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) =>
      prev
        ? {
            ...prev,
            notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
          }
        : prev,
    );
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) =>
      prev ? { ...prev, notifications: prev.notifications.map((n) => ({ ...n, read: true })) } : prev,
    );
  }, []);

  const clearNotifications = useCallback(() => {
    setState((prev) => (prev ? { ...prev, notifications: [] } : prev));
  }, []);

  const submitReport = useCallback(
    (caseId: string, input: Omit<SubmitInput, 'elapsedSeconds'>): CaseResult | null => {
      const prev = stateRef.current;
      if (!prev) return null;
      const c = getCase(caseId);
      const startedAt = prev.caseProgress[caseId]?.startedAt ?? Date.now();
      const elapsedSeconds = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
      const result = computeResult(c, prev, { ...input, elapsedSeconds });
      const prevLevel = getRankInfo(prev.xp).level;

      setState((s) => {
        if (!s) return s;
        let next: GameState = {
          ...s,
          money: s.money + result.payout,
          totalEarned: s.totalEarned + result.payout,
          xp: s.xp + result.xp,
          reputation: s.reputation + result.rep,
          casesSolved: s.completedCases.includes(caseId) ? s.casesSolved : s.casesSolved + 1,
          completedCases: s.completedCases.includes(caseId)
            ? s.completedCases
            : [...s.completedCases, caseId],
          caseProgress: {
            ...s.caseProgress,
            [caseId]: { startedAt, completedAt: result.submittedAt, result },
          },
        };
        next = addNotification(
          next,
          `Case closed: ${c.caseNumber} — Grade ${result.grade}`,
          `${c.title} scored ${result.score}/100. Payout $${result.payout.toLocaleString('en-US')}, +${result.xp} XP, +${result.rep} reputation.`,
          'success',
        );
        const newLevel = getRankInfo(next.xp).level;
        const ups = rankUpBetween(prev.xp, next.xp);
        for (const lv of ups) {
          const rank = getRankInfo(lv >= 6 ? 99999 : [0, 150, 500, 1100, 1800, 2600][lv - 2]);
          next = addNotification(
            next,
            `Clearance upgrade: Level ${lv} — ${rank.name}`,
            rank.unlocks,
            'success',
          );
        }
        if (newLevel === 6 && prevLevel < 6) {
          next = addNotification(
            next,
            'Director dossier unlocked',
            'Elite clearance granted. Read the PHANTOM dossier in HQ.',
            'phantom',
          );
        }
        return next;
      });
      return result;
    },
    [],
  );

  const chooseDecision = useCallback((caseId: string, optionIndex: number) => {
    const c = getCase(caseId);
    const option = c.decision?.options[optionIndex];
    if (!option) return;
    setState((prev) => {
      if (!prev) return prev;
      const progress = prev.caseProgress[caseId];
      if (!progress?.result) return prev;
      let next: GameState = {
        ...prev,
        ending: optionIndex === 0 ? 'handoff' : optionIndex === 1 ? 'watch' : 'open',
        caseProgress: {
          ...prev.caseProgress,
          [caseId]: {
            ...progress,
            result: { ...progress.result, decision: optionIndex },
          },
        },
      };
      next = addNotification(next, option.endingTitle, option.endingText, 'phantom');
      return next;
    });
    pushToast(option.endingTitle, 'phantom', 'Your decision is saved to the case file.');
  }, [pushToast]);

  const buyUpgrade = useCallback(
    (upgradeId: string): boolean => {
      const prev = stateRef.current;
      if (!prev) return false;
      const up = UPGRADES.find((u) => u.id === upgradeId);
      if (!up) return false;
      if (prev.upgrades.includes(up.id)) return false;
      if (getRankInfo(prev.xp).level < up.requiredRank) return false;
      if (prev.money < up.cost) return false;
      setState((s) => {
        if (!s) return s;
        let next: GameState = {
          ...s,
          money: s.money - up.cost,
          upgrades: [...s.upgrades, up.id],
        };
        next = addNotification(next, `Office upgrade: ${up.name}`, `${up.effect}.`, 'success');
        return next;
      });
      pushToast(`Upgrade installed: ${up.name}`, 'success', up.effect);
      return true;
    },
    [pushToast],
  );

  const value = useMemo<GameContextValue>(
    () => ({
      state,
      screen,
      toasts,
      now,
      startNewCareer,
      continueCareer,
      exitToTitle,
      resetGame,
      setTutorialSeen,
      startCase,
      setActiveCase,
      discoverEvidence,
      addBoardLink,
      removeBoardLink,
      setBoardPosition,
      markMessagesSeen,
      markNotificationRead,
      markAllNotificationsRead,
      clearNotifications,
      submitReport,
      chooseDecision,
      buyUpgrade,
      pushToast,
      dismissToast,
      isCaseUnlocked,
      caseLockReason,
    }),
    [
      state,
      screen,
      toasts,
      now,
      startNewCareer,
      continueCareer,
      exitToTitle,
      resetGame,
      setTutorialSeen,
      startCase,
      setActiveCase,
      discoverEvidence,
      addBoardLink,
      removeBoardLink,
      setBoardPosition,
      markMessagesSeen,
      markNotificationRead,
      markAllNotificationsRead,
      clearNotifications,
      submitReport,
      chooseDecision,
      buyUpgrade,
      pushToast,
      dismissToast,
      isCaseUnlocked,
      caseLockReason,
    ],
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used inside GameProvider');
  return ctx;
}

export function hasSave(): boolean {
  try {
    return Boolean(localStorage.getItem(SAVE_KEY));
  } catch {
    return false;
  }
}

export { COMMS_THREADS, conditionMet };
