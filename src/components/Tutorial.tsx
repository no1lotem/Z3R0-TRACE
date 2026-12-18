import { useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  FileText,
  FolderSearch,
  LayoutGrid,
  ScrollText,
  ShieldCheck,
  Terminal,
  X,
} from 'lucide-react';

interface Step {
  icon: React.ReactNode;
  kicker: string;
  title: string;
  body: string;
  tips: string[];
}

const STEPS: Step[] = [
  {
    icon: <ShieldCheck size={26} />,
    kicker: 'WELCOME',
    title: 'You are a ZERO TRACE investigator',
    body: 'ZERO TRACE is a fictional cyber-investigation firm. You get a workstation, a client case, and a set of evidence. Your job is to find what happened and prove it.',
    tips: [
      'Everything in this game is simulated and fictional.',
      'Each case takes about 10 to 20 minutes.',
      'No network traffic leaves your browser.',
    ],
  },
  {
    icon: <Terminal size={26} />,
    kicker: 'STEP 01',
    title: 'Open the Case Manager and read the brief',
    body: 'The Case Manager shows the client, the incident, your objectives, and the Submit Report button. Read the brief first, then start the case. The clock starts when you start the case.',
    tips: [
      'Objectives in blue are required. Objectives in amber are optional.',
      'You can reopen a finished case to get a better grade.',
    ],
  },
  {
    icon: <ScrollText size={26} />,
    kicker: 'STEP 02',
    title: 'Follow the evidence across the apps',
    body: 'Use Terminal, Network Monitor, Log Analyzer, and File Explorer to examine records. Some records are misleading. Compare timestamps and sources before you decide what is true.',
    tips: [
      'When a record matters, press "Log evidence" so it counts toward your score.',
      'Hidden artifacts live in the /hidden folder. Turn on "Show hidden".',
      'The terminal accepts simulated commands such as whois, nmap, ping, ls, cat, and trace.',
    ],
  },
  {
    icon: <LayoutGrid size={26} />,
    kicker: 'STEP 03',
    title: 'Map the case on the Investigation Board',
    body: 'The board shows people, accounts, and infrastructure. Turn on Connect mode, then click two cards to link them. Choose a link type that describes the relation.',
    tips: [
      'New entities appear when you find the right evidence.',
      'You can drag cards to arrange your theory.',
    ],
  },
  {
    icon: <FileText size={26} />,
    kicker: 'STEP 04',
    title: 'Submit the report',
    body: 'Answer the findings questions, write a short narrative, and add recommendations. Your grade depends on accuracy, evidence found, optional objectives, report quality, and speed.',
    tips: [
      'Grades run from F to A+. Higher grades pay more money, XP, and reputation.',
      'Use the real account names, IP addresses, and timestamps in your narrative.',
    ],
  },
  {
    icon: <FolderSearch size={26} />,
    kicker: 'STEP 05',
    title: 'Grow your career',
    body: 'XP unlocks clearance levels and new tools. Money buys office upgrades in HQ. Some cases unlock only after you raise your clearance and close the earlier case.',
    tips: [
      'Open Communications for client messages and encrypted notes.',
      'Open HQ to see ranks, upgrades, and the Director dossier.',
    ],
  },
];

interface Props {
  onClose: () => void;
  onFinish?: () => void;
}

export default function Tutorial({ onClose, onFinish }: Props) {
  const [step, setStep] = useState(0);
  const current = STEPS[step];
  const last = step === STEPS.length - 1;

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="tutorial-card" onMouseDown={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <button className="icon-btn tutorial-close" onClick={onClose} aria-label="Close tutorial">
          <X size={18} />
        </button>
        <div className="tutorial-art">
          <div className="tutorial-icon">{current.icon}</div>
          <div className="tutorial-kicker">{current.kicker}</div>
          <h2>{current.title}</h2>
          <ul className="tutorial-tips">
            {current.tips.map((tip, i) => (
              <li key={i}>{tip}</li>
            ))}
          </ul>
        </div>
        <div className="tutorial-body">
          <p>{current.body}</p>
          <div className="tutorial-dots">
            {STEPS.map((_, i) => (
              <button
                key={i}
                className={`dot ${i === step ? 'dot-active' : ''}`}
                onClick={() => setStep(i)}
                aria-label={`Go to step ${i + 1}`}
              />
            ))}
          </div>
          <div className="tutorial-actions">
            <button className="btn btn-ghost" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>
              <ChevronLeft size={16} /> Back
            </button>
            {last ? (
              <button
                className="btn btn-primary"
                onClick={() => {
                  onFinish?.();
                  onClose();
                }}
              >
                Start working <ArrowRight size={16} />
              </button>
            ) : (
              <button className="btn btn-primary" onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}>
                Next <ArrowRight size={16} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
