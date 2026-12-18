import type { CaseData } from '../types';
import { makeLogs } from './helpers';

export const CASE_THREE: CaseData = {
  id: 'case-003',
  caseNumber: 'ZT-3096',
  title: 'The Ghost Ledger',
  subtitle: 'A shell vendor and a stolen board account at Northstar Clearing',
  type: 'Insider Threat / The Phantom Network',
  difficulty: 'Hard',
  client: 'Northstar Clearing',
  clientContact: 'Mira Solis · General Counsel',
  payment: 12000,
  baseXp: 1200,
  baseRep: 40,
  requiredRank: 3,
  requiresCase: 'case-002',
  timePar: 3000,
  summary:
    'A clearing house paid $4.2 million to a vendor nobody can explain. On the same night, a compliance lead\'s board account downloaded a secret deal pack. Find the insider, the intruder, and the link between them.',
  incident:
    'Northstar Clearing\'s compliance team flagged twelve invoices to Brightline Advisory LLC totaling $4.2 million. Hours later, board portal account n.kestrel downloaded the Project Halcyon board pack at 01:52 from an external address. Nadia Kestrel says she was asleep at home.',
  background:
    'Northstar Clearing settles trades for mid-sized banks. Its board portal holds merger and acquisition material. Procurement can approve invoices below $50,000 without board review. Four people are under scrutiny: Nadia Kestrel (Compliance Lead), Ruben Vale (Infrastructure Lead), Celeste Ong (Executive Assistant to the CFO), and Jonas Pell (Procurement Analyst).',
  initialLead:
    'Follow the money and the account. Check who created Brightline, who approved the invoices, and how n.kestrel\'s MFA was reset. Then test the alibis.',
  objectives: [
    { id: 'c3-o1', text: 'Review the Brightline vendor master record', type: 'evidence', evidenceId: 'ev-vendor-master' },
    { id: 'c3-o2', text: 'Review the accounts payable approval log', type: 'evidence', evidenceId: 'ev-ap-log' },
    { id: 'c3-o3', text: 'Review the board portal access log', type: 'evidence', evidenceId: 'ev-vpn-3' },
    { id: 'c3-o4', text: 'Review helpdesk ticket NC-4471', type: 'evidence', evidenceId: 'ev-helpdesk-3' },
    { id: 'c3-o5', text: 'Submit the incident report', type: 'report' },
    { id: 'c3-o6', text: 'Trace the money from account ••8841', type: 'evidence', optional: true, evidenceId: 'ev-trace' },
    { id: 'c3-o7', text: 'Link Jonas Pell to Brightline Advisory on the board', type: 'board-link', optional: true, nodeA: 'ent-pell', nodeB: 'ent-brightline' },
    { id: 'c3-o8', text: 'Recover the hidden manifest', type: 'evidence', optional: true, evidenceId: 'ev-phantom-3' },
    { id: 'c3-o9', text: 'Rule out Ruben Vale with the travel manifest', type: 'evidence', optional: true, evidenceId: 'ev-travel' },
  ],
  questions: [
    {
      id: 'c3-q1',
      prompt: 'Who is the insider who created Brightline Advisory and approved its invoices?',
      options: ['Nadia Kestrel', 'Ruben Vale', 'Celeste Ong', 'Jonas Pell'],
      answer: 3,
      explanation: 'The vendor master and AP log show j.pell onboarded Brightline, set its contact email, and approved all twelve invoices.',
      weight: 2,
    },
    {
      id: 'c3-q2',
      prompt: 'How did PHANTOM get into Nadia Kestrel\'s board portal account?',
      options: [
        'Guessed her password',
        'Changed her phone number, then convinced the helpdesk to reset MFA',
        'Installed malware on her laptop',
        'Bribed Celeste Ong for her session',
      ],
      answer: 1,
      explanation: 'Her phone number was changed from 198.51.100.77 on 29 November. On 8 December the helpdesk reset MFA after calling the new number.',
      weight: 2,
    },
    {
      id: 'c3-q3',
      prompt: 'What proves Nadia Kestrel was not the person who downloaded the board pack?',
      options: [
        'Her badge was not used that night',
        'Her home session from 192.0.2.44 stayed active while a second session from 198.51.100.77 downloaded the file',
        'She was on a flight to Singapore',
        'Her laptop was powered off',
      ],
      answer: 1,
      explanation: 'The VPN log shows two concurrent sessions for n.kestrel. The home session stayed active while the external session pulled the board pack.',
      weight: 2,
    },
    {
      id: 'c3-q4',
      prompt: 'Why were the Brightline invoices set between $48,600 and $49,900?',
      options: [
        'To match the vendor\'s standard rates',
        'To stay below the $50,000 approval threshold and avoid board review',
        'To avoid currency conversion fees',
        'To pay Ruben Vale\'s consulting fee',
      ],
      answer: 1,
      explanation: 'Procurement can approve invoices below $50,000 without board review. Each invoice was kept just under that limit.',
      weight: 2,
    },
    {
      id: 'c3-q5',
      prompt: 'What is Ruben Vale\'s role in the evidence?',
      options: [
        'He approved the invoices',
        'He is the Phantom broker',
        'He was framed through a lookalike domain and was on a flight during the incident',
        'He reset Kestrel\'s MFA',
      ],
      answer: 2,
      explanation: 'The "R. Vale" emails came from northstar-clear.example, not the real domain. Vale\'s mailbox has no such messages, and the airline manifest puts him on a flight to Singapore.',
      weight: 2,
    },
    {
      id: 'c3-q6',
      prompt: 'Which record connects Brightline Advisory to Jonas Pell\'s household?',
      options: [
        'The travel manifest',
        'The conflict-of-interest register showing Renee Pell as director at his address',
        'The badge log',
        'The board calendar',
      ],
      answer: 1,
      explanation: 'Brightline\'s director is Renee Pell, at the same home address Jonas Pell declared. He did not disclose the outside interest.',
      weight: 1,
    },
    {
      id: 'c3-q7',
      prompt: 'Which evidence shows money moving from Brightline to Pell\'s joint account?',
      options: [
        'AP approval log',
        'Bank transfer summary / trace of account ••8841',
        'Helpdesk ticket NC-4471',
        'Email header analysis',
      ],
      answer: 1,
      explanation: 'The bank transfer summary shows 70% of each Brightline payment moving to Pell Joint Account ••2207.',
      weight: 1,
    },
  ],
  decision: {
    prompt: 'PHANTOM is still active. How should ZERO TRACE handle the network?',
    options: [
      {
        label: 'Hand the full dossier to law enforcement and keep Northstar\'s board informed.',
        endingTitle: 'ENDING // THE CLEAN HANDOFF',
        endingText:
          'You hand the dossier to federal prosecutors before the morning news cycle. Northstar freezes the remaining funds. Jonas Pell is arrested at his desk; Nadia Kestrel is cleared. The relay at 198.51.100.77 goes dark within the hour. PHANTOM survives, but its ledger is now evidence. Elias calls you into his office. "You did this the right way. That is rarer than you think." ZERO TRACE is named special advisor to the task force. The next chapter starts with a sealed subpoena and a new client.',
      },
      {
        label: 'Keep the investigation covert and watch PHANTOM\'s next move.',
        endingTitle: 'ENDING // THE SILENT WATCH',
        endingText:
          'You seal the report and share it only with Elias and Northstar\'s general counsel. Pell is quietly suspended. The relay stays live, and ZERO TRACE begins watching it. Six days later, a new encrypted message arrives: "You chose patience. Good." You have traded a clean arrest for a window into the network. The firm is safe for now, but the watchers know your name. The next chapter starts in the dark, with a live wire and no warrant.',
      },
      {
        label: 'Publish the findings now and let public pressure force action.',
        endingTitle: 'ENDING // THE OPEN FILE',
        endingText:
          'You send the redacted dossier to three newsrooms. By noon, Northstar is on every front page. Regulators freeze Brightline\'s accounts, and Pell is arrested. But PHANTOM burns the relay and vanishes before anyone can trace it. Elias is furious about the leak, then quiet. "You hurt them. You also warned them." ZERO TRACE gains a reputation for courage and loses a client. The next chapter starts with a public hearing, a subpoena, and a network that now knows exactly who you are.',
      },
    ],
  },
  files: [
    {
      id: 'c3-f1',
      name: 'README.txt',
      folder: 'case',
      ext: 'txt',
      size: '1.9 KB',
      modified: '2026-12-09 08:40',
      content: `ZERO TRACE // CASE ZT-3096
CLIENT: Northstar Clearing
INCIDENT: Suspected insider fraud and board data theft
RECEIVED: 2026-12-09 08:25

Northstar's compliance team found twelve invoices to Brightline
Advisory LLC totaling $4,213,400. Each invoice sits just below the
$50,000 board-review threshold.

On 8 December at 01:52, board portal account n.kestrel downloaded
the Project Halcyon board pack from 198.51.100.77. Nadia Kestrel
says she was asleep at home and did not download anything.

PERSONS OF INTEREST
  Nadia Kestrel   Compliance Lead (flagged the payments)
  Ruben Vale      Infrastructure Lead (named in internal emails)
  Celeste Ong     Executive Assistant to the CFO
  Jonas Pell      Procurement Analyst

EVIDENCE PACKAGE
  /evidence  - vendor, AP, bank, helpdesk, HR, email, and portal records
  /recovered - mailbox exports, board pack, calendar
  /hidden    - unallocated artifacts (enable "Show hidden" to view)

NOTES
- All systems, people, and organizations in this case are fictional.
- The terminal command "trace 8841" follows the money.
- The board pack is real. The question is who took it, and who paid.`,
    },
    {
      id: 'c3-f2',
      name: 'vendor_master_brightline_advisory.csv',
      folder: 'evidence',
      ext: 'csv',
      size: '1.4 KB',
      modified: '2026-12-01 09:04',
      evidenceId: 'ev-vendor-master',
      content: `vendor_id,legal_name,dba,registration_id,director,bank_account,contact_email,created_by,created_at,status
V-8841,Brightline Advisory LLC,Brightline Advisory,DE-7741902,Renee Pell,••8841,j.pell.consulting@mailbox.example,j.pell,2026-12-01 09:03,ACTIVE
# Registration extract: Renee Pell, director. Registered address matches
# the home address Jonas Pell declared in HR records.
# Contact email is a free mailbox, not a corporate domain.
# Onboarding was completed in 4 minutes with no competitive quotes.`,
    },
    {
      id: 'c3-f3',
      name: 'vendor_master_brightline_office.csv',
      folder: 'evidence',
      ext: 'csv',
      size: '1.1 KB',
      modified: '2026-04-12 11:20',
      evidenceId: 'ev-vendor-supplies',
      content: `vendor_id,legal_name,dba,registration_id,director,bank_account,contact_email,created_by,created_at,status
V-2210,Brightline Office Supplies Inc,Brightline Office,DE-5510227,Martin Cole,••4410,sales@brightlineoffice.example,c.ong,2026-04-12 11:20,ACTIVE
# YTD spend: $18,240. Competitive quotes on file. No shared owners,
# addresses, bank accounts, or directors with Brightline Advisory LLC.
# Similar name only. Not related to the fraud.`,
    },
    {
      id: 'c3-f4',
      name: 'ap_approval_log.csv',
      folder: 'evidence',
      ext: 'csv',
      size: '2.8 KB',
      modified: '2026-12-09 10:05',
      evidenceId: 'ev-ap-log',
      content: `invoice,po,vendor,amount_usd,created_by,approved_by,approved_at,seconds_after_creation,board_review
BL-1001,NC-8801,Brightline Advisory,49400,j.pell,j.pell,2026-12-03 11:43:02,44,NO
BL-1002,NC-8802,Brightline Advisory,49850,j.pell,j.pell,2026-12-04 16:20:48,37,NO
BL-1003,NC-8803,Brightline Advisory,48900,j.pell,j.pell,2026-12-05 09:11:41,32,NO
BL-1004,NC-8804,Brightline Advisory,49100,j.pell,j.pell,2026-12-05 09:12:14,33,NO
BL-1005,NC-8805,Brightline Advisory,49750,j.pell,j.pell,2026-12-06 10:02:09,41,NO
BL-1006,NC-8806,Brightline Advisory,48600,j.pell,j.pell,2026-12-06 10:02:44,35,NO
BL-1007,NC-8807,Brightline Advisory,49900,j.pell,j.pell,2026-12-07 14:31:20,38,NO
BL-1008,NC-8808,Brightline Advisory,49800,j.pell,j.pell,2026-12-07 14:31:58,38,NO
BL-1009,NC-8809,Brightline Advisory,49500,j.pell,j.pell,2026-12-07 15:02:11,29,NO
BL-1010,NC-8810,Brightline Advisory,49350,j.pell,j.pell,2026-12-08 08:30:04,36,NO
BL-1011,NC-8811,Brightline Advisory,49400,j.pell,j.pell,2026-12-08 08:30:41,37,NO
BL-1012,NC-8812,Brightline Advisory,49750,j.pell,j.pell,2026-12-08 08:32:19,34,NO
TOTAL,,,,,,,,,4213400
# Policy: invoices below $50,000 may be approved by Procurement without board review.
# All twelve invoices were created and approved by the same account within 44 seconds.`,
    },
    {
      id: 'c3-f5',
      name: 'conflict_register.txt',
      folder: 'evidence',
      ext: 'txt',
      size: '1.8 KB',
      modified: '2026-12-09 09:10',
      evidenceId: 'ev-conflict',
      content: `NORTHSTAR CLEARING // CONFLICT-OF-INTEREST REGISTER (2026)
------------------------------------------------------------
Employee:        Jonas Pell
Role:            Procurement Analyst
Declared outside interests: NONE
Declared related parties:   NONE
Home address:    418 Larkspur Lane, Cedar Falls

STATE BUSINESS REGISTRY EXTRACT (purchased by compliance)
Entity:          Brightline Advisory LLC
Director:        Renee Pell
Registered address: 418 Larkspur Lane, Cedar Falls
Formation date:  2026-11-24

HR RECORD
Jonas Pell's spouse: Renee Pell (same household)

Assessment: Jonas Pell did not disclose his spouse's company.
Brightline Advisory was formed one week before it was onboarded.`,
    },
    {
      id: 'c3-f6',
      name: 'email_header_analysis.txt',
      folder: 'evidence',
      ext: 'txt',
      size: '2.2 KB',
      modified: '2026-12-09 09:20',
      evidenceId: 'ev-lookalike',
      content: `NORTHSTAR CLEARING // MAIL GATEWAY // HEADER ANALYSIS
------------------------------------------------------------
Message A
  From:    "Ruben Vale" <r.vale@northstar-clear.example>
  To:      j.pell@northstarclearing.example
  Subject: Re: Brightline Advisory — urgent
  Time:    2026-12-08 02:05:11
  SPF:     PASS for northstar-clear.example (LOOKALIKE DOMAIN)
  Reply-To: r.vale@northstar-clear.example

Message B
  From:    "Ruben Vale" <r.vale@northstarclearing.example>
  To:      j.pell@northstarclearing.example
  Subject: Re: Brightline Advisory — urgent
  Time:    2026-12-08 02:06:30
  SPF:     PASS for northstarclearing.example
  Note:    Outbound copy. No matching inbound message exists in
           r.vale's real mailbox.

Real domain:      northstarclearing.example
Lookalike domain: northstar-clear.example (registered 2026-11-27)
Registrant:       privacy-masked; registration IP 198.51.100.77

Assessment: The "Ruben Vale" instruction came from outside the company.
Ruben Vale's real mailbox contains no message about Brightline.`,
    },
    {
      id: 'c3-f7',
      name: 'travel_manifest_vale.txt',
      folder: 'evidence',
      ext: 'txt',
      size: '1.5 KB',
      modified: '2026-12-09 09:25',
      evidenceId: 'ev-travel',
      content: `AIRLINE MANIFEST EXTRACT // NORTHSTAR TRAVEL DESK
Flight:      NS-42
Route:       Metro City (MCT) -> Singapore (SIN)
Scheduled:   2026-12-07 23:10 depart / 2026-12-08 05:40 arrive
Passenger:   Ruben Vale (seat 4A, business)
Status:      BOARDED / FLIGHT COMPLETED
Ticket:      Corporate travel, approved 2026-11-20

Ground records:
  2026-12-07 21:48  Vale cleared international security at MCT
  2026-12-08 06:12  Vale cleared arrival immigration at SIN
  2026-12-08 02:14  FIN-WS-22 scheduled task "weekly_ledger_export"
                    ran automatically. No interactive logon by Vale.

Assessment: Vale could not have sent or received internal messages at
02:05 on 8 December. The 02:14 task is an automated baseline job.`,
    },
    {
      id: 'c3-f8',
      name: 'helpdesk_ticket_NC-4471.txt',
      folder: 'evidence',
      ext: 'txt',
      size: '2.3 KB',
      modified: '2026-12-08 09:12',
      evidenceId: 'ev-helpdesk-3',
      content: `TICKET NC-4471 // NORTHSTAR IT SERVICE DESK
Opened: 2026-12-08 01:47 by HD-DESK (inbound call)
Subject: MFA reset request — n.kestrel

[01:47:30] Caller:
  "This is Nadia Kestrel from Compliance. I lost my phone and cannot
  approve the board portal login. I need MFA reset now."

[01:48:05] HD-DESK:
  Caller ID shows +1-555-014-4419. I see that number on the account.
  Standard callback verification: called the number back, caller
  answered and confirmed employee ID.

[01:49:12] HD-DESK:
  Callback verified. Reset link issued to the number ending 4419.

[01:51:20] BOARD-PORTAL:
  MFA reset completed from 198.51.100.77.

[09:12:44] UPDATE:
  Real Nadia Kestrel called at 09:05. She still had her phone.
  She says she never called the helpdesk and was asleep at home.
  Number ending 4419 was added to her HR profile on 29 November.

# Control gap: callback verified the NEW number, not a known-good channel.`,
    },
    {
      id: 'c3-f9',
      name: 'hr_self_service_audit.log',
      folder: 'evidence',
      ext: 'log',
      size: '1.6 KB',
      modified: '2026-12-09 09:30',
      evidenceId: 'ev-hr-phone',
      content: `# NORTHSTAR HR SELF-SERVICE // AUDIT LOG
2026-11-29 14:22:10  n.kestrel  Phone number changed
                     old: +1-555-014-2270
                     new: +1-555-014-4419
                     request IP: 198.51.100.77
                     user agent: Chrome/131 (Windows)
2026-11-29 14:22:12  n.kestrel  Session note: SSO cookie issued
                     2026-11-27 09:14 (2 days old; replay suspected)
2026-11-29 14:23:40  n.kestrel  Session closed

# n.kestrel's normal login IP is 192.0.2.44 (home) or 10.70.12.30 (office).
# 198.51.100.77 is external and appears in the board portal log on 8 December.`,
    },
    {
      id: 'c3-f10',
      name: 'board_portal_access.log',
      folder: 'evidence',
      ext: 'log',
      size: '2.4 KB',
      modified: '2026-12-09 09:35',
      evidenceId: 'ev-vpn-3',
      content: `# NORTHSTAR CLEARING // VPN + BOARD PORTAL // 2026-12-08
01:50:02  vpn      n.kestrel  SSO login SUCCESS from 198.51.100.77
01:50:05  vpn      n.kestrel  Concurrent session already active from 192.0.2.44 (home)
01:51:20  portal   n.kestrel  MFA reset completed from 198.51.100.77
01:52:18  portal   n.kestrel  Download: Project_Halcyon_Board_Pack.pdf (14.2 MB)
01:53:40  portal   n.kestrel  Folder listing: Project Halcyon / M&A
01:54:02  portal   n.kestrel  Session terminated by user
09:05:00  portal   n.kestrel  User report: "I did not download anything last night"

# Home session 192.0.2.44 remained active from 23:40 to 06:15.
# Two sessions for the same account ran at the same time.`,
    },
    {
      id: 'c3-f11',
      name: 'bank_transfer_summary.csv',
      folder: 'evidence',
      ext: 'csv',
      size: '2.0 KB',
      modified: '2026-12-09 09:40',
      evidenceId: 'ev-trace',
      content: `date,from_account,to_account,amount_usd,reference,channel
2026-12-03,Northstar Clearing Operating ••1004,Brightline Advisory ••8841,49400,BL-1001,ACH
2026-12-04,Northstar Clearing Operating ••1004,Brightline Advisory ••8841,49850,BL-1002,ACH
2026-12-05,Northstar Clearing Operating ••1004,Brightline Advisory ••8841,48900,BL-1003,ACH
2026-12-05,Northstar Clearing Operating ••1004,Brightline Advisory ••8841,49100,BL-1004,ACH
2026-12-06,Northstar Clearing Operating ••1004,Brightline Advisory ••8841,49750,BL-1005,ACH
2026-12-06,Northstar Clearing Operating ••1004,Brightline Advisory ••8841,48600,BL-1006,ACH
2026-12-07,Northstar Clearing Operating ••1004,Brightline Advisory ••8841,49900,BL-1007,ACH
2026-12-07,Northstar Clearing Operating ••1004,Brightline Advisory ••8841,49800,BL-1008,ACH
2026-12-07,Northstar Clearing Operating ••1004,Brightline Advisory ••8841,49500,BL-1009,ACH
2026-12-08,Northstar Clearing Operating ••1004,Brightline Advisory ••8841,49350,BL-1010,ACH
2026-12-08,Northstar Clearing Operating ••1004,Brightline Advisory ••8841,49400,BL-1011,ACH
2026-12-08,Northstar Clearing Operating ••1004,Brightline Advisory ••8841,49750,BL-1012,ACH
2026-12-03,Brightline Advisory ••8841,Pell Joint Account ••2207,34580,BL-1001-OUT,WIRE
2026-12-04,Brightline Advisory ••8841,Pell Joint Account ••2207,34895,BL-1002-OUT,WIRE
2026-12-05,Brightline Advisory ••8841,Pell Joint Account ••2207,34230,BL-1003-OUT,WIRE
2026-12-05,Brightline Advisory ••8841,Pell Joint Account ••2207,34370,BL-1004-OUT,WIRE
2026-12-06,Brightline Advisory ••8841,Pell Joint Account ••2207,34825,BL-1005-OUT,WIRE
2026-12-06,Brightline Advisory ••8841,Pell Joint Account ••2207,34020,BL-1006-OUT,WIRE
2026-12-07,Brightline Advisory ••8841,Pell Joint Account ••2207,34930,BL-1007-OUT,WIRE
2026-12-07,Brightline Advisory ••8841,Pell Joint Account ••2207,34860,BL-1008-OUT,WIRE
2026-12-07,Brightline Advisory ••8841,Pell Joint Account ••2207,34650,BL-1009-OUT,WIRE
2026-12-08,Brightline Advisory ••8841,Pell Joint Account ••2207,34545,BL-1010-OUT,WIRE
2026-12-08,Brightline Advisory ••8841,Pell Joint Account ••2207,34580,BL-1011-OUT,WIRE
2026-12-08,Brightline Advisory ••8841,Pell Joint Account ••2207,34825,BL-1012-OUT,WIRE
# Each Brightline payment sends 70% to Pell Joint Account ••2207 within minutes.
# HR payroll record: Jonas Pell's joint account is ••2207.`,
    },
    {
      id: 'c3-f12',
      name: 'brightline_email_thread.txt',
      folder: 'recovered',
      ext: 'txt',
      size: '2.5 KB',
      modified: '2026-12-08 02:06',
      evidenceId: 'ev-brightline-mail',
      content: `MAILBOX EXPORT // Jonas Pell // Brightline thread
------------------------------------------------------------
From: M. Arden <m.arden@brightline-advisory.example>
To:   Jonas Pell <j.pell@northstarclearing.example>
Date: 2026-12-02 10:15
Subject: Invoice schedule

Jonas,

The network has opened the account. Send the first four invoices this
week. Keep each one under 50k so the board never sees them.

The network will handle the Kestrel account on the 8th. After that,
the board pack leaves and your part is finished.

— M. Arden

------------------------------------------------------------
From: Jonas Pell <j.pell@northstarclearing.example>
To:   M. Arden <m.arden@brightline-advisory.example>
Date: 2026-12-02 10:16
Subject: Re: Invoice schedule

Understood. Four this week, the rest before the holiday close.
My share stays at 70%, as agreed.

J.

------------------------------------------------------------
Assessment: "M. Arden" is the only Phantom contact in this mailbox.
The message predicts the 8 December board portal intrusion.`,
    },
    {
      id: 'c3-f13',
      name: 'project_halcyon_board_pack.txt',
      folder: 'recovered',
      ext: 'txt',
      size: '2.1 KB',
      modified: '2026-12-08 01:52',
      evidenceId: 'ev-board-docs',
      content: `NORTHSTAR CLEARING // BOARD PORTAL // DOWNLOADED OBJECT
File: Project_Halcyon_Board_Pack.pdf (14.2 MB)
Downloaded by: n.kestrel
Download time: 2026-12-08 01:52:18
Source IP: 198.51.100.77

CONTENTS (redacted extract)
  Project Halcyon — proposed acquisition of Meridian Trust
  Bid ceiling: $1.84 billion
  Walk-away price: $1.92 billion
  Financing: $600M bridge facility, $1.1B equity
  Timeline: signing 2027-01-15, close 2027-03-31

# Hash of leaked sample in rival bidder's data room matches this object.
# This is the board pack that appeared in the leak.`,
    },
    {
      id: 'c3-f14',
      name: 'celeste_ong_calendar.csv',
      folder: 'recovered',
      ext: 'csv',
      size: '1.5 KB',
      modified: '2026-12-09 09:45',
      evidenceId: 'ev-celeste',
      content: `date,time,owner,subject,attendees,notes
2026-12-08,09:00,c.ong,Board dinner menu selection,External caterer,Menu only
2026-12-08,11:02,c.ong,Board_Calendar_December.xlsx opened,c.ong,Local file
2026-12-08,14:00,c.ong,Board meeting logistics,Board members,No portal access
# Access review: c.ong has calendar delegate rights only.
# c.ong has NO entitlement to the Board Portal or Project Halcyon folder.
# No downloads by c.ong from the board portal in 2026.`,
    },
    {
      id: 'c3-f15',
      name: '._nightjar.manifest',
      folder: 'hidden',
      ext: 'manifest',
      size: '0.4 KB',
      modified: '2026-12-08 01:55',
      hidden: true,
      evidenceId: 'ev-phantom-3',
      content: `PHANTOM // OPERATION NIGHTJAR // LEDGER CLOSED
HUMAN ASSET: PELL
CLEANER: KESTREL (ACCOUNT TAKEOVER VIA HELPDESK)
BROKER: M. ARDEN
PACKAGE: PROJECT HALCYON BOARD PACK
PAYMENT: BRIGHTLINE ADVISORY ••8841 -> PELL JOINT ••2207

[This artifact was carved from unallocated space on the board portal gateway.]`,
    },
  ],
  logs: makeLogs('c3', [
    ['2026-11-29 14:22:10', 'hr', 'HR-SELF', 'n.kestrel', 'critical', 'Phone number changed to +1-555-014-4419 (request IP 198.51.100.77)', 'ev-hr-phone'],
    ['2026-11-29 14:22:12', 'hr', 'HR-SELF', 'n.kestrel', 'warning', 'SSO cookie issued 2026-11-27 09:14 (replay suspected)', 'ev-hr-phone'],
    ['2026-12-01 09:03:44', 'ap', 'AP-SRV', 'j.pell', 'warning', 'Vendor Brightline Advisory LLC activated (bank ••8841)', 'ev-vendor-master'],
    ['2026-12-01 09:04:10', 'ap', 'AP-SRV', 'j.pell', 'warning', 'Vendor contact set to j.pell.consulting@mailbox.example', 'ev-vendor-master'],
    ['2026-12-02 10:15:22', 'email', 'MAIL-GW', 'j.pell', 'warning', 'Inbound: "Invoice schedule" from m.arden@brightline-advisory.example', 'ev-brightline-mail'],
    ['2026-12-02 10:16:05', 'email', 'MAIL-GW', 'j.pell', 'warning', 'Outbound: "Re: Invoice schedule" to m.arden@brightline-advisory.example', 'ev-brightline-mail'],
    ['2026-12-03 11:42:18', 'ap', 'AP-SRV', 'j.pell', 'warning', 'PO #NC-8801 created: Brightline Advisory $49,400', 'ev-ap-log'],
    ['2026-12-03 11:43:02', 'ap', 'AP-SRV', 'j.pell', 'critical', 'Invoice BL-1001 approved $49,400 (threshold $50,000)', 'ev-ap-log'],
    ['2026-12-04 16:20:11', 'ap', 'AP-SRV', 'j.pell', 'warning', 'PO #NC-8802 created: Brightline Advisory $49,850', 'ev-ap-log'],
    ['2026-12-04 16:20:48', 'ap', 'AP-SRV', 'j.pell', 'critical', 'Invoice BL-1002 approved $49,850', 'ev-ap-log'],
    ['2026-12-05 09:11:09', 'ap', 'AP-SRV', 'j.pell', 'critical', 'Invoice BL-1003 approved $48,900', 'ev-ap-log'],
    ['2026-12-05 09:11:41', 'ap', 'AP-SRV', 'j.pell', 'critical', 'Invoice BL-1004 approved $49,100', 'ev-ap-log'],
    ['2026-12-08 01:47:30', 'helpdesk', 'HD-DESK', 'n.kestrel', 'warning', 'Inbound call from +1-555-014-4419: caller claims to be n.kestrel, requests MFA reset', 'ev-helpdesk-3'],
    ['2026-12-08 01:49:12', 'helpdesk', 'HD-DESK', 'n.kestrel', 'critical', 'Callback verified to number ending 4419 on file. Reset link issued.', 'ev-helpdesk-3'],
    ['2026-12-08 01:50:02', 'vpn', 'VPN-GW-03', 'n.kestrel', 'critical', 'Board portal SSO login SUCCESS from 198.51.100.77', 'ev-vpn-3'],
    ['2026-12-08 01:50:05', 'vpn', 'VPN-GW-03', 'n.kestrel', 'warning', 'Concurrent session already active from 192.0.2.44 (home)', 'ev-vpn-3'],
    ['2026-12-08 01:51:20', 'board', 'BOARD-PORTAL', 'n.kestrel', 'critical', 'MFA reset completed from 198.51.100.77', 'ev-helpdesk-3'],
    ['2026-12-08 01:52:18', 'board', 'BOARD-PORTAL', 'n.kestrel', 'critical', 'Download: Project_Halcyon_Board_Pack.pdf (14.2 MB)', 'ev-board-docs'],
    ['2026-12-08 01:53:40', 'board', 'BOARD-PORTAL', 'n.kestrel', 'warning', 'Folder listing: Project Halcyon / M&A', 'ev-board-docs'],
    ['2026-12-08 01:54:02', 'board', 'BOARD-PORTAL', 'n.kestrel', 'info', 'Session terminated by user'],
    ['2026-12-08 02:05:11', 'email', 'MAIL-GW', 'r.vale', 'warning', 'Inbound: "Re: Brightline Advisory — urgent" from r.vale@northstar-clear.example', 'ev-lookalike'],
    ['2026-12-08 02:06:30', 'email', 'MAIL-GW', 'j.pell', 'warning', 'Outbound: "Re: Brightline Advisory — urgent" to r.vale@northstar-clear.example', 'ev-lookalike'],
    ['2026-12-08 02:07:44', 'email', 'MAIL-GW', 'r.vale', 'warning', 'No matching message in r.vale mailbox (delivery to external lookalike domain)', 'ev-lookalike'],
    ['2026-12-08 02:10:00', 'badge', 'BLD-A', 'r.vale', 'info', 'No badge event recorded at Building A'],
    ['2026-12-08 02:14:09', 'edr', 'FIN-WS-22', 'r.vale', 'info', 'Scheduled task: weekly_ledger_export completed'],
    ['2026-12-08 02:18:33', 'vpn', 'VPN-GW-03', 'r.vale', 'info', 'No active VPN session for r.vale'],
    ['2026-12-08 06:10:22', 'bank', 'BANK-FEED', 'system', 'warning', 'Inbound transfer: Northstar Clearing -> Brightline Advisory ••8841 $49,850', 'ev-trace'],
    ['2026-12-08 06:11:05', 'bank', 'BANK-FEED', 'system', 'critical', 'Outbound transfer: Brightline Advisory ••8841 -> Pell Joint Account ••2207 $34,895', 'ev-trace'],
    ['2026-12-08 08:32:19', 'ap', 'AP-SRV', 'j.pell', 'critical', 'Invoice BL-1012 approved $49,750', 'ev-ap-log'],
    ['2026-12-08 09:05:00', 'board', 'BOARD-PORTAL', 'n.kestrel', 'warning', 'User contacted security: "I did not download anything last night"', 'ev-vpn-3'],
    ['2026-12-08 09:12:44', 'helpdesk', 'HD-DESK', 'n.kestrel', 'warning', 'Ticket NC-4471 escalated to security', 'ev-helpdesk-3'],
    ['2026-12-08 10:40:00', 'email', 'MAIL-GW', 'c.ong', 'info', 'Outbound: "Board dinner menu" to external caterer'],
    ['2026-12-08 11:02:10', 'edr', 'FIN-WS-22', 'c.ong', 'info', 'File opened: Board_Calendar_December.xlsx', 'ev-celeste'],
    ['2026-12-08 11:15:00', 'cloud', 'CLOUD-SYNC', 'system', 'warning', 'Board pack object hash matches leaked sample', 'ev-board-docs'],
    ['2026-12-09 09:20:00', 'hr', 'HR-SELF', 'j.pell', 'warning', 'Beneficiary update: joint account ••2207 added to payroll'],
    ['2026-12-09 10:05:00', 'ap', 'AP-SRV', 'system', 'warning', '12 invoices to Brightline Advisory total $4,213,400 (YTD)', 'ev-ap-log'],
  ]),
  nodes: [
    {
      id: 'n-ext',
      label: '198.51.100.77',
      sublabel: 'PHANTOM relay',
      ip: '198.51.100.77',
      type: 'attacker',
      status: 'compromised',
      x: 850,
      y: 80,
      os: 'Unknown',
      risk: 97,
      detail: 'External relay used for the HR phone change, helpdesk MFA reset, and board portal download. Same relay as the Halcyon case.',
      links: ['n-vpn'],
    },
    {
      id: 'n-vpn',
      label: 'VPN-GW-03',
      sublabel: 'Remote access gateway',
      ip: '10.70.0.5',
      type: 'gateway',
      status: 'watch',
      x: 520,
      y: 80,
      os: 'Cisco ASA 9.x (simulated)',
      risk: 42,
      detail: 'Allows concurrent SSO sessions. It did not flag two n.kestrel sessions from different addresses.',
      links: ['n-ext', 'n-kestrel', 'n-board', 'n-fin', 'n-ap', 'n-helpdesk'],
    },
    {
      id: 'n-kestrel',
      label: 'NK-LAPTOP',
      sublabel: 'Nadia Kestrel · home',
      ip: '192.0.2.44',
      type: 'workstation',
      status: 'normal',
      x: 250,
      y: 250,
      os: 'Windows 11 (simulated)',
      risk: 30,
      detail: 'Kestrel\'s home session stayed active from 23:40 to 06:15. It ran at the same time as the external session.',
      evidenceId: 'ev-vpn-3',
      links: ['n-vpn', 'n-board'],
    },
    {
      id: 'n-board',
      label: 'BOARD-PORTAL',
      sublabel: 'Project Halcyon vault',
      ip: '10.70.8.20',
      type: 'server',
      status: 'compromised',
      x: 520,
      y: 320,
      os: 'SaaS portal (fictional)',
      risk: 78,
      detail: 'Downloaded Project_Halcyon_Board_Pack.pdf at 01:52 from 198.51.100.77.',
      evidenceId: 'ev-board-docs',
      links: ['n-vpn', 'n-kestrel'],
    },
    {
      id: 'n-fin',
      label: 'FIN-WS-22',
      sublabel: 'Finance workstation',
      ip: '10.70.12.22',
      type: 'workstation',
      status: 'normal',
      x: 850,
      y: 300,
      os: 'Windows 11 (simulated)',
      risk: 20,
      detail: 'Celeste Ong\'s workstation. The 02:14 ledger export was an automated scheduled task, not an interactive session.',
      evidenceId: 'ev-celeste',
      links: ['n-vpn'],
    },
    {
      id: 'n-ap',
      label: 'AP-SRV',
      sublabel: 'Accounts payable',
      ip: '10.70.6.14',
      type: 'server',
      status: 'watch',
      x: 250,
      y: 460,
      os: 'SAP S/4HANA (simulated)',
      risk: 55,
      detail: 'Processed twelve Brightline invoices. Every one was created and approved by j.pell.',
      evidenceId: 'ev-ap-log',
      links: ['n-vpn', 'n-bank'],
    },
    {
      id: 'n-bank',
      label: 'BANK-FEED',
      sublabel: 'External banking API',
      ip: '198.51.100.210',
      type: 'cloud',
      status: 'watch',
      x: 850,
      y: 460,
      os: 'Bank API (fictional)',
      risk: 45,
      detail: 'Shows 70% of each Brightline payment moving to Pell Joint Account ••2207.',
      evidenceId: 'ev-trace',
      links: ['n-ap'],
    },
    {
      id: 'n-helpdesk',
      label: 'HD-DESK',
      sublabel: 'IT service desk',
      ip: '10.70.2.30',
      type: 'workstation',
      status: 'normal',
      x: 520,
      y: 480,
      os: 'ServiceNow (simulated)',
      risk: 15,
      detail: 'Reset MFA for n.kestrel after calling the new phone number ending 4419.',
      evidenceId: 'ev-helpdesk-3',
      links: ['n-vpn'],
    },
  ],
  netEvents: [
    { id: 'c3-ne1', ts: '01:50:02', src: '198.51.100.77', dst: '10.70.0.5', port: 443, protocol: 'TLS', bytes: '1.2 MB', status: 'flagged', note: 'SSO login n.kestrel from external relay', evidenceId: 'ev-vpn-3' },
    { id: 'c3-ne2', ts: '01:50:05', src: '192.0.2.44', dst: '10.70.0.5', port: 443, protocol: 'TLS', bytes: '0.8 MB', status: 'allowed', note: 'Existing home session for n.kestrel stays active', evidenceId: 'ev-vpn-3' },
    { id: 'c3-ne3', ts: '01:52:18', src: '198.51.100.77', dst: '10.70.8.20', port: 443, protocol: 'TLS', bytes: '14.2 MB', status: 'flagged', note: 'Project Halcyon board pack download', evidenceId: 'ev-board-docs' },
    { id: 'c3-ne4', ts: '02:05:11', src: '198.51.100.77', dst: '10.70.1.25', port: 25, protocol: 'SMTP', bytes: '42 KB', status: 'flagged', note: 'Lookalike domain email to j.pell', evidenceId: 'ev-lookalike' },
    { id: 'c3-ne5', ts: '02:14:09', src: '10.70.12.22', dst: '10.70.0.5', port: 443, protocol: 'TLS', bytes: '3.1 MB', status: 'allowed', note: 'Scheduled weekly ledger export' },
    { id: 'c3-ne6', ts: '06:10:22', src: '198.51.100.210', dst: '10.70.6.14', port: 443, protocol: 'TLS', bytes: '49 KB', status: 'allowed', note: 'Inbound invoice settlement' },
    { id: 'c3-ne7', ts: '06:11:05', src: '10.70.6.14', dst: '198.51.100.210', port: 443, protocol: 'TLS', bytes: '34 KB', status: 'flagged', note: 'Outbound transfer to Pell Joint Account ••2207', evidenceId: 'ev-trace' },
    { id: 'c3-ne8', ts: '09:05:00', src: '192.0.2.44', dst: '10.70.8.20', port: 443, protocol: 'TLS', bytes: '0.4 MB', status: 'allowed', note: 'Kestrel reports the download to security' },
    { id: 'c3-ne9', ts: '11:02:10', src: '10.70.12.22', dst: '10.70.0.5', port: 443, protocol: 'TLS', bytes: '2.2 MB', status: 'allowed', note: 'Calendar sync' },
  ],
  entities: [
    { id: 'ent-northstar', label: 'Northstar Clearing', kind: 'org', sublabel: 'Client · financial clearing', detail: 'Clearing house for mid-sized banks. Lost $4.2M to Brightline Advisory and had a board pack stolen.' },
    { id: 'ent-pell', label: 'Jonas Pell', kind: 'person', sublabel: 'Procurement Analyst', detail: 'Onboarded Brightline Advisory, set its contact email, and approved all twelve invoices.' },
    { id: 'ent-kestrel', label: 'Nadia Kestrel', kind: 'person', sublabel: 'Compliance Lead', detail: 'Flagged the vendor payments. Her board account was used at 01:50 from 198.51.100.77.' },
    { id: 'ent-vale', label: 'Ruben Vale', kind: 'person', sublabel: 'Infrastructure Lead', detail: 'Named in emails that asked Pell to expedite Brightline. The emails came from a lookalike domain.' },
    { id: 'ent-ong', label: 'Celeste Ong', kind: 'person', sublabel: 'Executive Assistant to the CFO', detail: 'Scheduled the board meeting and manages the board calendar. No board portal entitlement.' },
    { id: 'ent-brightline', label: 'Brightline Advisory', kind: 'org', sublabel: 'Shell vendor · bank ••8841', detail: 'Received $4.2M from Northstar. Director: Renee Pell. Sends 70% to Pell Joint Account ••2207.' },
    { id: 'ent-phantom', label: 'PHANTOM', kind: 'mystery', sublabel: 'Unidentified network', detail: 'Operation NIGHTJAR appears in a hidden manifest. Broker alias: M. Arden.', revealOnEvidence: ['ev-phantom-3'] },
  ],
  evidence: [
    { id: 'ev-vendor-master', title: 'Vendor master: Brightline Advisory', kind: 'file', summary: 'Onboarded by j.pell with contact j.pell.consulting@mailbox.example; bank ••8841.', detail: 'Director Renee Pell shares Jonas Pell\'s home address. No competitive quotes.', key: true },
    { id: 'ev-ap-log', title: 'AP approval log', kind: 'file', summary: 'Twelve invoices of $48,600–$49,900, all created and approved by j.pell.', detail: 'Each approval came 29–44 seconds after creation. Total: $4,213,400.', key: true },
    { id: 'ev-conflict', title: 'Conflict-of-interest register', kind: 'file', summary: 'Jonas Pell declared no outside interests. Brightline\'s director is his spouse, Renee Pell.', detail: 'Brightline was formed on 24 November, one week before onboarding.', key: true },
    { id: 'ev-trace', title: 'Financial trace: account ••8841', kind: 'network', summary: '70% of each Brightline payment moves to Pell Joint Account ••2207.', detail: 'HR payroll records show ••2207 is Jonas Pell\'s joint account.', key: true },
    { id: 'ev-lookalike', title: 'Email header analysis', kind: 'file', summary: '"R. Vale" emails came from northstar-clear.example, a lookalike domain.', detail: 'Vale\'s real mailbox has no such messages. The lookalike domain was registered from 198.51.100.77.', key: true },
    { id: 'ev-travel', title: 'Ruben Vale travel manifest', kind: 'file', summary: 'Vale was on flight NS-42 to Singapore during the incident.', detail: 'He cleared security at 21:48 and arrived at 06:12. The 02:14 task was automated.', key: true },
    { id: 'ev-helpdesk-3', title: 'Helpdesk ticket NC-4471', kind: 'file', summary: 'MFA reset for n.kestrel after a callback to the new number ending 4419.', detail: 'The caller claimed to be Kestrel. The helpdesk verified the new number, not a known-good channel.', key: true },
    { id: 'ev-hr-phone', title: 'HR self-service audit', kind: 'log', summary: 'Kestrel\'s phone number was changed from 198.51.100.77 on 29 November.', detail: 'The request used a replayed SSO cookie issued two days earlier.', key: true },
    { id: 'ev-vpn-3', title: 'VPN / board portal log', kind: 'log', summary: 'Two n.kestrel sessions ran at once: home 192.0.2.44 and relay 198.51.100.77.', detail: 'The external session downloaded the board pack at 01:52 while the home session stayed active.', key: true },
    { id: 'ev-board-docs', title: 'Project Halcyon board pack', kind: 'file', summary: 'M&A term sheet and $1.84B bid ceiling downloaded at 01:52.', detail: 'The leaked sample in the rival bidder\'s data room matches this object.', key: true },
    { id: 'ev-brightline-mail', title: 'Brightline email thread', kind: 'comms', summary: 'M. Arden tells Pell: "Keep each one under 50k" and "The network will handle the Kestrel account".', detail: 'The email predicts the 8 December board portal intrusion. Pell agrees to a 70% share.', key: true },
    { id: 'ev-celeste', title: 'Celeste Ong calendar export', kind: 'file', summary: 'Ong scheduled the board meeting but has no board portal entitlement.', detail: 'Her only board-related file is a dinner menu and a local calendar spreadsheet.' },
    { id: 'ev-vendor-supplies', title: 'Brightline Office Supplies record', kind: 'file', summary: 'A separate office-supply vendor with a similar name. No link to the fraud.', detail: 'Different director, bank account, address, and registration. Total spend $18,240.' },
    { id: 'ev-phantom-3', title: 'Hidden artifact: ._nightjar.manifest', kind: 'file', summary: 'PHANTOM // OPERATION NIGHTJAR // HUMAN ASSET: PELL // CLEANER: KESTREL', detail: 'Carved from the board portal gateway. Broker alias: M. Arden. Ledger closed.', phantom: true },
  ],
  correlations: [
    { entity: 'j.pell', kind: 'account', count: 22, note: 'Created Brightline, approved all invoices, emailed M. Arden.' },
    { entity: 'n.kestrel', kind: 'account', count: 11, note: 'Two concurrent sessions at 01:50. Phone number changed from 198.51.100.77.' },
    { entity: '198.51.100.77', kind: 'IP address', count: 8, note: 'HR phone change, helpdesk MFA reset, board portal download, lookalike domain registration.' },
    { entity: 'r.vale', kind: 'account', count: 5, note: 'Lookalike-domain emails only. No real mailbox message, no VPN session, no badge event.' },
    { entity: 'Brightline Advisory', kind: 'organization', count: 18, note: 'Vendor V-8841. Twelve invoices, all below $50,000.' },
  ],
  terminalTriggers: [
    {
      match: 'trace 8841',
      evidenceId: 'ev-trace',
      output: [
        'ZERO TRACE // FINANCIAL TRACE // ACCOUNT ••8841 (simulated)',
        'Entity:   Brightline Advisory LLC',
        'Director: Renee Pell (spouse of Jonas Pell)',
        '',
        'INBOUND   Northstar Clearing -> Brightline Advisory   12 payments   $4,213,400',
        'OUTBOUND  Brightline Advisory -> Pell Joint ••2207    12 wires      $2,949,380 (70%)',
        'OUTBOUND  Brightline Advisory -> M. Arden / broker    fees          $1,264,020 (30%)',
        '',
        'First transfer: 2026-12-03 11:45  ($34,580 to Pell Joint Account)',
        'Last transfer:  2026-12-08 06:11  ($34,825 to Pell Joint Account)',
        '',
        '[+] Evidence logged: Financial trace: account ••8841',
      ],
    },
    {
      match: 'whois 198.51.100.77',
      evidenceId: '',
      output: [
        'NetRange:       198.51.100.0 - 198.51.100.255 (documentation range, simulated)',
        'NetName:        RELAY-HOSTING-EU-04',
        'OrgName:        Northwind Relay Services (fictional)',
        'Passive DNS:    relay-77.northwind.example -> halcyon, veridian, northstar incidents',
        'Threat note:    "same relay as ZT-1147. PHANTOM cell infrastructure suspected."',
      ],
    },
    {
      match: 'nmap 10.70.8.20',
      evidenceId: '',
      output: [
        'Starting simulated scan of BOARD-PORTAL (10.70.8.20)',
        'PORT     STATE  SERVICE',
        '443/tcp  open   https',
        'Scan complete: 1 open port. No packets left this browser.',
      ],
    },
  ],
  reportKeywords: {
    narrative: ['pell', 'brightline', 'kestrel', 'mfa', 'helpdesk', '198.51.100.77', 'vale', 'lookalike', '8841', 'threshold', '50,000', '50k', 'board pack', 'phantom', 'nightjar', 'arden', '70%', '2207'],
    recommendations: ['disable', 'revoke', 'freeze', 'suspend', 'law enforcement', 'board', 'mfa', 'callback', 'vendor', 'threshold', 'dual approval', 'monitor', 'audit', 'bank', 'phantom', 'segregation', 'training'],
  },
  phantomFragment: 'PHANTOM // OPERATION NIGHTJAR // HUMAN ASSET: PELL // CLEANER: KESTREL // LEDGER CLOSED',
  completionNote: 'The ledger is closed. PHANTOM\'s broker is still out there, and the network now knows ZERO TRACE by name.',
  nextTeaser: 'The Phantom Network file is open. Your final decision will shape what comes next.',
};
