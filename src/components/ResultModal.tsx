import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  DollarSign,
  Eye,
  FileText,
  Sparkles,
  Star,
  TrendingUp,
  X,
  XCircle,
} from 'lucide-react';
import { useGame } from '../game/state';
import { formatElapsedShort, formatMoney, getCase } from '../data/cases';
import type { CaseResult } from '../types';

interface Props {
  caseId: string;
  result: CaseResult;
  live?: boolean;
  onClose: () => void;
  onNextCase?: (caseId: string) => void;
}

export default function ResultModal({ caseId, result, live, onClose, onNextCase }: Props) {
  const { state, chooseDecision, isCaseUnlocked } = useGame();
  const caseData = getCase(caseId);
  const [picked, setPicked] = useState<number | null>(result.decision ?? null);

  const phantomMeta = useMemo(() => caseData.evidence.find((e) => e.phantom), [caseData]);
  const found = state?.discoveredEvidence[caseId] ?? [];
  const phantomFound = Boolean(phantomMeta && found.includes(phantomMeta.id));

  const nextCase = useMemo(() => {
    const idx = caseData.id === 'case-001' ? 0 : caseData.id === 'case-002' ? 1 : 2;
    const candidate = idx < 2 ? ['case-002', 'case-003'][idx] : null;
    if (!candidate) return null;
    if (!isCaseUnlocked(candidate)) return null;
    return getCase(candidate);
  }, [caseData.id, isCaseUnlocked]);

  const decisionChosen = result.decision != null ? caseData.decision?.options[result.decision] : null;

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="result-card" onMouseDown={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <button className="icon-btn result-close" onClick={onClose} aria-label="Close report">
          <X size={18} />
        </button>

        <div className="result-hero">
          <div className={`grade-ring grade-${result.grade.replace('+', 'p')}`}>
            <span className="grade-letter">{result.grade}</span>
            <span className="grade-sub">GRADE</span>
          </div>
          <div className="result-hero-text">
            <div className="result-kicker">
              {live ? 'REPORT SUBMITTED' : 'CASE FILE'} · {caseData.caseNumber} · {caseData.title}
            </div>
            <h2>
              {result.score}
              <span>/100</span>
            </h2>
            <p>{caseData.completionNote}</p>
          </div>
        </div>

        <div className="result-grid">
          <div className="result-panel">
            <div className="result-panel-title">Score breakdown</div>
            {result.breakdown.map((b) => (
              <div key={b.label} className="bar-row">
                <div className="bar-head">
                  <span>{b.label}</span>
                  <strong>
                    {b.value} <em>/ {b.max}</em>
                  </strong>
                </div>
                <div className="bar-track">
                  <i style={{ width: `${Math.max(0, Math.min(100, (b.value / b.max) * 100))}%` }} />
                </div>
              </div>
            ))}
            <div className="result-mini">
              <span>
                <CheckCircle2 size={13} /> {result.correctCount}/{result.questionCount} answers correct ({result.accuracy}%)
              </span>
              <span>
                <Eye size={13} /> {result.evidenceFound}/{result.evidenceTotal} evidence logged
              </span>
              <span>
                <Sparkles size={13} /> {result.optionalDone}/{result.optionalTotal} optional objectives
              </span>
              <span>
                <Clock size={13} /> {formatElapsedShort(result.elapsedSeconds)} (par {Math.round(caseData.timePar / 60)}m)
              </span>
            </div>
          </div>

          <div className="result-panel">
            <div className="result-panel-title">Payout &amp; rewards</div>
            <div className="reward-grid">
              <div className="reward reward-money">
                <DollarSign size={18} />
                <div>
                  <span>PAYOUT</span>
                  <strong>{formatMoney(result.payout)}</strong>
                </div>
              </div>
              <div className="reward reward-xp">
                <TrendingUp size={18} />
                <div>
                  <span>EXPERIENCE</span>
                  <strong>+{result.xp} XP</strong>
                </div>
              </div>
              <div className="reward reward-rep">
                <Star size={18} />
                <div>
                  <span>REPUTATION</span>
                  <strong>+{result.rep}</strong>
                </div>
              </div>
            </div>
            <div className="result-note">
              <Award size={13} /> The grade multiplier applies to payout, XP, and reputation. Higher grades pay more.
            </div>
          </div>
        </div>

        {phantomFound && phantomMeta && (
          <div className="phantom-fragment">
            <div className="phantom-fragment-head">
              <span className="live-dot live-dot-red" /> HIDDEN ARTIFACT RECOVERED
            </div>
            <div className="phantom-fragment-text">{caseData.phantomFragment}</div>
            <p>{phantomMeta.detail}</p>
          </div>
        )}
        {!phantomFound && (
          <div className="result-missed">
            <Eye size={14} /> You finished without recovering the hidden artifact. Enable "Show hidden" in File Explorer
            and check every folder to find it on another attempt.
          </div>
        )}

        <div className="result-panel">
          <div className="result-panel-title">Findings review</div>
          <div className="review-list">
            {caseData.questions.map((q, i) => {
              const given = result.answers[q.id];
              const correct = given === q.answer;
              return (
                <div key={q.id} className={`review-item ${correct ? 'review-ok' : 'review-bad'}`}>
                  <div className="review-q">
                    {correct ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
                    <span>
                      {i + 1}. {q.prompt}
                    </span>
                  </div>
                  <div className="review-answers">
                    <span>
                      Your answer: <strong>{given != null ? q.options[given] : 'Not answered'}</strong>
                    </span>
                    {!correct && (
                      <span>
                        Correct answer: <strong>{q.options[q.answer]}</strong>
                      </span>
                    )}
                  </div>
                  <p className="review-explain">{q.explanation}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="result-panel">
          <div className="result-panel-title">
            <FileText size={13} /> Your report
          </div>
          <div className="report-copy">
            <div>
              <div className="report-copy-label">NARRATIVE</div>
              <p>{result.narrative || 'No narrative was written.'}</p>
            </div>
            <div>
              <div className="report-copy-label">RECOMMENDATIONS</div>
              <p>{result.recommendations || 'No recommendations were written.'}</p>
            </div>
          </div>
        </div>

        {caseData.decision && (
          <div className="decision-panel">
            <div className="decision-kicker">
              <span className="live-dot live-dot-red" /> PHANTOM NETWORK · FINAL DECISION
            </div>
            <h3>{caseData.decision.prompt}</h3>
            {decisionChosen ? (
              <div className="ending-box">
                <div className="ending-title">{decisionChosen.endingTitle}</div>
                <p>{decisionChosen.endingText}</p>
              </div>
            ) : (
              <>
                <p className="decision-note">
                  This choice is final for this career. Read each option before you confirm. The outcome is saved to
                  your case file.
                </p>
                <div className="decision-options">
                  {caseData.decision.options.map((o, i) => (
                    <button
                      key={i}
                      className={`decision-option ${picked === i ? 'decision-option-picked' : ''}`}
                      onClick={() => setPicked(i)}
                    >
                      <span className="decision-radio">{picked === i ? '●' : '○'}</span>
                      <span>{o.label}</span>
                    </button>
                  ))}
                </div>
                <button
                  className="btn btn-danger"
                  disabled={picked == null}
                  onClick={() => {
                    if (picked == null) return;
                    chooseDecision(caseId, picked);
                  }}
                >
                  Confirm final decision <ArrowRight size={15} />
                </button>
              </>
            )}
          </div>
        )}

        <div className="result-foot">
          <p className="result-teaser">{caseData.nextTeaser}</p>
          <div className="result-actions">
            <button className="btn btn-ghost" onClick={onClose}>
              {live ? 'Return to workstation' : 'Close'}
            </button>
            {live && nextCase && (
              <button className="btn btn-primary" onClick={() => onNextCase?.(nextCase.id)}>
                Start {nextCase.caseNumber} <ArrowRight size={15} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
