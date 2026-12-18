import { useMemo, useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, FileText, Send, X } from 'lucide-react';
import { useGame } from '../game/state';
import { formatElapsedShort, getCase } from '../data/cases';
import type { CaseResult } from '../types';

interface Props {
  caseId: string;
  onClose: () => void;
  onSubmitted: (result: CaseResult) => void;
}

export default function ReportModal({ caseId, onClose, onSubmitted }: Props) {
  const { state, submitReport, now } = useGame();
  const caseData = getCase(caseId);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [narrative, setNarrative] = useState('');
  const [recommendations, setRecommendations] = useState('');
  const [error, setError] = useState<string | null>(null);

  const answeredCount = caseData.questions.filter((q) => answers[q.id] != null).length;
  const allAnswered = answeredCount === caseData.questions.length;
  const narrativeOk = narrative.trim().length >= 40;
  const recsOk = recommendations.trim().length >= 25;
  const canSubmit = allAnswered && narrativeOk && recsOk;

  const startedAt = state?.caseProgress[caseId]?.startedAt ?? Date.now();
  const elapsed = Math.max(0, Math.round((now - startedAt) / 1000));

  const steps = useMemo(
    () => [
      { key: 'findings', label: 'Findings', done: allAnswered },
      { key: 'narrative', label: 'Narrative', done: narrativeOk },
      { key: 'recommendations', label: 'Recommendations', done: recsOk },
    ],
    [allAnswered, narrativeOk, recsOk],
  );

  const handleSubmit = () => {
    if (answeredCount < caseData.questions.length) {
      setError('Answer every findings question before you submit.');
      setStep(0);
      return;
    }
    if (!narrativeOk) {
      setError('Write at least a few sentences in the narrative.');
      setStep(1);
      return;
    }
    if (!recsOk) {
      setError('Add at least one clear recommendation.');
      setStep(2);
      return;
    }
    setError(null);
    const result = submitReport(caseId, { answers, narrative, recommendations });
    if (result) onSubmitted(result);
  };

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="report-card" onMouseDown={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <header className="report-head">
          <div>
            <div className="result-kicker">INCIDENT REPORT · {caseData.caseNumber}</div>
            <h2>{caseData.title}</h2>
          </div>
          <div className="report-head-right">
            <span className="pill pill-dim">
              ELAPSED {formatElapsedShort(elapsed)} · PAR {Math.round(caseData.timePar / 60)}m
            </span>
            <button className="icon-btn" onClick={onClose} aria-label="Close report form">
              <X size={18} />
            </button>
          </div>
        </header>

        <div className="report-steps">
          {steps.map((s, i) => (
            <button
              key={s.key}
              className={`report-step ${step === i ? 'report-step-active' : ''} ${s.done ? 'report-step-done' : ''}`}
              onClick={() => setStep(i)}
            >
              <span className="report-step-num">{s.done ? <CheckCircle2 size={14} /> : i + 1}</span>
              {s.label}
            </button>
          ))}
        </div>

        <div className="report-body">
          {step === 0 && (
            <div className="report-section">
              <div className="report-help">
                Answer each question from the evidence. Answers carry 50% of the score, so check the logs and files
                before you choose.
              </div>
              {caseData.questions.map((q, qi) => (
                <div key={q.id} className="question-block">
                  <div className="question-title">
                    <span className="question-num">{qi + 1}</span>
                    {q.prompt}
                  </div>
                  <div className="question-options">
                    {q.options.map((opt, oi) => (
                      <label key={oi} className={`option ${answers[q.id] === oi ? 'option-selected' : ''}`}>
                        <input
                          type="radio"
                          name={q.id}
                          checked={answers[q.id] === oi}
                          onChange={() => setAnswers((a) => ({ ...a, [q.id]: oi }))}
                        />
                        <span className="option-mark" />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {step === 1 && (
            <div className="report-section">
              <div className="report-help">
                Write what happened, in order. Name the people, accounts, IP addresses, timestamps, and files that
                prove it. The grader checks that your narrative covers the key facts of the case.
              </div>
              <label className="field-label" htmlFor="narrative">
                Incident narrative
              </label>
              <textarea
                id="narrative"
                className="report-textarea"
                rows={11}
                value={narrative}
                onChange={(e) => setNarrative(e.target.value)}
                placeholder="At 01:43 on 12 November, ..."
              />
              <div className="field-foot">
                <span className={narrativeOk ? 'ok-text' : 'dim'}>{narrative.trim().length} characters</span>
                <span className="dim">Minimum 40 characters. Aim for 5 to 8 clear sentences.</span>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="report-section">
              <div className="report-help">
                Tell the client how to stop this from happening again. Use concrete actions: what to disable, revoke,
                block, monitor, or change. Recommendations carry part of the report score.
              </div>
              <label className="field-label" htmlFor="recs">
                Recommendations
              </label>
              <textarea
                id="recs"
                className="report-textarea"
                rows={9}
                value={recommendations}
                onChange={(e) => setRecommendations(e.target.value)}
                placeholder="1. Disable the shared service account and ..."
              />
              <div className="field-foot">
                <span className={recsOk ? 'ok-text' : 'dim'}>{recommendations.trim().length} characters</span>
                <span className="dim">Minimum 25 characters. 3 to 5 specific actions work best.</span>
              </div>
              <div className="report-summary">
                <FileText size={14} />
                <span>
                  {answeredCount}/{caseData.questions.length} questions answered · Narrative{' '}
                  {narrativeOk ? 'ready' : 'needs more detail'} · Recommendations {recsOk ? 'ready' : 'need more detail'}
                </span>
              </div>
            </div>
          )}
        </div>

        {error && <div className="report-error">{error}</div>}

        <footer className="report-foot">
          <button className="btn btn-ghost" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>
            <ChevronLeft size={15} /> Back
          </button>
          <div className="report-foot-right">
            {step < steps.length - 1 ? (
              <button className="btn btn-primary" onClick={() => setStep((s) => Math.min(steps.length - 1, s + 1))}>
                Next section <ChevronRight size={15} />
              </button>
            ) : (
              <button className="btn btn-primary" disabled={!canSubmit} onClick={handleSubmit}>
                <Send size={15} /> Submit report
              </button>
            )}
          </div>
        </footer>
      </div>
    </div>
  );
}
