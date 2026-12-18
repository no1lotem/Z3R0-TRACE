import { useMemo, useState } from 'react';
import { CheckCircle2, Copy, Filter, Layers, List, Lock, Search, X } from 'lucide-react';
import { useGame } from '../../game/state';
import { getCase } from '../../data/cases';
import { getRankInfo } from '../../data/ranks';
import type { LogEntry, Severity } from '../../types';

type View = 'table' | 'correlation' | 'timeline';

const SOURCE_LABEL: Record<string, string> = {
  vpn: 'VPN',
  firewall: 'FIREWALL',
  edr: 'EDR',
  winsec: 'WIN-SEC',
  sysmon: 'SYSMON',
  helpdesk: 'HELPDESK',
  badge: 'BADGE',
  cloud: 'CLOUD',
  hr: 'HR',
  ap: 'AP',
  bank: 'BANK',
  board: 'BOARD',
  email: 'EMAIL',
};

const SEV_ORDER: Record<Severity, number> = { critical: 0, warning: 1, info: 2 };

export default function LogsApp() {
  const { state, discoverEvidence, pushToast } = useGame();
  const caseData = useMemo(() => getCase(state?.activeCaseId ?? 'case-001'), [state?.activeCaseId]);
  const rank = getRankInfo(state?.xp ?? 0);
  const [view, setView] = useState<View>('table');
  const [query, setQuery] = useState('');
  const [source, setSource] = useState<string>('all');
  const [severity, setSeverity] = useState<Severity | 'all'>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const found = state?.discoveredEvidence[caseData.id] ?? [];
  const sources = useMemo(() => Array.from(new Set(caseData.logs.map((l) => l.source))), [caseData.logs]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return caseData.logs.filter((l) => {
      if (source !== 'all' && l.source !== source) return false;
      if (severity !== 'all' && l.severity !== severity) return false;
      if (!q) return true;
      return (
        l.message.toLowerCase().includes(q) ||
        l.host.toLowerCase().includes(q) ||
        l.user.toLowerCase().includes(q) ||
        l.source.toLowerCase().includes(q) ||
        l.ts.toLowerCase().includes(q) ||
        l.raw.toLowerCase().includes(q)
      );
    });
  }, [caseData.logs, query, source, severity]);

  const selected: LogEntry | null = selectedId ? caseData.logs.find((l) => l.id === selectedId) ?? null : null;

  const openRow = (l: LogEntry) => {
    setSelectedId(l.id);
    if (l.evidenceId) discoverEvidence(caseData.id, l.evidenceId);
  };

  const copyRaw = async (l: LogEntry) => {
    try {
      await navigator.clipboard.writeText(l.raw);
      pushToast('Raw event copied', 'success');
    } catch {
      pushToast('Copy is not available in this browser', 'warning');
    }
  };

  const timelineGroups = useMemo(() => {
    const sorted = [...filtered].sort((a, b) => a.ts.localeCompare(b.ts));
    const groups: { key: string; items: LogEntry[] }[] = [];
    for (const l of sorted) {
      const key = l.ts.slice(0, 13);
      const last = groups[groups.length - 1];
      if (last && last.key === key) last.items.push(l);
      else groups.push({ key, items: [l] });
    }
    return groups;
  }, [filtered]);

  const lockView = (needed: number, name: string) =>
    rank.level < needed ? (
      <div className="locked-panel">
        <Lock size={22} />
        <h4>{name} view is locked</h4>
        <p>Reach clearance level {needed} to unlock this view.</p>
      </div>
    ) : null;

  return (
    <div className="app-col">
      <div className="app-toolbar">
        <div className="seg-tabs">
          <button className={`seg ${view === 'table' ? 'seg-active' : ''}`} onClick={() => setView('table')}>
            <List size={14} /> Events
          </button>
          <button
            className={`seg ${view === 'correlation' ? 'seg-active' : ''}`}
            onClick={() => setView('correlation')}
            title={rank.level < 2 ? 'Unlocks at clearance level 2' : undefined}
          >
            {rank.level < 2 ? <Lock size={13} /> : <Layers size={14} />} Correlations
          </button>
          <button
            className={`seg ${view === 'timeline' ? 'seg-active' : ''}`}
            onClick={() => setView('timeline')}
            title={rank.level < 3 ? 'Unlocks at clearance level 3' : undefined}
          >
            {rank.level < 3 ? <Lock size={13} /> : <Filter size={14} />} Timeline
          </button>
        </div>
        <div className="toolbar-meta">
          <span className="pill pill-dim">{caseData.logs.length} events</span>
          <span className="pill pill-blue">{filtered.length} shown</span>
        </div>
      </div>

      {view !== 'correlation' && (
        <div className="logs-filters">
          <div className="search-box">
            <Search size={14} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search messages, users, hosts, IPs, timestamps..."
              aria-label="Search logs"
            />
            {query && (
              <button className="icon-btn" onClick={() => setQuery('')} aria-label="Clear search">
                <X size={13} />
              </button>
            )}
          </div>
          <div className="chip-row">
            <button className={`chip ${source === 'all' ? 'chip-active' : ''}`} onClick={() => setSource('all')}>
              ALL SOURCES
            </button>
            {sources.map((s) => (
              <button key={s} className={`chip ${source === s ? 'chip-active' : ''}`} onClick={() => setSource(s)}>
                {SOURCE_LABEL[s] ?? s.toUpperCase()}
              </button>
            ))}
          </div>
          <div className="chip-row">
            <button className={`chip ${severity === 'all' ? 'chip-active' : ''}`} onClick={() => setSeverity('all')}>
              ANY SEVERITY
            </button>
            {(['critical', 'warning', 'info'] as Severity[]).map((s) => (
              <button
                key={s}
                className={`chip chip-${s} ${severity === s ? 'chip-active' : ''}`}
                onClick={() => setSeverity(s)}
              >
                {s.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      )}

      {view === 'table' && (
        <div className="logs-split">
          <div className="table-scroll logs-table-wrap">
            {filtered.length === 0 ? (
              <div className="empty-state">
                <Search size={22} />
                <h4>No events match your filters</h4>
                <p>Try a different search term or clear the source filter.</p>
              </div>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Timestamp</th>
                    <th>Source</th>
                    <th>Host</th>
                    <th>User</th>
                    <th>Sev</th>
                    <th>Message</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((l) => {
                    const logged = Boolean(l.evidenceId && found.includes(l.evidenceId));
                    return (
                      <tr
                        key={l.id}
                        className={`row-click ${selectedId === l.id ? 'row-selected' : ''} ${l.severity === 'critical' ? 'row-warn' : ''}`}
                        onClick={() => openRow(l)}
                      >
                        <td className="mono nowrap">{l.ts}</td>
                        <td>
                          <span className="src-badge">{SOURCE_LABEL[l.source] ?? l.source}</span>
                        </td>
                        <td className="mono">{l.host}</td>
                        <td className="mono">{l.user}</td>
                        <td>
                          <span className={`sev sev-${l.severity}`}>{l.severity}</span>
                        </td>
                        <td className="msg-cell">{l.message}</td>
                        <td>
                          {l.evidenceId ? (
                            <span className={`log-flag ${logged ? 'log-flag-on' : ''}`}>
                              <CheckCircle2 size={13} /> {logged ? 'Logged' : 'Log'}
                            </span>
                          ) : (
                            <span className="dim">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          <aside className="log-detail">
            {selected ? (
              <div className="detail-panel">
                <div className="detail-top">
                  <span className={`sev sev-${selected.severity}`}>{selected.severity}</span>
                  <button className="icon-btn" onClick={() => copyRaw(selected)} title="Copy raw event">
                    <Copy size={14} />
                  </button>
                </div>
                <h3 className="detail-title">{selected.message}</h3>
                <dl className="kv">
                  <dt>Timestamp</dt>
                  <dd className="mono">{selected.ts}</dd>
                  <dt>Source</dt>
                  <dd>{SOURCE_LABEL[selected.source] ?? selected.source}</dd>
                  <dt>Host</dt>
                  <dd className="mono">{selected.host}</dd>
                  <dt>User</dt>
                  <dd className="mono">{selected.user}</dd>
                </dl>
                {selected.evidenceId && (
                  <div className={`ev-chip ${found.includes(selected.evidenceId) ? 'ev-chip-on' : ''}`}>
                    <CheckCircle2 size={13} />
                    {found.includes(selected.evidenceId) ? 'Evidence logged' : 'Select this row to log evidence'}
                  </div>
                )}
                <div className="raw-block">
                  <div className="raw-label">RAW EVENT (SIMULATED)</div>
                  <pre>{selected.raw}</pre>
                </div>
              </div>
            ) : (
              <div className="detail-empty">
                <List size={22} />
                <h4>Select an event</h4>
                <p>Click a row to read the full record and its raw JSON. Events that carry evidence are logged when you open them.</p>
              </div>
            )}
          </aside>
        </div>
      )}

      {view === 'correlation' &&
        (lockView(2, 'Correlations') ?? (
          <div className="correlation-view">
            <div className="corr-head">
              <h3>Entity correlation</h3>
              <p>
                These entities repeat across the case logs. A high count is a lead, not a verdict. Read the notes to see
                where each entity appears.
              </p>
            </div>
            <div className="corr-grid">
              {caseData.correlations.map((c, i) => {
                const max = Math.max(...caseData.correlations.map((x) => x.count), 1);
                return (
                  <div key={i} className="corr-card">
                    <div className="corr-top">
                      <div>
                        <div className="corr-entity mono">{c.entity}</div>
                        <div className="corr-kind">{c.kind}</div>
                      </div>
                      <div className="corr-count">{c.count}</div>
                    </div>
                    <div className="corr-bar">
                      <i style={{ width: `${(c.count / max) * 100}%` }} />
                    </div>
                    <p className="corr-note">{c.note}</p>
                  </div>
                );
              })}
            </div>
            <div className="corr-tip">
              <Layers size={14} /> Cross-check the top entities in the Events view and on the network map.
            </div>
          </div>
        ))}

      {view === 'timeline' &&
        (lockView(3, 'Timeline') ?? (
          <div className="timeline-view">
            <div className="timeline-scroll">
              {timelineGroups.length === 0 && (
                <div className="empty-state">
                  <Search size={22} />
                  <h4>No events match your filters</h4>
                  <p>Clear the search or source filters to see the full timeline.</p>
                </div>
              )}
              {timelineGroups.map((g) => (
                <div key={g.key} className="timeline-group">
                  <div className="timeline-hour mono">{g.key.replace(' ', ' · ')}</div>
                  <div className="timeline-items">
                    {g.items.sort((a, b) => a.ts.localeCompare(b.ts)).map((l) => {
                      const logged = Boolean(l.evidenceId && found.includes(l.evidenceId));
                      return (
                        <button
                          key={l.id}
                          className={`timeline-item ${l.severity === 'critical' ? 'timeline-critical' : ''}`}
                          onClick={() => {
                            openRow(l);
                            setView('table');
                          }}
                        >
                          <span className="timeline-time mono">{l.ts.slice(11, 19)}</span>
                          <span className={`timeline-dot dot-${SEV_ORDER[l.severity]}`} />
                          <span className="timeline-msg">
                            <strong>{SOURCE_LABEL[l.source] ?? l.source}</strong> · {l.host} · {l.user} — {l.message}
                          </span>
                          {l.evidenceId && (
                            <span className={`log-flag ${logged ? 'log-flag-on' : ''}`}>
                              <CheckCircle2 size={12} /> {logged ? 'Logged' : 'Evidence'}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
    </div>
  );
}
