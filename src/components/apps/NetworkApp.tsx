import { useMemo, useState } from 'react';
import { Activity, CheckCircle2, Crosshair, Filter, Lock, ShieldAlert, Wifi } from 'lucide-react';
import { useGame } from '../../game/state';
import { getCase } from '../../data/cases';
import { getRankInfo } from '../../data/ranks';
import type { NetEvent, NetNode } from '../../types';

const STATUS_COLOR: Record<NetNode['status'], string> = {
  normal: '#3d9bff',
  watch: '#ffb454',
  compromised: '#ff6174',
  external: '#c084fc',
};

const STATUS_LABEL: Record<NetNode['status'], string> = {
  normal: 'Normal',
  watch: 'Watch',
  compromised: 'Compromised',
  external: 'External',
};

const TYPE_LABEL: Record<NetNode['type'], string> = {
  server: 'Server',
  workstation: 'Workstation',
  gateway: 'Gateway',
  database: 'Database',
  cloud: 'Cloud service',
  attacker: 'External host',
};

export default function NetworkApp() {
  const { state, discoverEvidence } = useGame();
  const caseData = useMemo(() => getCase(state?.activeCaseId ?? 'case-001'), [state?.activeCaseId]);
  const rank = getRankInfo(state?.xp ?? 0);
  const [tab, setTab] = useState<'topology' | 'flows'>('topology');
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<string | null>(null);
  const [flowFilter, setFlowFilter] = useState<'all' | NetEvent['status']>('all');

  const found = state?.discoveredEvidence[caseData.id] ?? [];

  const view = useMemo(() => {
    const maxX = Math.max(...caseData.nodes.map((n) => n.x), 700);
    const maxY = Math.max(...caseData.nodes.map((n) => n.y), 400);
    return { w: maxX + 170, h: maxY + 110 };
  }, [caseData.nodes]);

  const links = useMemo(() => {
    const seen = new Set<string>();
    const out: { a: NetNode; b: NetNode }[] = [];
    for (const n of caseData.nodes) {
      for (const id of n.links) {
        const other = caseData.nodes.find((x) => x.id === id);
        if (!other) continue;
        const key = [n.id, other.id].sort().join('|');
        if (seen.has(key)) continue;
        seen.add(key);
        out.push({ a: n, b: other });
      }
    }
    return out;
  }, [caseData.nodes]);

  const node = selectedNode ? caseData.nodes.find((n) => n.id === selectedNode) ?? null : null;
  const event = selectedEvent ? caseData.netEvents.find((e) => e.id === selectedEvent) ?? null : null;

  const selectNode = (n: NetNode) => {
    setSelectedNode(n.id);
    if (n.evidenceId) discoverEvidence(caseData.id, n.evidenceId);
  };

  const selectEvent = (e: NetEvent) => {
    setSelectedEvent(e.id);
    if (e.evidenceId) discoverEvidence(caseData.id, e.evidenceId);
  };

  const flaggedCount = caseData.netEvents.filter((e) => e.status === 'flagged').length;
  const visibleEvents = caseData.netEvents.filter((e) => flowFilter === 'all' || e.status === flowFilter);

  return (
    <div className="app-col">
      <div className="app-toolbar">
        <div className="seg-tabs">
          <button className={`seg ${tab === 'topology' ? 'seg-active' : ''}`} onClick={() => setTab('topology')}>
            <Wifi size={14} /> Topology
          </button>
          <button className={`seg ${tab === 'flows' ? 'seg-active' : ''}`} onClick={() => setTab('flows')}>
            <Activity size={14} /> Flows <span className="seg-count">{caseData.netEvents.length}</span>
          </button>
        </div>
        <div className="toolbar-meta">
          <span className="pill pill-dim">{caseData.caseNumber}</span>
          <span className="pill pill-red">
            <ShieldAlert size={12} /> {flaggedCount} flagged
          </span>
          <span className="pill pill-dim">
            {rank.level >= 4 ? (
              <>
                <Crosshair size={12} /> Risk scoring active
              </>
            ) : (
              <>
                <Lock size={12} /> Risk scores at L4
              </>
            )}
          </span>
        </div>
      </div>

      {tab === 'topology' ? (
        <div className="net-layout">
          <div className="net-canvas">
            <svg viewBox={`0 0 ${view.w} ${view.h}`} className="net-svg" preserveAspectRatio="xMidYMid meet">
              <defs>
                <pattern id="netgrid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(61,155,255,0.07)" strokeWidth="1" />
                </pattern>
              </defs>
              <rect x="0" y="0" width={view.w} height={view.h} fill="url(#netgrid)" />
              {links.map(({ a, b }, i) => {
                const risky = a.status === 'compromised' || b.status === 'compromised' || a.type === 'attacker' || b.type === 'attacker';
                return (
                  <line
                    key={i}
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke={risky ? 'rgba(255,97,116,0.55)' : 'rgba(61,155,255,0.28)'}
                    strokeWidth={risky ? 2 : 1.5}
                    strokeDasharray={risky ? '6 5' : undefined}
                    className={risky ? 'net-link-risk' : undefined}
                  />
                );
              })}
              {caseData.nodes.map((n) => {
                const color = STATUS_COLOR[n.status];
                const active = selectedNode === n.id;
                const w = 168;
                const h = 62;
                return (
                  <g
                    key={n.id}
                    transform={`translate(${n.x - w / 2}, ${n.y - h / 2})`}
                    className="net-node"
                    onClick={() => selectNode(n)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') selectNode(n);
                    }}
                  >
                    <rect
                      width={w}
                      height={h}
                      rx={10}
                      fill={active ? 'rgba(18,36,66,0.98)' : 'rgba(11,22,42,0.96)'}
                      stroke={color}
                      strokeOpacity={active ? 1 : 0.55}
                      strokeWidth={active ? 2.2 : 1.3}
                    />
                    <circle cx={16} cy={18} r={5} fill={color} className={n.status === 'compromised' ? 'pulse-dot' : undefined} />
                    <text x={28} y={22} fill="#e8f1ff" fontSize="12.5" fontFamily="'JetBrains Mono', ui-monospace, monospace" fontWeight={700}>
                      {n.label.length > 15 ? n.label.slice(0, 14) + '…' : n.label}
                    </text>
                    <text x={16} y={39} fill="rgba(205,220,240,0.72)" fontSize="10.5" fontFamily="'JetBrains Mono', ui-monospace, monospace">
                      {n.ip}
                    </text>
                    <text x={16} y={53} fill={color} fontSize="9.5" fontFamily="'JetBrains Mono', ui-monospace, monospace" letterSpacing="0.06em">
                      {STATUS_LABEL[n.status].toUpperCase()}
                      {n.evidenceId && found.includes(n.evidenceId) ? ' · LOGGED' : ''}
                    </text>
                  </g>
                );
              })}
            </svg>
            <div className="net-legend">
              {(Object.keys(STATUS_COLOR) as NetNode['status'][]).map((s) => (
                <span key={s}>
                  <i style={{ background: STATUS_COLOR[s] }} /> {STATUS_LABEL[s]}
                </span>
              ))}
            </div>
          </div>

          <aside className="net-side">
            {node ? (
              <div className="detail-panel">
                <div className="detail-kicker">{TYPE_LABEL[node.type]}</div>
                <h3 className="detail-title">{node.label}</h3>
                <div className="detail-sub">{node.sublabel}</div>
                <dl className="kv">
                  <dt>IP address</dt>
                  <dd>{node.ip}</dd>
                  <dt>Status</dt>
                  <dd style={{ color: STATUS_COLOR[node.status] }}>{STATUS_LABEL[node.status]}</dd>
                  <dt>System</dt>
                  <dd>{node.os}</dd>
                  <dt>Risk score</dt>
                  <dd>
                    {rank.level >= 4 ? (
                      <span className="risk-bar">
                        <i style={{ width: `${node.risk}%`, background: node.risk >= 70 ? '#ff6174' : node.risk >= 40 ? '#ffb454' : '#42e2a2' }} />
                        <b>{node.risk}/100</b>
                      </span>
                    ) : (
                      <span className="dim">Locked · clearance L4</span>
                    )}
                  </dd>
                </dl>
                <p className="detail-text">{node.detail}</p>
                {node.evidenceId && (
                  <div className={`ev-chip ${found.includes(node.evidenceId) ? 'ev-chip-on' : ''}`}>
                    <CheckCircle2 size={13} />
                    {found.includes(node.evidenceId) ? 'Evidence logged from this host' : 'No evidence logged yet'}
                  </div>
                )}
              </div>
            ) : (
              <div className="detail-empty">
                <Crosshair size={22} />
                <h4>Select a host</h4>
                <p>Click a node on the map to read its details. Hosts with linked evidence log it to the case automatically.</p>
              </div>
            )}
          </aside>
        </div>
      ) : (
        <div className="net-flows">
          <div className="flow-filters">
            <Filter size={13} />
            {(['all', 'flagged', 'allowed', 'blocked'] as const).map((f) => (
              <button
                key={f}
                className={`chip ${flowFilter === f ? 'chip-active' : ''}`}
                onClick={() => setFlowFilter(f)}
              >
                {f.toUpperCase()}
              </button>
            ))}
            <span className="dim" style={{ marginLeft: 'auto' }}>
              Click a flow to log its evidence
            </span>
          </div>
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Source</th>
                  <th>Destination</th>
                  <th>Port</th>
                  <th>Bytes</th>
                  <th>Status</th>
                  <th>Note</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {visibleEvents.map((e) => {
                  const logged = Boolean(e.evidenceId && found.includes(e.evidenceId));
                  return (
                    <tr
                      key={e.id}
                      className={`row-click ${selectedEvent === e.id ? 'row-selected' : ''} ${e.status === 'flagged' ? 'row-warn' : ''}`}
                      onClick={() => selectEvent(e)}
                    >
                      <td className="mono">{e.ts}</td>
                      <td className="mono">{e.src}</td>
                      <td className="mono">{e.dst}</td>
                      <td className="mono">
                        {e.port}/{e.protocol}
                      </td>
                      <td className="mono">{e.bytes}</td>
                      <td>
                        <span className={`sev sev-${e.status === 'flagged' ? 'critical' : e.status === 'blocked' ? 'warning' : 'info'}`}>
                          {e.status}
                        </span>
                      </td>
                      <td>{e.note}</td>
                      <td>
                        {e.evidenceId ? (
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
          </div>
          {event && (
            <div className="flow-detail">
              <div>
                <span className="detail-kicker">FLOW DETAIL · {event.ts}</span>
                <div className="flow-detail-text">
                  <strong className="mono">
                    {event.src} → {event.dst}:{event.port}
                  </strong>{' '}
                  · {event.protocol} · {event.bytes} · {event.note}
                </div>
              </div>
              {event.evidenceId && (
                <span className={`ev-chip ${found.includes(event.evidenceId) ? 'ev-chip-on' : ''}`}>
                  <CheckCircle2 size={13} /> {found.includes(event.evidenceId) ? 'Evidence logged' : 'Not logged'}
                </span>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
