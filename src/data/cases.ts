import type { CaseData } from '../types';
import { CASE_ONE } from './case1';
import { CASE_TWO } from './case2';
import { CASE_THREE } from './case3';

export const CASES: CaseData[] = [CASE_ONE, CASE_TWO, CASE_THREE];

export function getCase(caseId: string): CaseData {
  return CASES.find((c) => c.id === caseId) ?? CASES[0];
}

export function getEvidenceMeta(caseId: string, evidenceId: string) {
  return getCase(caseId).evidence.find((e) => e.id === evidenceId);
}

export function formatMoney(value: number): string {
  return '$' + value.toLocaleString('en-US');
}

export function formatTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function formatElapsedShort(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}m ${String(s).padStart(2, '0')}s`;
}

export function formatClock(ts: number): string {
  return new Date(ts).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
}
