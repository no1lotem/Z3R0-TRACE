import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Briefcase,
  CheckCircle2,
  Circle,
  Clock,
  DollarSign,
  FileText,
  Flag,
  Lock,
  Play,
  RotateCcw,
  Star,
  Target,
} from 'lucide-react';
import { useGame } from '../../game/state';
import { CASES, formatMoney, getCase } from '../../data/cases';
import { evidenceProgress, isObjectiveDone } from '../../game/scoring';
import type { CaseResult } from '../../types';
import ReportModal from '../ReportModal';
import ResultModal from '../ResultModal';

export default function CasesApp() {
  const { state, startCase, isCaseUnlocked, caseLockReason } = useGame();
  const [selectedId, setSelectedId] = useState(state?.activeCaseId ?? CASES[0].id);
  const [reportOpen, setReportOpen] = useState(false);
  const [resultView, setResultView] = useState<{ caseId: string; result: CaseResult; live: boolean } | null>(null);

  const activeCaseId = state?.activeCaseId ?? CASES[0].id;
  useEffect(() => {
    setSelectedId(activeCaseId);
  }, [activeCaseId]);

  const caseData = useMemo(() => getCase(selectedId), [selectedId]);
  if (!state) return null;

  const progress = state.caseProgress[selectedId];
  const result = progress?.result;
  const started = Boolean(progress?.startedAt);
  const inProgress = started && !result;
  const unlocked = isCaseUnlocked(selectedId);
  const lockReason = caseLockReason(selectedId);
  const completed = state.completedCases.includes(selectedId);
  const ev = evidenceProgress(caseData, state);
  const requiredObjectives = caseData.objectives.filter((o) => !o.optional);
  const optionalObjectives = caseData.objectives.filter((o) => o.optional);
  const reqDone = requiredObjectives.filter((o) => isObjectiveDone(caseData, o, state, Boolean(result))).length;

  const begin = (id: string) => {
    startCase(id);
    setSelectedId(id);
  };

  return (
    <div className="cases-app">
      <div className="case-cards">
        {CASES.map((c) => {
          const ok = isCaseUnlocked(c.id);
          const res = state.caseProgress[c.id]?.result;
          const isActive = activeCaseId === c.id;
          return (
            <button
              key={c.id}
              className={`case-card ${selectedId === c.id ? 'case-card-selected' : ''} ${!ok ? 'case-card-locked' : ''}`}
              onClick={() => setSelectedId(c.id)}
            >
              <div className="case-card-top">
                <span className="mono case-num">{c.caseNumber}</span>
                {ok ? (
                  res ? (
                    <span className="case-grade">GRADE {res.grade}</span>
                  ) : (
                    <span className={`diff diff-${c.difficulty.toLowerCase()}`}>{c.difficulty}</span>
                  )
                ) : (
                  <Lock size={13} />
                )}
              </div>
              <div className="case-card-title">{c.title}</div>
              <div className="case-card-client">{c.client}</div>
              <div className="case-card-foot">
                {!ok ? (
                  <span className="dim">Locked</span>
                ) : res ? (
                  <span className="ok-text">
                    <CheckCircle2 size={12} /> Closed · {res.score}/100
                  </span>
                ) : isActive && state.caseProgress[c.id]?.startedAt ? (
                  <span className="case-live">
                    <span className="live-dot" /> In progress
                  </span>
                ) : (
                  <span className="dim">Open</span>
                )}
                <span className="mono">{formatMoney(c.payment)}</span>
              </div>
            </button>
          );
        })}
      </div>

      <div className="case-detail">
        <div className="case-detail-head">
          <div>
            <div className="case-detail-kicker">
              {caseData.caseNumber} · {caseData.type}
            </div>
            <h2>{caseData.title}</h2>
            <div className="case-detail-sub">
              {caseData.subtitle} · <span className="dim">{caseData.clientContact}</span>
            </div>
          </div>
          <div className="case-detail-tags">
            <span className={`diff diff-${caseData.difficulty.toLowerCase()}`}>{caseData.difficulty}</span>
            <span className="pill pill-dim">
              <Clock size={12} /> PAR {Math.round(caseData.timePar / 60)} MIN
            </span>
            <span className="pill pill-green">
              <DollarSign size={12} /> {formatMoney(caseData.payment)}
            </span>
          </div>
        </div>

        <div className="case-detail-scroll">
          {!unlocked && (
            <div className="case-lock-banner">
              <Lock size={16} />
              <div>
                <strong>This case file is sealed.</strong>
                <span>{lockReason ?? 'Raise your clearance to open this case.'}</span>
              </div>
            </div>
          )}

          {result && (
            <div className="case-result-banner">
              <div className={`grade-badge grade-${result.grade.replace('+', 'p')}`}>{result.grade}</div>
              <div className="case-result-main">
                <strong>Case closed · {result.score}/100</strong>
                <span>
                  Payout {formatMoney(result.payout)} · +{result.xp} XP · +{result.rep} rep ·{' '}
                  {result.correctCount}/{result.questionCount} correct
                </span>
              </div>
              <button className="btn btn-secondary btn-sm" onClick={() => setResultView({ caseId: caseData.id, result, live: false })}>
                <FileText size={14} /> View full report
              </button>
            </div>
          )}

          <div className="case-brief-grid">
            <div className="case-brief-main">
              <section className="case-section">
                <h3>
                  <Briefcase size={15} /> Summary
                </h3>
                <p>{caseData.summary}</p>
              </section>
              <section className="case-section">
                <h3>
                  <Flag size={15} /> What happened
                </h3>
                <p>{caseData.incident}</p>
              </section>
              <section className="case-section">
                <h3>
                  <Target size={15} /> Background
                </h3>
                <p>{caseData.background}</p>
              </section>
              <div className="case-lead">
                <span className="case-lead-label">START HERE</span>
                <p>{caseData.initialLead}</p>
              </div>
            </div>

            <aside className="case-brief-side">
              <div className="case-side-block">
                <div className="case-side-title">
                  <Target size={14} /> OBJECTIVES{' '}
                  <span className="dim">
                    {reqDone}/{requiredObjectives.length}
                  </span>
                </div>
                <ul className="obj-list">
                  {requiredObjectives.map((o) => {
                    const done = isObjectiveDone(caseData, o, state, Boolean(result));
                    return (
                      <li key={o.id} className={done ? 'obj-done' : ''}>
                        {done ? <CheckCircle2 size={15} /> : <Circle size={15} />}
                        <span>{o.text}</span>
                      </li>
                    );
                  })}
                </ul>
                <div className="case-side-title obj-optional-title">
                  <Star size={14} /> OPTIONAL{' '}
                  <span className="dim">
                    {optionalObjectives.filter((o) => isObjectiveDone(caseData, o, state, Boolean(result))).length}/
                    {optionalObjectives.length}
                  </span>
                </div>
                <ul className="obj-list obj-list-optional">
                  {optionalObjectives.map((o) => {
                    const done = isObjectiveDone(caseData, o, state, Boolean(result));
                    return (
                      <li key={o.id} className={done ? 'obj-done' : ''}>
                        {done ? <CheckCircle2 size={15} /> : <Circle size={15} />}
                        <span>{o.text}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="case-side-block">
                <div className="case-side-title">
                  <Award size={14} /> EVIDENCE PROGRESS
                </div>
                <div className="ev-progress">
                  <div className="bar-track">
                    <i style={{ width: `${ev.total ? (ev.found / ev.total) * 100 : 0}%` }} />
                  </div>
                  <span>
                    {ev.found} / {ev.total} records logged
                  </span>
                </div>
                <p className="dim small">
                  Evidence is 20% of the score. Open records in the apps and log what matters.
                </p>
              </div>
            </aside>
          </div>

          <div className="case-actions">
            {!unlocked ? (
              <button className="btn btn-secondary btn-lg" disabled>
                <Lock size={17} /> Sealed
              </button>
            ) : result ? (
              <>
                <button className="btn btn-secondary btn-lg" onClick={() => begin(caseData.id)}>
                  <RotateCcw size={17} /> Reopen case (fresh attempt)
                </button>
                <button className="btn btn-primary btn-lg" onClick={() => setResultView({ caseId: caseData.id, result, live: false })}>
                  <FileText size={17} /> View full report
                </button>
              </>
            ) : inProgress ? (
              <>
                <button className="btn btn-secondary btn-lg" onClick={() => begin(caseData.id)}>
                  <Play size={17} /> Resume investigation
                </button>
                <button className="btn btn-primary btn-lg" onClick={() => setReportOpen(true)}>
                  <FileText size={17} /> Submit report <ArrowRight size={17} />
                </button>
              </>
            ) : (
              <button className="btn btn-primary btn-lg" onClick={() => begin(caseData.id)}>
                <Play size={17} /> Start investigation <ArrowRight size={17} />
              </button>
            )}
            {completed && !result && <span className="dim small">Case already closed. Reopen it to improve your grade.</span>}
          </div>
          <p className="case-disclaimer">
            All clients, people, systems, logs, and network traffic in this case are fictional and simulated. Nothing
            leaves your browser.
          </p>
        </div>
      </div>

      {reportOpen && (
        <ReportModal
          caseId={caseData.id}
          onClose={() => setReportOpen(false)}
          onSubmitted={(res) => {
            setReportOpen(false);
            setResultView({ caseId: caseData.id, result: res, live: true });
          }}
        />
      )}

      {resultView && (
        <ResultModal
          caseId={resultView.caseId}
          result={resultView.result}
          live={resultView.live}
          onClose={() => setResultView(null)}
          onNextCase={(nextId) => {
            setResultView(null);
            begin(nextId);
          }}
        />
      )}
    </div>
  );
}
