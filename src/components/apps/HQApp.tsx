import { useMemo } from 'react';
import {
  Award,
  Building2,
  CheckCircle2,
  DollarSign,
  FolderLock,
  Lock,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
} from 'lucide-react';
import { useGame } from '../../game/state';
import { RANKS, getNextRank, getRankInfo } from '../../data/ranks';
import { UPGRADES } from '../../data/upgrades';
import { CASES, getCase, formatMoney } from '../../data/cases';

export default function HQApp() {
  const { state, buyUpgrade, pushToast } = useGame();
  if (!state) return null;
  const rank = getRankInfo(state.xp);
  const next = getNextRank(state.xp);
  const xpInto = state.xp - rank.minXp;
  const xpNeeded = next ? next.minXp - rank.minXp : 0;
  const xpPct = next ? Math.min(100, (xpInto / xpNeeded) * 100) : 100;

  const fragments = useMemo(
    () =>
      CASES.map((c) => ({
        caseData: c,
        meta: c.evidence.find((e) => e.phantom),
        found: (state.discoveredEvidence[c.id] ?? []).some((id) => c.evidence.some((e) => e.id === id && e.phantom)),
      })),
    [state.discoveredEvidence],
  );

  const director = rank.level >= 6;

  return (
    <div className="hq-app">
      <div className="hq-top">
        <div className="hq-rank-card">
          <div className="hq-rank-left">
            <div className="hq-shield">
              <ShieldCheck size={30} />
            </div>
            <div>
              <div className="hq-clearance">{rank.clearance}</div>
              <h2>{rank.name}</h2>
              <div className="hq-rank-sub">{rank.unlocks}</div>
            </div>
          </div>
          <div className="hq-xp">
            <div className="hq-xp-head">
              <span>
                {next ? (
                  <>
                    {next.minXp - state.xp} XP to <strong>L{next.level} · {next.name}</strong>
                  </>
                ) : (
                  'Maximum clearance reached'
                )}
              </span>
              <span className="mono">
                {state.xp} XP
              </span>
            </div>
            <div className="bar-track bar-lg">
              <i style={{ width: `${xpPct}%` }} />
            </div>
            <div className="hq-xp-foot">
              <span>L{rank.level} · {rank.minXp} XP</span>
              <span>{next ? `L${next.level} · ${next.minXp} XP` : 'DIRECTOR'}</span>
            </div>
          </div>
        </div>
        <div className="hq-stats">
          <div className="hq-stat">
            <DollarSign size={16} />
            <span>FUNDS</span>
            <strong>{formatMoney(state.money)}</strong>
          </div>
          <div className="hq-stat">
            <TrendingUp size={16} />
            <span>TOTAL EARNED</span>
            <strong>{formatMoney(state.totalEarned)}</strong>
          </div>
          <div className="hq-stat">
            <Star size={16} />
            <span>REPUTATION</span>
            <strong>{state.reputation}</strong>
          </div>
          <div className="hq-stat">
            <Award size={16} />
            <span>CASES CLOSED</span>
            <strong>
              {state.casesSolved} / {CASES.length}
            </strong>
          </div>
        </div>
      </div>

      <div className="hq-grid">
        <section className="hq-panel">
          <div className="hq-panel-head">
            <Award size={15} /> CAREER LADDER
          </div>
          <div className="rank-list">
            {RANKS.map((r) => {
              const reached = rank.level >= r.level;
              const current = rank.level === r.level;
              return (
                <div key={r.level} className={`rank-row ${current ? 'rank-current' : ''} ${reached ? 'rank-reached' : ''}`}>
                  <div className="rank-badge">L{r.level}</div>
                  <div className="rank-main">
                    <div className="rank-name">
                      {r.name}
                      {current && <span className="pill pill-blue">CURRENT</span>}
                    </div>
                    <div className="rank-unlock">{r.unlocks}</div>
                  </div>
                  <div className="rank-xp mono">{reached ? <CheckCircle2 size={15} /> : `${r.minXp} XP`}</div>
                </div>
              );
            })}
          </div>
          <div className="hq-note">
            <Sparkles size={13} /> XP comes from closing cases. Higher grades and the Threat Intel Feed give more XP.
          </div>
        </section>

        <section className="hq-panel">
          <div className="hq-panel-head">
            <Building2 size={15} /> OFFICE UPGRADES
            <span className="dim" style={{ marginLeft: 'auto', fontWeight: 400 }}>
              Funds: {formatMoney(state.money)}
            </span>
          </div>
          <div className="upgrade-list">
            {UPGRADES.map((u) => {
              const owned = state.upgrades.includes(u.id);
              const rankOk = rank.level >= u.requiredRank;
              const affordable = state.money >= u.cost;
              const canBuy = !owned && rankOk && affordable;
              return (
                <div key={u.id} className={`upgrade-row ${owned ? 'upgrade-owned' : ''}`}>
                  <div className="upgrade-main">
                    <div className="upgrade-name">
                      {u.name}
                      {owned && (
                        <span className="pill pill-green">
                          <CheckCircle2 size={11} /> OWNED
                        </span>
                      )}
                    </div>
                    <div className="upgrade-desc">{u.description}</div>
                    <div className="upgrade-effect">{u.effect}</div>
                  </div>
                  <div className="upgrade-buy">
                    {owned ? (
                      <span className="ok-text small">Installed</span>
                    ) : (
                      <>
                        <button
                          className="btn btn-secondary btn-sm"
                          disabled={!canBuy}
                          onClick={() => {
                            const ok = buyUpgrade(u.id);
                            if (!ok) pushToast('Purchase failed', 'warning', 'Check your funds and clearance level.');
                          }}
                          title={!rankOk ? `Requires clearance level ${u.requiredRank}` : !affordable ? 'Not enough funds' : undefined}
                        >
                          {!rankOk && <Lock size={12} />} Buy · {formatMoney(u.cost)}
                        </button>
                        {!rankOk && <span className="dim small">Requires L{u.requiredRank}</span>}
                        {rankOk && !affordable && <span className="dim small">Need {formatMoney(u.cost - state.money)} more</span>}
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <section className={`hq-dossier ${director ? 'hq-dossier-open' : 'hq-dossier-locked'}`}>
        <div className="hq-panel-head">
          <FolderLock size={15} /> PHANTOM NETWORK · DIRECTOR DOSSIER
          {!director && (
            <span className="pill pill-dim" style={{ marginLeft: 'auto' }}>
              <Lock size={11} /> REQUIRES L6
            </span>
          )}
        </div>
        {director ? (
          <>
            <p className="hq-dossier-lead">
              Director clearance granted. This dossier collects every PHANTOM artifact recovered across the three
              investigations. The network recruits insiders, borrows trusted accounts, and leaves almost no trace of
              its own.
            </p>
            <div className="dossier-fragments">
              {fragments.map(({ caseData, meta, found }) => (
                <div key={caseData.id} className={`dossier-fragment ${found ? 'dossier-found' : ''}`}>
                  <div className="dossier-case">
                    {caseData.caseNumber} · {caseData.title}
                  </div>
                  <div className="dossier-text mono">
                    {found ? caseData.phantomFragment : '— artifact not recovered —'}
                  </div>
                  {!found && meta && <div className="dim small">Recover the hidden artifact in {caseData.client}'s case file to read this line.</div>}
                </div>
              ))}
            </div>
            {state.ending ? (
              <div className="dossier-ending">
                <div className="dossier-ending-title">YOUR FINAL DECISION</div>
                <p>
                  {state.ending === 'handoff'
                    ? 'You handed the dossier to law enforcement. PHANTOM survives, but its ledger is now evidence.'
                    : state.ending === 'watch'
                      ? 'You kept the investigation covert. The relay stays live, and you are watching it.'
                      : 'You published the findings. PHANTOM burned the relay and vanished — and it knows your name.'}
                </p>
              </div>
            ) : (
              <div className="dossier-locked-note">
                Close case ZT-3096 and make your final decision to complete the dossier.
              </div>
            )}
          </>
        ) : (
          <p className="hq-dossier-lead dim">
            This dossier is sealed until you reach clearance level 6 (Director). Reach {RANKS[5].minXp} XP to open the
            full PHANTOM record, including every hidden artifact and your final decision.
          </p>
        )}
      </section>
    </div>
  );
}
