import type { CaseData, CaseResult, GameState, Objective } from '../types';
import { getRankInfo, RANKS } from '../data/ranks';
import { UPGRADES } from '../data/upgrades';

export const GRADE_TABLE: { grade: string; min: number; multiplier: number }[] = [
  { grade: 'A+', min: 95, multiplier: 1.5 },
  { grade: 'A', min: 88, multiplier: 1.35 },
  { grade: 'B+', min: 81, multiplier: 1.2 },
  { grade: 'B', min: 74, multiplier: 1.1 },
  { grade: 'C+', min: 67, multiplier: 1.0 },
  { grade: 'C', min: 60, multiplier: 0.9 },
  { grade: 'D', min: 50, multiplier: 0.75 },
  { grade: 'F', min: 0, multiplier: 0.5 },
];

export function gradeFor(score: number): { grade: string; multiplier: number } {
  const row = GRADE_TABLE.find((g) => score >= g.min) ?? GRADE_TABLE[GRADE_TABLE.length - 1];
  return { grade: row.grade, multiplier: row.multiplier };
}

export function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

export function isObjectiveDone(
  caseData: CaseData,
  objective: Objective,
  state: GameState,
  hasReport = false,
): boolean {
  if (objective.type === 'report') return hasReport;
  if (objective.type === 'evidence') {
    const found = state.discoveredEvidence[caseData.id] ?? [];
    return Boolean(objective.evidenceId && found.includes(objective.evidenceId));
  }
  if (objective.type === 'board-link') {
    const links = state.boardLinks[caseData.id] ?? [];
    return links.some(
      (l) =>
        (l.from === objective.nodeA && l.to === objective.nodeB) ||
        (l.from === objective.nodeB && l.to === objective.nodeA),
    );
  }
  return false;
}

export function evidenceProgress(caseData: CaseData, state: GameState): { found: number; total: number } {
  const found = state.discoveredEvidence[caseData.id] ?? [];
  const valid = caseData.evidence.filter((e) => found.includes(e.id));
  return { found: valid.length, total: caseData.evidence.length };
}

export function keywordScore(text: string, keywords: string[]): { ratio: number; hits: string[] } {
  if (keywords.length === 0) return { ratio: 1, hits: [] };
  const lower = text.toLowerCase();
  const hits = keywords.filter((k) => lower.includes(k.toLowerCase()));
  return { ratio: hits.length / keywords.length, hits };
}

export function computeReportScore(
  caseData: CaseData,
  narrative: string,
  recommendations: string,
): { points: number; narrativeRatio: number; recRatio: number } {
  const narr = keywordScore(narrative, caseData.reportKeywords.narrative);
  const rec = keywordScore(recommendations, caseData.reportKeywords.recommendations);
  const narrFactor = narrative.trim().length >= 120 ? 1 : narrative.trim().length >= 40 ? 0.6 : 0;
  const recFactor = recommendations.trim().length >= 60 ? 1 : recommendations.trim().length >= 25 ? 0.6 : 0;
  const points = 10 * (0.6 * clamp01(narr.ratio * narrFactor) + 0.4 * clamp01(rec.ratio * recFactor));
  return { points, narrativeRatio: narr.ratio, recRatio: rec.ratio };
}

export interface SubmitInput {
  answers: Record<string, number>;
  narrative: string;
  recommendations: string;
  decision?: number;
  elapsedSeconds: number;
}

export function computeResult(caseData: CaseData, state: GameState, input: SubmitInput): CaseResult {
  // 1. Accuracy (50%)
  const totalWeight = caseData.questions.reduce((sum, q) => sum + q.weight, 0) || 1;
  let correctWeight = 0;
  let correctCount = 0;
  for (const q of caseData.questions) {
    if (input.answers[q.id] === q.answer) {
      correctWeight += q.weight;
      correctCount += 1;
    }
  }
  const accuracyRaw = correctWeight / totalWeight;
  const accuracyPoints = accuracyRaw * 50;

  // 2. Evidence (20%)
  const ev = evidenceProgress(caseData, state);
  const evidencePoints = ev.total > 0 ? (ev.found / ev.total) * 20 : 20;

  // 3. Optional objectives (10%)
  const optional = caseData.objectives.filter((o) => o.optional);
  const optionalDone = optional.filter((o) => isObjectiveDone(caseData, o, state, true)).length;
  const optionalPoints = optional.length > 0 ? (optionalDone / optional.length) * 10 : 10;

  // 4. Report quality (10%)
  const report = computeReportScore(caseData, input.narrative, input.recommendations);

  // 5. Speed (10%)
  const par = caseData.timePar;
  const elapsed = Math.max(0, Math.round(input.elapsedSeconds));
  const speedRatio = elapsed <= par ? 1 : clamp01(1 - (elapsed - par) / (par * 2));
  const timeBonus = speedRatio * 10;

  const rawScore = accuracyPoints + evidencePoints + optionalPoints + report.points + timeBonus;
  const score = Math.max(0, Math.min(100, Math.round(rawScore)));
  const { grade, multiplier } = gradeFor(score);

  // Bonuses
  const rank = getRankInfo(state.xp);
  const ownedUpgrades = UPGRADES.filter((u) => state.upgrades.includes(u.id));
  const upgradePayout = ownedUpgrades.reduce((sum, u) => sum + u.payoutBonus, 0);
  const upgradeXp = ownedUpgrades.reduce((sum, u) => sum + u.xpBonus, 0);
  const upgradeRep = ownedUpgrades.reduce((sum, u) => sum + u.repBonus, 0);
  const rankBonus = rank.level >= 5 ? 0.1 : 0;

  const payout = Math.round(caseData.payment * multiplier * (1 + upgradePayout + rankBonus));
  const xp = Math.round(caseData.baseXp * multiplier * (1 + upgradeXp));
  const rep = Math.round(caseData.baseRep * multiplier + upgradeRep);

  return {
    score,
    grade,
    accuracy: Math.round(accuracyRaw * 100),
    correctCount,
    questionCount: caseData.questions.length,
    evidenceFound: ev.found,
    evidenceTotal: ev.total,
    optionalDone,
    optionalTotal: optional.length,
    timeBonus: Math.round(timeBonus * 10) / 10,
    reportScore: Math.round(report.points * 10) / 10,
    payout,
    xp,
    rep,
    answers: input.answers,
    narrative: input.narrative,
    recommendations: input.recommendations,
    decision: input.decision,
    elapsedSeconds: elapsed,
    submittedAt: Date.now(),
    breakdown: [
      { label: 'Accuracy', value: Math.round(accuracyPoints * 10) / 10, max: 50 },
      { label: 'Evidence found', value: Math.round(evidencePoints * 10) / 10, max: 20 },
      { label: 'Optional objectives', value: Math.round(optionalPoints * 10) / 10, max: 10 },
      { label: 'Report quality', value: Math.round(report.points * 10) / 10, max: 10 },
      { label: 'Speed', value: Math.round(timeBonus * 10) / 10, max: 10 },
    ],
  };
}

export function rankForXp(xp: number) {
  return getRankInfo(xp);
}

export function rankUpBetween(prevXp: number, nextXp: number): number[] {
  return RANKS.filter((r) => r.minXp > prevXp && r.minXp <= nextXp).map((r) => r.level);
}
