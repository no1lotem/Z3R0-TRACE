import type { RankInfo } from '../types';

export const RANKS: RankInfo[] = [
  {
    level: 1,
    name: 'Junior Analyst',
    minXp: 0,
    unlocks: 'Core workstation and basic investigations',
    clearance: 'LEVEL 1 // BASIC',
  },
  {
    level: 2,
    name: 'Security Analyst',
    minXp: 150,
    unlocks: 'Log Analyzer: Correlation view',
    clearance: 'LEVEL 2 // STANDARD',
  },
  {
    level: 3,
    name: 'Digital Investigator',
    minXp: 500,
    unlocks: 'Timeline view and terminal trace command',
    clearance: 'LEVEL 3 // FORENSIC',
  },
  {
    level: 4,
    name: 'Senior Analyst',
    minXp: 1100,
    unlocks: 'Network Monitor: risk scoring',
    clearance: 'LEVEL 4 // SENIOR',
  },
  {
    level: 5,
    name: 'Security Consultant',
    minXp: 1800,
    unlocks: '+10% contract bonus on every case',
    clearance: 'LEVEL 5 // CONSULTANT',
  },
  {
    level: 6,
    name: 'Director',
    minXp: 2600,
    unlocks: 'Elite clearance and the Director dossier',
    clearance: 'LEVEL 6 // DIRECTOR',
  },
];

export function getRankInfo(xp: number): RankInfo {
  let current = RANKS[0];
  for (const rank of RANKS) {
    if (xp >= rank.minXp) current = rank;
  }
  return current;
}

export function getNextRank(xp: number): RankInfo | null {
  return RANKS.find((r) => r.minXp > xp) ?? null;
}
