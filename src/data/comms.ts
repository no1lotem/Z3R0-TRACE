import type { CommsCondition, CommsMessage, CommsThread, GameState } from '../types';

export const COMMS_THREADS: CommsThread[] = [
  {
    id: 'elias',
    title: 'Elias Ward',
    subtitle: 'Managing Director · ZERO TRACE',
    accent: '#3d9bff',
    messages: [
      {
        id: 'm-elias-1',
        sender: 'Elias Ward',
        role: 'Managing Director',
        ts: '08:02',
        condition: { type: 'always' },
        body: 'Morning. Your workstation is live. We have a small client waiting: Halcyon Freight. Open Case Manager, read the brief, and start the clock when you are ready.',
      },
      {
        id: 'm-elias-2',
        sender: 'Elias Ward',
        role: 'Managing Director',
        ts: '08:03',
        condition: { type: 'always' },
        body: 'Three rules: follow the evidence, log what matters, and never trust one log line on its own. If a fact matters, put it on the board and cite it in your report.',
      },
      {
        id: 'm-elias-3',
        sender: 'Elias Ward',
        role: 'Managing Director',
        ts: '16:40',
        condition: { type: 'case-complete', caseId: 'case-001' },
        body: 'Clean work on Halcyon. The client is happy. One odd thing: their IT team found a deleted temp file with the word PHANTOM in it. Probably noise. Probably.',
      },
      {
        id: 'm-elias-4',
        sender: 'Elias Ward',
        role: 'Managing Director',
        ts: '09:10',
        condition: { type: 'case-complete', caseId: 'case-001' },
        body: 'You are cleared for more complex work. Veridian Biotics has a leak. Their trial data showed up in a rival investor deck. Case ZT-2031 is in your queue.',
      },
      {
        id: 'm-elias-5',
        sender: 'Elias Ward',
        role: 'Managing Director',
        ts: '17:25',
        condition: { type: 'case-complete', caseId: 'case-002' },
        body: 'Veridian\'s board wants discretion. I read the phrase "Operation Glasshouse" in that hidden file. That is the second PHANTOM reference this month. That is not noise.',
      },
      {
        id: 'm-elias-6',
        sender: 'Elias Ward',
        role: 'Managing Director',
        ts: '08:35',
        condition: { type: 'case-complete', caseId: 'case-002' },
        body: 'Northstar Clearing just called our emergency line. $4.2 million moved through a shell vendor, and someone pulled a board pack at 01:52. This one is different. Read everything twice.',
      },
      {
        id: 'm-elias-7',
        sender: 'Elias Ward',
        role: 'Managing Director',
        ts: '18:05',
        condition: { type: 'case-complete', caseId: 'case-003' },
        body: 'I have read your report. The partners are meeting tonight. Whatever we found, PHANTOM is bigger than three clients. Keep your badge close.',
      },
    ],
  },
  {
    id: 'halcyon',
    title: 'Halcyon Freight',
    subtitle: 'Mira Chen · IT Operations Manager',
    accent: '#3dd6f5',
    messages: [
      {
        id: 'm-halcyon-1',
        sender: 'Mira Chen',
        role: 'Client · IT Operations',
        ts: '07:58',
        condition: { type: 'always' },
        body: 'Thanks for taking this. Our freight server sent a huge outbound flow around 02:00. We pulled VPN, firewall, and EDR records for you. I do not know how anyone got in.',
      },
      {
        id: 'm-halcyon-2',
        sender: 'Mira Chen',
        role: 'Client · IT Operations',
        ts: '08:00',
        condition: { type: 'always' },
        body: 'Mira here — I got a flood of MFA prompts on my phone that night. I am worried I did something wrong. Please look at ticket #8841 before you decide.',
      },
      {
        id: 'm-halcyon-3',
        sender: 'Mira Chen',
        role: 'Client · IT Operations',
        ts: '16:45',
        condition: { type: 'case-complete', caseId: 'case-001' },
        body: 'Your report helped us contain the incident. We rotated the service credential and blocked the relay. Thank you for being fair to Mira.',
      },
    ],
  },
  {
    id: 'veridian',
    title: 'Veridian Biotics',
    subtitle: 'Dr. Amara Okafor · Translational Science',
    accent: '#42e2a2',
    messages: [
      {
        id: 'm-veridian-1',
        sender: 'Dr. Amara Okafor',
        role: 'Client · Head of Translational Science',
        ts: '09:12',
        condition: { type: 'case-complete', caseId: 'case-001' },
        body: 'Hello. A draft of our NV-9 trial results appeared in a competitor\'s investor deck. We have a forensic image of the research workstation. We need this handled carefully.',
      },
      {
        id: 'm-veridian-2',
        sender: 'Dr. Amara Okafor',
        role: 'Client · Head of Translational Science',
        ts: '09:14',
        condition: { type: 'case-complete', caseId: 'case-001' },
        body: 'Dr. Ortiz says she is innocent. Priya Shah in business development has been nervous. Tomás Reed left us weeks ago. I do not know what to believe.',
      },
      {
        id: 'm-veridian-3',
        sender: 'Dr. Amara Okafor',
        role: 'Client · Head of Translational Science',
        ts: '17:30',
        condition: { type: 'case-complete', caseId: 'case-002' },
        body: 'The board accepted your findings. We are tightening contractor access. Please keep Dr. Ortiz\'s name out of the public record. She has been through enough.',
      },
    ],
  },
  {
    id: 'northstar',
    title: 'Northstar Clearing',
    subtitle: 'Mira Solis · General Counsel',
    accent: '#ffb454',
    messages: [
      {
        id: 'm-northstar-1',
        sender: 'Mira Solis',
        role: 'Client · General Counsel',
        ts: '08:30',
        condition: { type: 'case-complete', caseId: 'case-002' },
        body: 'This is a sensitive matter. $4.2 million went to a vendor called Brightline Advisory. Our compliance lead found it, then someone downloaded a board pack at 01:52. She says it was not her.',
      },
      {
        id: 'm-northstar-2',
        sender: 'Mira Solis',
        role: 'Client · General Counsel',
        ts: '08:32',
        condition: { type: 'case-complete', caseId: 'case-002' },
        body: 'Four people had a path to that data: Nadia Kestrel, Ruben Vale, Celeste Ong, and Jonas Pell. I need to know which one is the threat, and whether this is connected to your other cases.',
      },
      {
        id: 'm-northstar-3',
        sender: 'Mira Solis',
        role: 'Client · General Counsel',
        ts: '18:20',
        condition: { type: 'case-complete', caseId: 'case-003' },
        body: 'We have frozen the remaining payments and placed the employee on leave. Your report is with counsel. Thank you for moving quickly — and for being precise.',
      },
    ],
  },
  {
    id: 'phantom',
    title: 'UNKNOWN SENDER',
    subtitle: 'Encrypted channel · origin masked',
    accent: '#ff6174',
    messages: [
      {
        id: 'm-phantom-1',
        sender: 'UNKNOWN',
        role: 'Encrypted · 1 hop',
        ts: '—',
        condition: { type: 'evidence', value: 'ev-phantom-1' },
        body: 'You found our first breadcrumb. Good. Most analysts never look below the surface.',
      },
      {
        id: 'm-phantom-2',
        sender: 'UNKNOWN',
        role: 'Encrypted · 2 hops',
        ts: '—',
        condition: { type: 'evidence', value: 'ev-phantom-2' },
        body: 'Reed was useful. The ledger is already moving. You are closer than you think.',
      },
      {
        id: 'm-phantom-3',
        sender: 'UNKNOWN',
        role: 'Encrypted · origin masked',
        ts: '—',
        condition: { type: 'evidence', value: 'ev-phantom-3' },
        body: 'You have the full picture now. The question is what you will do with it. We will be watching.',
      },
      {
        id: 'm-phantom-4',
        sender: 'UNKNOWN',
        role: 'Encrypted · origin masked',
        ts: '—',
        condition: { type: 'case-complete', caseId: 'case-003' },
        body: 'The network does not end with Pell. It adapts. It waits. It remembers who solved the puzzle.',
      },
    ],
  },
];

export function conditionMet(condition: CommsCondition | undefined, state: GameState): boolean {
  if (!condition || condition.type === 'always') return true;
  if (condition.type === 'case-complete') {
    return Boolean(condition.caseId && state.completedCases.includes(condition.caseId));
  }
  if (condition.type === 'evidence') {
    return Object.values(state.discoveredEvidence).some((ids) => ids.includes(String(condition.value)));
  }
  if (condition.type === 'rank') {
    const xp = state.xp;
    const thresholds = [0, 150, 500, 1100, 1800, 2600];
    return xp >= (thresholds[Number(condition.value) - 1] ?? 0);
  }
  return false;
}

export function visibleMessages(thread: CommsThread, state: GameState): CommsMessage[] {
  return thread.messages.filter((m) => conditionMet(m.condition, state));
}

export function visibleThreads(state: GameState): { thread: CommsThread; messages: CommsMessage[] }[] {
  return COMMS_THREADS.map((thread) => ({ thread, messages: visibleMessages(thread, state) })).filter((item) => item.messages.length > 0);
}

export function unreadThreadCount(state: GameState): number {
  return visibleThreads(state).filter(({ messages }) => messages.some((m) => !state.seenMessages.includes(m.id))).length;
}
