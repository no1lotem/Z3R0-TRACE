export type AppId =
  | 'terminal'
  | 'network'
  | 'logs'
  | 'files'
  | 'board'
  | 'comms'
  | 'cases'
  | 'hq';

export type Difficulty = 'Easy' | 'Medium' | 'Hard' | 'Expert';
export type Severity = 'info' | 'warning' | 'critical';
export type LogSource = 'vpn' | 'firewall' | 'edr' | 'winsec' | 'sysmon' | 'helpdesk' | 'badge' | 'cloud' | 'hr' | 'ap' | 'bank' | 'board' | 'email';

export interface CaseFile {
  id: string;
  name: string;
  folder: 'case' | 'evidence' | 'recovered' | 'hidden';
  ext: string;
  size: string;
  modified: string;
  content: string;
  evidenceId?: string;
  hidden?: boolean;
  note?: string;
}

export interface LogEntry {
  id: string;
  ts: string;
  source: LogSource;
  host: string;
  user: string;
  severity: Severity;
  message: string;
  raw: string;
  evidenceId?: string;
}

export type NetNodeType = 'server' | 'workstation' | 'gateway' | 'database' | 'cloud' | 'attacker';
export type NetNodeStatus = 'normal' | 'watch' | 'compromised' | 'external';

export interface NetNode {
  id: string;
  label: string;
  sublabel: string;
  ip: string;
  type: NetNodeType;
  status: NetNodeStatus;
  x: number;
  y: number;
  os: string;
  risk: number;
  detail: string;
  evidenceId?: string;
  links: string[];
}

export interface NetEvent {
  id: string;
  ts: string;
  src: string;
  dst: string;
  port: number;
  protocol: string;
  bytes: string;
  status: 'allowed' | 'blocked' | 'flagged';
  note: string;
  evidenceId?: string;
}

export interface EvidenceMeta {
  id: string;
  title: string;
  kind: 'log' | 'file' | 'network' | 'comms' | 'web';
  summary: string;
  detail: string;
  key?: boolean;
  phantom?: boolean;
}

export interface BoardEntity {
  id: string;
  label: string;
  kind: 'person' | 'org' | 'account' | 'infra' | 'artifact' | 'mystery';
  sublabel: string;
  detail: string;
  revealOnEvidence?: string[];
}

export interface Objective {
  id: string;
  text: string;
  optional?: boolean;
  type: 'evidence' | 'board-link' | 'report';
  evidenceId?: string;
  nodeA?: string;
  nodeB?: string;
}

export interface ReportQuestion {
  id: string;
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
  weight: number;
}

export interface DecisionOption {
  label: string;
  endingTitle: string;
  endingText: string;
}

export interface CaseData {
  id: string;
  caseNumber: string;
  title: string;
  subtitle: string;
  type: string;
  difficulty: Difficulty;
  client: string;
  clientContact: string;
  payment: number;
  baseXp: number;
  baseRep: number;
  requiredRank: number;
  requiresCase?: string;
  timePar: number;
  summary: string;
  incident: string;
  background: string;
  initialLead: string;
  objectives: Objective[];
  questions: ReportQuestion[];
  decision?: { prompt: string; options: DecisionOption[] };
  files: CaseFile[];
  logs: LogEntry[];
  nodes: NetNode[];
  netEvents: NetEvent[];
  entities: BoardEntity[];
  evidence: EvidenceMeta[];
  correlations: { entity: string; kind: string; count: number; note: string }[];
  terminalTriggers: { match: string; evidenceId: string; output: string[] }[];
  reportKeywords: { narrative: string[]; recommendations: string[] };
  phantomFragment?: string;
  completionNote: string;
  nextTeaser: string;
}

export interface CommsCondition {
  type: 'always' | 'case-complete' | 'evidence' | 'rank';
  caseId?: string;
  value?: string | number;
}

export interface CommsMessage {
  id: string;
  sender: string;
  role?: string;
  ts: string;
  body: string;
  condition?: CommsCondition;
}

export interface CommsThread {
  id: string;
  title: string;
  subtitle: string;
  accent: string;
  messages: CommsMessage[];
}

export interface BoardLink {
  id: string;
  from: string;
  to: string;
  kind: 'associates' | 'supports' | 'contradicts';
}

export interface BoardPosition {
  x: number;
  y: number;
}

export interface CaseResult {
  score: number;
  grade: string;
  accuracy: number;
  correctCount: number;
  questionCount: number;
  evidenceFound: number;
  evidenceTotal: number;
  optionalDone: number;
  optionalTotal: number;
  timeBonus: number;
  reportScore: number;
  payout: number;
  xp: number;
  rep: number;
  answers: Record<string, number>;
  narrative: string;
  recommendations: string;
  decision?: number;
  elapsedSeconds: number;
  submittedAt: number;
  breakdown: { label: string; value: number; max: number }[];
}

export interface CaseProgress {
  startedAt?: number;
  completedAt?: number;
  result?: CaseResult;
}

export interface AppNotification {
  id: string;
  title: string;
  text: string;
  ts: number;
  kind: 'info' | 'success' | 'warning' | 'phantom';
  read: boolean;
}

export interface GameState {
  version: number;
  money: number;
  xp: number;
  reputation: number;
  totalEarned: number;
  casesSolved: number;
  completedCases: string[];
  caseProgress: Record<string, CaseProgress>;
  discoveredEvidence: Record<string, string[]>;
  boardLinks: Record<string, BoardLink[]>;
  boardPositions: Record<string, Record<string, BoardPosition>>;
  notifications: AppNotification[];
  seenMessages: string[];
  tutorialSeen: boolean;
  upgrades: string[];
  activeCaseId: string;
  ending?: string;
  createdAt: number;
  lastSavedAt: number;
}

export interface RankInfo {
  level: number;
  name: string;
  minXp: number;
  unlocks: string;
  clearance: string;
}

export interface Upgrade {
  id: string;
  name: string;
  cost: number;
  requiredRank: number;
  payoutBonus: number;
  xpBonus: number;
  repBonus: number;
  description: string;
  effect: string;
}
