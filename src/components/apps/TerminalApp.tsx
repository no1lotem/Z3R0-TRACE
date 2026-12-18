import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useGame } from '../../game/state';
import { CASES, getCase } from '../../data/cases';
import { getRankInfo } from '../../data/ranks';
import type { AppId } from '../../types';

interface Line {
  id: number;
  text: string;
  kind: 'in' | 'out' | 'ok' | 'err' | 'dim' | 'head';
}

interface Props {
  onOpenApp?: (app: AppId) => void;
}

const APP_ALIASES: Record<string, AppId> = {
  terminal: 'terminal',
  network: 'network',
  net: 'network',
  logs: 'logs',
  log: 'logs',
  files: 'files',
  file: 'files',
  board: 'board',
  comms: 'comms',
  messages: 'comms',
  cases: 'cases',
  case: 'cases',
  report: 'cases',
  hq: 'hq',
  upgrades: 'hq',
};

let lineCounter = 0;
const nextId = () => ++lineCounter;

const HELP: Line[] = [
  { id: nextId(), kind: 'head', text: 'ZERO TRACE // TERMINAL COMMANDS (all simulated)' },
  { id: nextId(), kind: 'out', text: 'help                 show this list' },
  { id: nextId(), kind: 'out', text: 'ls [folder]          list case files (use "-a" for hidden)' },
  { id: nextId(), kind: 'out', text: 'cat <file>           print a case file' },
  { id: nextId(), kind: 'out', text: 'whois <ip>           look up an external address' },
  { id: nextId(), kind: 'out', text: 'nmap <ip>            port scan a host in the case' },
  { id: nextId(), kind: 'out', text: 'ping <host|ip>       test reachability' },
  { id: nextId(), kind: 'out', text: 'trace <account>      financial trace (clearance L3)' },
  { id: nextId(), kind: 'out', text: 'status               active case and progress' },
  { id: nextId(), kind: 'out', text: 'cases                list all cases' },
  { id: nextId(), kind: 'out', text: 'evidence             list evidence you have logged' },
  { id: nextId(), kind: 'out', text: 'open <app>           open an app (logs, files, board, ...)' },
  { id: nextId(), kind: 'out', text: 'clear                clear the screen' },
];

export default function TerminalApp({ onOpenApp }: Props) {
  const { state, discoverEvidence } = useGame();
  const [lines, setLines] = useState<Line[]>([]);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const bannerCaseRef = useRef<string>('');

  const caseData = useMemo(() => getCase(state?.activeCaseId ?? CASES[0].id), [state?.activeCaseId]);
  const rank = getRankInfo(state?.xp ?? 0);

  const push = useCallback((items: { text: string; kind: Line['kind'] }[]) => {
    setLines((prev) => [...prev, ...items.map((i) => ({ id: nextId(), ...i }))].slice(-400));
  }, []);

  const banner = useCallback((): { text: string; kind: Line['kind'] }[] => {
    const c = getCase(state?.activeCaseId ?? CASES[0].id);
    return [
      { text: 'ZERO TRACE SECURE SHELL · v1.0.0 · SIMULATED ENVIRONMENT', kind: 'head' },
      { text: `analyst session: ${getRankInfo(state?.xp ?? 0).clearance} · ${getRankInfo(state?.xp ?? 0).name}`, kind: 'dim' },
      { text: `case context   : ${c.caseNumber} // ${c.title} (${c.client})`, kind: 'dim' },
      { text: 'No real network is contacted. Type "help" for commands.', kind: 'dim' },
    ];
  }, [state?.activeCaseId, state?.xp]);

  useEffect(() => {
    if (lines.length === 0) {
      setLines(banner().map((l) => ({ ...l, id: nextId() })));
      bannerCaseRef.current = caseData.id;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (bannerCaseRef.current && bannerCaseRef.current !== caseData.id) {
      bannerCaseRef.current = caseData.id;
      push([
        { text: '', kind: 'out' },
        { text: `--- context switched: ${caseData.caseNumber} // ${caseData.title} ---`, kind: 'head' },
      ]);
    }
  }, [caseData.id, caseData.caseNumber, caseData.title, push]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [lines]);

  const logEvidence = useCallback(
    (evidenceId: string) => {
      if (!evidenceId) return;
      const meta = caseData.evidence.find((e) => e.id === evidenceId);
      if (!meta) return;
      const isNew = discoverEvidence(caseData.id, evidenceId);
      push([
        {
          text: `[${isNew ? '+' : '='}] Evidence ${isNew ? 'logged' : 'already logged'}: ${meta.title}`,
          kind: isNew ? 'ok' : 'dim',
        },
      ]);
    },
    [caseData, discoverEvidence, push],
  );

  const runTrigger = useCallback(
    (cmd: string): boolean => {
      const normalized = cmd.replace(/\s+/g, ' ').trim().toLowerCase();
      const trigger = caseData.terminalTriggers.find((t) => t.match.toLowerCase() === normalized);
      if (trigger) {
        push(trigger.output.map((text) => ({ text, kind: text.startsWith('[+]') ? 'ok' : 'out' })));
        if (trigger.evidenceId) logEvidence(trigger.evidenceId);
        return true;
      }
      return false;
    },
    [caseData, logEvidence, push],
  );

  const execute = useCallback(
    (raw: string) => {
      const cmd = raw.trim();
      if (!cmd) return;
      push([{ text: `$ ${cmd}`, kind: 'in' }]);
      setHistory((h) => [...h, cmd].slice(-60));
      setHistIdx(-1);

      const parts = cmd.split(/\s+/);
      const base = parts[0].toLowerCase();
      const arg = parts.slice(1).join(' ');
      const argLower = arg.toLowerCase();

      switch (base) {
        case 'help':
        case '?':
          push(HELP.map((h) => ({ text: h.text, kind: h.kind })));
          return;
        case 'clear':
        case 'cls':
          setLines([]);
          return;
        case 'banner':
          push(banner());
          return;
        case 'whoami':
          push([
            { text: `analyst@zero-trace`, kind: 'out' },
            { text: `clearance : L${rank.level} · ${rank.name}`, kind: 'out' },
            { text: `dossier   : ${state?.casesSolved ?? 0} cases closed · rep ${state?.reputation ?? 0}`, kind: 'out' },
          ]);
          return;
        case 'date':
          push([{ text: new Date().toString(), kind: 'out' }]);
          return;
        case 'echo':
          push([{ text: arg, kind: 'out' }]);
          return;
        case 'exit':
          push([{ text: 'Use the window controls to close this shell. Case work continues.', kind: 'dim' }]);
          return;
        case 'ls': {
          const showHidden = argLower.includes('-a') || argLower.includes('hidden');
          const folderArg = parts.slice(1).find((p) => !p.startsWith('-'))?.toLowerCase();
          const files = caseData.files.filter((f) => {
            if (!showHidden && f.hidden) return false;
            if (folderArg && folderArg !== 'hidden') return f.folder === folderArg;
            if (folderArg === 'hidden') return f.folder === 'hidden';
            return true;
          });
          if (files.length === 0) {
            push([{ text: `ls: no files in "${arg || 'case'}"`, kind: 'err' }]);
            return;
          }
          push([
            { text: `directory listing · ${caseData.caseNumber}${showHidden ? ' (including hidden)' : ''}`, kind: 'dim' },
            ...files.map((f) => ({
              text: `${f.folder.padEnd(10)} ${f.size.padStart(8)}  ${f.modified}  ${f.name}${f.evidenceId ? '  [evidence]' : ''}`,
              kind: (f.hidden ? 'dim' : 'out') as Line['kind'],
            })),
          ]);
          return;
        }
        case 'cat':
        case 'open': {
          if (base === 'open' && APP_ALIASES[argLower] && argLower !== 'file') {
            onOpenApp?.(APP_ALIASES[argLower]);
            push([{ text: `opening ${APP_ALIASES[argLower]}...`, kind: 'dim' }]);
            return;
          }
          if (!arg) {
            push([{ text: base === 'cat' ? 'usage: cat <filename>' : 'usage: open <app|filename>', kind: 'err' }]);
            return;
          }
          const file =
            caseData.files.find((f) => f.name.toLowerCase() === argLower) ??
            caseData.files.find((f) => f.name.toLowerCase().includes(argLower));
          if (!file) {
            push([{ text: `${base}: ${arg}: no such file in case vault`, kind: 'err' }]);
            return;
          }
          push([
            { text: `--- ${file.name} · ${file.size} · modified ${file.modified} ---`, kind: 'dim' },
            ...file.content.split('\n').map((text) => ({ text, kind: 'out' as Line['kind'] })),
          ]);
          if (file.evidenceId) logEvidence(file.evidenceId);
          return;
        }
        case 'whois':
        case 'nmap': {
          if (!arg) {
            push([{ text: `usage: ${base} <ip>`, kind: 'err' }]);
            return;
          }
          if (base === 'nmap') {
            const knownNode = caseData.nodes.find((n) => n.ip === arg);
            if (!knownNode && !runTrigger(cmd)) {
              push([
                { text: `Starting simulated scan of ${arg}`, kind: 'out' },
                { text: 'Host appears down or is not part of this case scope.', kind: 'err' },
                { text: 'No packets left this browser.', kind: 'dim' },
              ]);
            }
            return;
          }
          if (!runTrigger(cmd)) {
            push([
              { text: `whois: no record for ${arg} in this case file`, kind: 'err' },
              { text: 'Tip: use an IP address that appears in the case logs.', kind: 'dim' },
            ]);
          }
          return;
        }
        case 'ping': {
          if (!arg) {
            push([{ text: 'usage: ping <host|ip>', kind: 'err' }]);
            return;
          }
          const node = caseData.nodes.find((n) => n.ip === arg || n.label.toLowerCase() === argLower);
          if (!node) {
            push([
              { text: `PING ${arg} (simulated)`, kind: 'out' },
              { text: 'Request timed out. Host is not in the case scope.', kind: 'err' },
            ]);
            return;
          }
          push([
            { text: `PING ${node.label} (${node.ip}) · simulated`, kind: 'out' },
            { text: '64 bytes: icmp_seq=1 ttl=62 time=1.4 ms', kind: 'out' },
            { text: '64 bytes: icmp_seq=2 ttl=62 time=1.1 ms', kind: 'out' },
            { text: '64 bytes: icmp_seq=3 ttl=62 time=1.3 ms', kind: 'out' },
            { text: '3 packets transmitted, 3 received · 0% loss (simulation only)', kind: 'dim' },
          ]);
          return;
        }
        case 'trace': {
          if (rank.level < 3) {
            push([
              { text: 'trace: access denied.', kind: 'err' },
              { text: 'Financial trace requires clearance level 3 (Digital Investigator).', kind: 'dim' },
            ]);
            return;
          }
          if (!arg) {
            push([{ text: 'usage: trace <account or vendor id>', kind: 'err' }]);
            return;
          }
          if (!runTrigger(cmd)) {
            push([
              { text: `trace: no financial record for "${arg}" in this case file`, kind: 'err' },
              { text: 'Tip: check the vendor master and AP records for an account id.', kind: 'dim' },
            ]);
          }
          return;
        }
        case 'status': {
          const found = state?.discoveredEvidence[caseData.id] ?? [];
          const evCount = caseData.evidence.filter((e) => found.includes(e.id)).length;
          push([
            { text: `case       : ${caseData.caseNumber} // ${caseData.title}`, kind: 'out' },
            { text: `client     : ${caseData.client}`, kind: 'out' },
            { text: `difficulty : ${caseData.difficulty} · time par ${Math.round(caseData.timePar / 60)} min`, kind: 'out' },
            { text: `evidence   : ${evCount} / ${caseData.evidence.length} logged`, kind: 'out' },
            { text: `status     : ${state?.completedCases.includes(caseData.id) ? 'closed (can reopen)' : state?.caseProgress[caseData.id]?.startedAt ? 'in progress' : 'not started'}`, kind: 'out' },
          ]);
          return;
        }
        case 'cases': {
          push(
            CASES.flatMap((c) => [
              {
                text: `${c.caseNumber}  ${c.title}  [${c.difficulty}]  ${state?.completedCases.includes(c.id) ? 'CLOSED · ' + (state?.caseProgress[c.id]?.result?.grade ?? '') : 'OPEN'}`,
                kind: 'out' as Line['kind'],
              },
              { text: `         ${c.client} · ${c.type}`, kind: 'dim' as Line['kind'] },
            ]),
          );
          return;
        }
        case 'evidence': {
          const found = state?.discoveredEvidence[caseData.id] ?? [];
          const metas = caseData.evidence.filter((e) => found.includes(e.id));
          if (metas.length === 0) {
            push([{ text: 'No evidence logged for this case yet.', kind: 'dim' }]);
          } else {
            push([
              { text: `logged evidence · ${caseData.caseNumber}`, kind: 'dim' },
              ...metas.map((e) => ({ text: `  ${e.phantom ? '◆' : '•'} ${e.title}`, kind: (e.phantom ? 'head' : 'out') as Line['kind'] })),
            ]);
          }
          return;
        }
        default: {
          if (runTrigger(cmd)) return;
          push([
            { text: `command not found: ${base}`, kind: 'err' },
            { text: 'Type "help" for the command list.', kind: 'dim' },
          ]);
        }
      }
    },
    [banner, caseData, logEvidence, onOpenApp, push, rank.level, rank.name, runTrigger, state],
  );

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      execute(input);
      setInput('');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      const idx = histIdx < 0 ? history.length - 1 : Math.max(0, histIdx - 1);
      setHistIdx(idx);
      setInput(history[idx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histIdx < 0) return;
      const idx = histIdx + 1;
      if (idx >= history.length) {
        setHistIdx(-1);
        setInput('');
      } else {
        setHistIdx(idx);
        setInput(history[idx]);
      }
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      setLines([]);
    }
  };

  return (
    <div className="terminal" onClick={() => inputRef.current?.focus()}>
      <div className="terminal-output" ref={scrollRef}>
        {lines.map((l) => (
          <div key={l.id} className={`term-line term-${l.kind}`}>
            {l.text || '\u00a0'}
          </div>
        ))}
      </div>
      <div className="terminal-input-row">
        <span className="term-prompt">analyst@zero-trace:~$</span>
        <input
          ref={inputRef}
          className="terminal-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          spellCheck={false}
          autoComplete="off"
          autoCapitalize="off"
          autoFocus
          aria-label="Terminal command"
          placeholder="type a command..."
        />
      </div>
    </div>
  );
}
