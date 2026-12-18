import type { CaseData } from '../types';
import { makeLogs } from './helpers';

export const CASE_TWO: CaseData = {
  id: 'case-002',
  caseNumber: 'ZT-2031',
  title: 'The Glass Alibi',
  subtitle: 'A trial document leaks from Veridian Biotics',
  type: 'Corporate Espionage / Digital Forensics',
  difficulty: 'Medium',
  client: 'Veridian Biotics',
  clientContact: 'Dr. Amara Okafor · Head of Translational Science',
  payment: 4500,
  baseXp: 700,
  baseRep: 22,
  requiredRank: 2,
  requiresCase: 'case-001',
  timePar: 2100,
  summary:
    'A draft of Veridian\'s NV-9 trial results appeared in a rival\'s investor deck. A researcher looks guilty, a contractor account looks active, and one timestamp does not fit. Separate the alibi from the evidence.',
  incident:
    'On 18 November, a confidential NV-9 efficacy draft was copied from research workstation VRD-RES-17 and uploaded to a private cloud bucket. File metadata names Dr. Lena Ortiz as author. She says she was in the Building B cleanroom.',
  background:
    'Veridian Biotics is a clinical-stage biotech firm. Only the NV-9 team and a small IT group can reach the research network. Tomás Reed was an IT support contractor until his contract ended on 1 November. Priya Shah handles business development and investor materials.',
  initialLead:
    'Compare the workstation security log with the badge record. Then check who the USB drive belonged to and how the file left the network.',
  objectives: [
    { id: 'c2-o1', text: 'Review the VPN log for 18 November', type: 'evidence', evidenceId: 'ev-vpn-2' },
    { id: 'c2-o2', text: 'Review the workstation security log', type: 'evidence', evidenceId: 'ev-winsec-2' },
    { id: 'c2-o3', text: 'Review the EDR USB and upload trace', type: 'evidence', evidenceId: 'ev-edr-2' },
    { id: 'c2-o4', text: 'Check the IT asset register', type: 'evidence', evidenceId: 'ev-asset' },
    { id: 'c2-o5', text: 'Submit the incident report', type: 'report' },
    { id: 'c2-o6', text: 'Link Tomás Reed to the USB drive on the board', type: 'board-link', optional: true, nodeA: 'ent-reed', nodeB: 'ent-usb' },
    { id: 'c2-o7', text: 'Recover the hidden artifact', type: 'evidence', optional: true, evidenceId: 'ev-phantom-2' },
    { id: 'c2-o8', text: 'Rule out the personal email red herring', type: 'evidence', optional: true, evidenceId: 'ev-ortiz-mail' },
  ],
  questions: [
    {
      id: 'c2-q1',
      prompt: 'Who accessed and copied the NV-9 trial document?',
      options: ['Dr. Lena Ortiz', 'Priya Shah', 'Tomás Reed', 'Marcus Halden'],
      answer: 2,
      explanation: 'Reed\'s VPN account connected from 198.51.100.141, opened an RDP session to VRD-RES-17, and ran the copy and upload tools.',
      weight: 2,
    },
    {
      id: 'c2-q2',
      prompt: 'Why did the workstation activity look like it came from Lena Ortiz?',
      options: [
        'Ortiz lent her badge to Reed',
        'Reed reused Ortiz\'s unlocked desktop session through a remote SYSTEM shell',
        'Ortiz\'s VPN account was compromised',
        'Priya Shah forged the document metadata',
      ],
      answer: 1,
      explanation: 'Reed used psexec to run as SYSTEM in session 2, which was Ortiz\'s logged-in desktop. The remote unlock at 23:01 came from session 0, not from her badge.',
      weight: 2,
    },
    {
      id: 'c2-q3',
      prompt: 'Which record ties the USB drive to Tomás Reed?',
      options: [
        'The badge access log',
        'The asset register entry for serial USB-8G-7C21',
        'The employee directory',
        'The rclone sync log',
      ],
      answer: 1,
      explanation: 'EDR recorded serial USB-8G-7C21. The asset register shows that drive was issued to Tomás Reed under asset IT-04417.',
      weight: 2,
    },
    {
      id: 'c2-q4',
      prompt: 'What key security failure let Reed back into the network?',
      options: [
        'The cleanroom badge reader was offline',
        'Ortiz shared her password with IT',
        'Reed\'s VPN and admin accounts were not disabled after his contract ended',
        'The trial document had no password',
      ],
      answer: 2,
      explanation: 'The offboarding audit shows Reed\'s contract ended on 1 November, but his VPN and admin accounts stayed active. His badge was deactivated; his network access was not.',
      weight: 2,
    },
    {
      id: 'c2-q5',
      prompt: 'Where was Lena Ortiz at 23:01, when the workstation session was unlocked?',
      options: ['At her desk in Building A', 'In the Building B cleanroom', 'At home', 'On a flight to Singapore'],
      answer: 1,
      explanation: 'Her badge entered the Building B cleanroom at 22:58 and left at 23:42. Building A and Building B are in different cities.',
      weight: 1,
    },
    {
      id: 'c2-q6',
      prompt: 'Which finding is a red herring rather than proof of the leak?',
      options: [
        'Ortiz\'s personal email containing a public preprint',
        'The 18.4 MB upload at 23:21',
        'The remote unlock of session 2',
        'The USB write at 23:16',
      ],
      answer: 0,
      explanation: 'Ortiz forwarded a public conference preprint to her personal address. It breaks policy, but it is not the NV-9 trial data.',
      weight: 1,
    },
  ],
  files: [
    {
      id: 'c2-f1',
      name: 'README.txt',
      folder: 'case',
      ext: 'txt',
      size: '1.6 KB',
      modified: '2026-11-19 08:30',
      content: `ZERO TRACE // CASE ZT-2031
CLIENT: Veridian Biotics
INCIDENT: Suspected leak of NV-9 trial data
RECEIVED: 2026-11-19 08:10

A draft of the NV-9 efficacy report appeared in a competitor's investor
deck. Veridian provided a forensic image of research workstation
VRD-RES-17 and records for the night of 18 November.

PERSONS OF INTEREST
  Dr. Lena Ortiz      Lead researcher, NV-9
  Tomás Reed          Former IT support contractor (contract ended 1 Nov)
  Priya Shah          Business development
  Marcus Halden       VP, Corporate Development

EVIDENCE PACKAGE
  /evidence  - workstation logs, badge records, asset register
  /recovered - carved files and mailbox exports
  /hidden    - unallocated artifacts (enable "Show hidden" to view)

NOTES
- All systems and people in this case are fictional.
- A name in metadata is a lead, not a conclusion.
- Check who was physically where, and which accounts were still alive.`,
    },
    {
      id: 'c2-f2',
      name: 'nv9_efficacy_draft.docx.meta.txt',
      folder: 'evidence',
      ext: 'txt',
      size: '1.2 KB',
      modified: '2026-11-18 23:14',
      evidenceId: 'ev-doc-meta',
      content: `FILE METADATA // NV9_efficacy_draft.docx
Path:              C:\\Research\\NV-9\\Drafts\\NV9_efficacy_draft.docx
Author:            l.ortiz
Last saved by:     t.reed
Revision:          14
Last saved:        2026-11-18 23:14:36
Created:           2026-11-02 10:22:09
Company:           Veridian Biotics
Classification:    CONFIDENTIAL — BOARD REVIEW 11/18
SHA-256:           9f2c...a71d (simulated)

Analyst note: "Author" is set when the file is created. "Last saved by"
records the account that wrote revision 14.`,
    },
    {
      id: 'c2-f3',
      name: 'asset_register.csv',
      folder: 'evidence',
      ext: 'csv',
      size: '2.4 KB',
      modified: '2026-11-19 07:50',
      evidenceId: 'ev-asset',
      content: `asset_tag,device_type,serial,assigned_to,department,status,issued
IT-04417,USB drive 8GB,USB-8G-7C21,Tomás Reed,IT Contractor,not returned,2026-03-12
IT-04418,USB drive 8GB,USB-8G-7C22,Priya Shah,Business Dev,returned,2026-03-12
IT-04419,USB drive 8GB,USB-8G-7C23,Lena Ortiz,Research,returned,2026-03-12
IT-04420,USB drive 8GB,USB-8G-7C24,Marcus Halden,Corporate Dev,returned,2026-03-12
IT-04421,USB drive 8GB,USB-8G-7C25,IT Spares,IT,in stock,2026-03-12
IT-04422,USB drive 8GB,USB-8G-7C26,IT Spares,IT,in stock,2026-03-12
# Note: Reed's drive was never returned when his contract ended.`,
    },
    {
      id: 'c2-f4',
      name: 'badge_access_nov18.csv',
      folder: 'evidence',
      ext: 'csv',
      size: '2.8 KB',
      modified: '2026-11-19 07:52',
      evidenceId: 'ev-badge',
      content: `time,building,door,person,direction,result
18:12:04,Building A,Main Lobby,Priya Shah,OUT,GRANTED
20:31:22,Building A,Executive Floor,Marcus Halden,OUT,GRANTED
22:41:10,Building A,Main Lobby,Lena Ortiz,OUT,GRANTED
22:56:05,Building B,Cleanroom Corridor,Lena Ortiz,IN,GRANTED
22:58:00,Building B,Cleanroom Suite 2,Lena Ortiz,IN,GRANTED
23:05:12,Building B,Cleanroom Airlock,Lena Ortiz,IN,GRANTED
23:42:16,Building B,Cleanroom Corridor,Lena Ortiz,OUT,GRANTED
09:30:00,Building A,Main Lobby,Tomás Reed,IN,DENIED (badge deactivated 2026-11-01)
# Building A (HQ) and Building B (cleanroom) are 190 km apart.
# No badge event exists for Tomás Reed on 18 November.`,
    },
    {
      id: 'c2-f5',
      name: 'vpn_auth_nov18.log',
      folder: 'evidence',
      ext: 'log',
      size: '1.8 KB',
      modified: '2026-11-19 07:55',
      evidenceId: 'ev-vpn-2',
      content: `# VERIDIAN BIOTICS // VPN-GW-02 // 2026-11-18
22:47:02  t.reed       198.51.100.141   cert + password        LOGIN OK
22:48:30  t.reed       198.51.100.141   session assigned 10.60.0.144
23:25:11  t.reed       198.51.100.141   session disconnected (00:38:09)

# Account t.reed: contractor profile, contract ended 2026-11-01.
# Account status at time of login: ACTIVE (offboarding ticket never closed).
# No other VPN logins occurred after 18:00 on 18 November.`,
    },
    {
      id: 'c2-f6',
      name: 'winsec_workstation_nov18.log',
      folder: 'evidence',
      ext: 'log',
      size: '4.2 KB',
      modified: '2026-11-19 07:58',
      evidenceId: 'ev-winsec-2',
      content: `# VERIDIAN BIOTICS // VRD-RES-17 // SECURITY LOG
22:49:12  t.reed   RDP logon type 10 from 10.60.0.144 (via VDI-IT-02)   OK
22:52:40  t.reed   Special privileges assigned: SeDebugPrivilege
22:54:18  t.reed   Process: psexec.exe -s -i 2 cmd.exe  (runs as SYSTEM in session 2)
22:03:55  l.ortiz  Workstation locked (session 2)   [earlier that evening]
23:01:22  l.ortiz  Session 2 unlocked by remote service token (session 0)
23:24:50  t.reed   RDP session disconnected
08:05:00  l.ortiz  Interactive logon (badge + PIN)   OK

# Session 2 belongs to l.ortiz. A SYSTEM process launched by t.reed can act
# inside session 2 without knowing her password or using her badge.`,
    },
    {
      id: 'c2-f7',
      name: 'edr_usb_upload_nov18.log',
      folder: 'evidence',
      ext: 'log',
      size: '2.6 KB',
      modified: '2026-11-19 08:00',
      evidenceId: 'ev-edr-2',
      content: `# VERIDIAN BIOTICS // EDR // VRD-RES-17
23:09:18  t.reed  Document copied to staging folder C:\\Users\\Public\\vault
23:14:36  t.reed  File write: NV9_efficacy_draft.docx (revision 14)
23:16:02  t.reed  Removable media write: serial USB-8G-7C21, 18.6 MB
23:17:44  t.reed  USB device safely removed
23:21:10  t.reed  Process: rclone.exe copy C:\\Users\\Public\\vault remote:reed-backup
23:21:09  t.reed  Outbound TLS 10.60.4.17 -> 198.51.100.141:443 (18.4 MB)

# USB serial USB-8G-7C21 appears in the IT asset register.
# rclone remote "reed-backup" points to sync.privatevault.example.`,
    },
    {
      id: 'c2-f8',
      name: 'contractor_offboarding_audit.txt',
      folder: 'evidence',
      ext: 'txt',
      size: '1.9 KB',
      modified: '2026-11-19 08:02',
      evidenceId: 'ev-offboard',
      content: `VERIDIAN BIOTICS // CONTRACTOR OFFBOARDING AUDIT
Contractor: Tomás Reed (Northgate Systems)
Contract end: 2026-11-01
Badge:        DEACTIVATED 2026-11-01 18:00
VPN account:  ACTIVE (no disable date)
Admin group:  ACTIVE (VRD-RES-17 local administrators)
Mailbox:      ACTIVE (30-day retention)
USB asset:    NOT RETURNED (IT-04417)

Root cause: Offboarding checklist closed after badge deactivation.
Network and privileged accounts were never removed.

Prior access: Reed provided on-site IT support for VRD-RES-17
from March to October 2026.`,
    },
    {
      id: 'c2-f9',
      name: 'employee_directory.csv',
      folder: 'evidence',
      ext: 'csv',
      size: '1.6 KB',
      modified: '2026-11-19 08:04',
      evidenceId: 'ev-org-chart',
      content: `name,role,department,location,after_hours_access
Lena Ortiz,Lead Researcher,Research,Building A / Building B,Research labs
Tomás Reed,IT Support Contractor (ended 1 Nov),IT,Remote,None (badge deactivated)
Priya Shah,Business Development,Business Dev,Building A,Investor materials
Marcus Halden,VP Corporate Development,Corporate Dev,Building A,Board materials
Amara Okafor,Head of Translational Science,Research,Building A,Research labs`,
    },
    {
      id: 'c2-f10',
      name: 'rclone_sync.log',
      folder: 'recovered',
      ext: 'log',
      size: '1.5 KB',
      modified: '2026-11-18 23:21',
      evidenceId: 'ev-rclone',
      content: `# rclone sync log // carved from VRD-RES-17
2026/11/18 23:21:09 INFO  : Using config file "C:\\Users\\t.reed\\AppData\\Roaming\\rclone\\rclone.conf"
2026/11/18 23:21:09 INFO  : remote: reed-backup (sync.privatevault.example)
2026/11/18 23:21:10 INFO  : NV9_efficacy_draft.docx: Copied (new) 18.4 MiB
2026/11/18 23:21:12 INFO  : Transfer finished: 1 file, 18.4 MiB, 3.1 seconds
2026/11/18 23:21:13 INFO  : Remote bucket: privatevault.example/reed-backup
# Account email in config: t.reed@personal.example (fictional)`,
    },
    {
      id: 'c2-f11',
      name: 'priya_shah_email_export.txt',
      folder: 'recovered',
      ext: 'txt',
      size: '1.5 KB',
      modified: '2026-11-16 14:05',
      evidenceId: 'ev-priya',
      content: `MAILBOX EXPORT // Priya Shah // 14-16 November
------------------------------------------------------------
From: Priya Shah <p.shah@veridian.example>
To:   external.analyst@marketwatch.example
Date: 2026-11-16 14:05
Subject: NV-9 conference abstract (public)

Hi Daniel,

Attached is the public conference abstract we discussed. It contains
only the headline efficacy figure that Veridian published in October.

The trial draft is not attached and I do not have access to it.

Regards,
Priya

Attachment: NV9_public_abstract.pdf (412 KB)
------------------------------------------------------------
Assessment: no confidential trial data in this thread.`,
    },
    {
      id: 'c2-f12',
      name: 'ortiz_personal_email.txt',
      folder: 'recovered',
      ext: 'txt',
      size: '1.4 KB',
      modified: '2026-11-15 21:40',
      evidenceId: 'ev-ortiz-mail',
      content: `MAILBOX EXPORT // Lena Ortiz // 15 November
------------------------------------------------------------
From: Lena Ortiz <l.ortiz@veridian.example>
To:   lena.ortiz.home@mailbox.example
Date: 2026-11-15 21:40
Subject: preprint for journal club

Sending the public preprint to my home address so I can read it on
the train. It is the same version posted on the preprint server.

Attachment: NV9_public_preprint_v2.pdf (1.1 MB)
------------------------------------------------------------
Assessment: policy violation (company data to personal mail), but the
attachment is already public and predates the leak. Not the trial draft.`,
    },
    {
      id: 'c2-f13',
      name: '._glasshouse.tmp',
      folder: 'hidden',
      ext: 'tmp',
      size: '0.3 KB',
      modified: '2026-11-18 23:22',
      hidden: true,
      evidenceId: 'ev-phantom-2',
      content: `PHANTOM // OPERATION GLASSHOUSE // ASSET: REED
PACKAGE: NV-9 EFFICACY DRAFT
BUYER: [REDACTED]
NEXT: LEDGER

[This artifact was carved from unallocated space on VRD-RES-17.]`,
    },
  ],
  logs: makeLogs('c2', [
    ['2026-11-18 18:12:04', 'badge', 'BLD-A', 'p.shah', 'info', 'Badge OUT — Building A main lobby'],
    ['2026-11-18 20:31:22', 'badge', 'BLD-A', 'm.halden', 'info', 'Badge OUT — Building A executive floor'],
    ['2026-11-18 22:41:10', 'badge', 'BLD-A', 'l.ortiz', 'info', 'Badge OUT — Building A main lobby', 'ev-badge'],
    ['2026-11-18 22:47:02', 'vpn', 'VPN-GW-02', 't.reed', 'critical', 'VPN authentication SUCCESS from 198.51.100.141 (cert + password)', 'ev-vpn-2'],
    ['2026-11-18 22:48:30', 'vpn', 'VPN-GW-02', 't.reed', 'info', 'Session assigned 10.60.0.144'],
    ['2026-11-18 22:49:12', 'winsec', 'VDI-IT-02', 't.reed', 'warning', 'RDP logon type 10 from 10.60.0.144', 'ev-winsec-2'],
    ['2026-11-18 22:52:40', 'winsec', 'VRD-RES-17', 't.reed', 'warning', 'Special privileges assigned: SeDebugPrivilege', 'ev-winsec-2'],
    ['2026-11-18 22:54:18', 'sysmon', 'VRD-RES-17', 't.reed', 'critical', 'Process: psexec.exe -s -i 2 cmd.exe', 'ev-winsec-2'],
    ['2026-11-18 22:56:05', 'badge', 'BLD-B', 'l.ortiz', 'info', 'Badge IN — Building B cleanroom corridor', 'ev-badge'],
    ['2026-11-18 22:58:00', 'badge', 'BLD-B', 'l.ortiz', 'info', 'Badge IN — Cleanroom Suite 2', 'ev-badge'],
    ['2026-11-18 23:01:22', 'winsec', 'VRD-RES-17', 'l.ortiz', 'warning', 'Session 2 unlocked by remote service token (session 0)', 'ev-winsec-2'],
    ['2026-11-18 23:03:40', 'sysmon', 'VRD-RES-17', 't.reed', 'warning', 'Process: WINWORD.EXE opened NV9_efficacy_draft.docx'],
    ['2026-11-18 23:05:12', 'badge', 'BLD-B', 'l.ortiz', 'info', 'Cleanroom airlock cycle complete', 'ev-badge'],
    ['2026-11-18 23:09:18', 'edr', 'VRD-RES-17', 't.reed', 'warning', 'Document copied to staging folder C:\\Users\\Public\\vault'],
    ['2026-11-18 23:14:36', 'sysmon', 'VRD-RES-17', 't.reed', 'critical', 'File write: NV9_efficacy_draft.docx (revision 14)', 'ev-doc-meta'],
    ['2026-11-18 23:16:02', 'edr', 'VRD-RES-17', 't.reed', 'critical', 'Removable media write: serial USB-8G-7C21, 18.6 MB', 'ev-edr-2'],
    ['2026-11-18 23:17:44', 'edr', 'VRD-RES-17', 't.reed', 'info', 'USB device safely removed'],
    ['2026-11-18 23:21:09', 'firewall', 'VRD-RES-17', 't.reed', 'critical', 'ALLOW TCP 10.60.4.17 -> 198.51.100.141:443 (18.4 MB)', 'ev-rclone'],
    ['2026-11-18 23:21:10', 'sysmon', 'VRD-RES-17', 't.reed', 'critical', 'Process: rclone.exe copy C:\\Users\\Public\\vault remote:reed-backup', 'ev-rclone'],
    ['2026-11-18 23:24:50', 'winsec', 'VRD-RES-17', 't.reed', 'info', 'RDP session disconnected'],
    ['2026-11-18 23:25:11', 'vpn', 'VPN-GW-02', 't.reed', 'info', 'VPN session disconnected (duration 00:38:09)'],
    ['2026-11-18 23:42:16', 'badge', 'BLD-B', 'l.ortiz', 'info', 'Badge OUT — Building B cleanroom corridor', 'ev-badge'],
    ['2026-11-18 23:58:00', 'cloud', 'CLOUD-SYNC', 'system', 'warning', 'New object: reed-backup/NV9_efficacy_draft.docx (18.4 MB)', 'ev-rclone'],
    ['2026-11-19 07:12:33', 'edr', 'VRD-RES-17', 'l.ortiz', 'info', 'Scheduled antivirus scan completed'],
    ['2026-11-19 08:05:00', 'winsec', 'VRD-RES-17', 'l.ortiz', 'info', 'Interactive logon (badge + PIN)'],
    ['2026-11-19 09:14:27', 'helpdesk', 'HD-DESK', 'l.ortiz', 'info', 'Ticket #2291: "My last saved timestamp looks wrong"'],
    ['2026-11-19 09:30:00', 'badge', 'BLD-A', 't.reed', 'warning', 'Badge presented — ACCESS DENIED (deactivated 2026-11-01)'],
    ['2026-11-19 10:02:18', 'edr', 'VRD-RES-17', 'l.ortiz', 'info', 'File opened: NV9_efficacy_draft.docx'],
  ]),
  nodes: [
    {
      id: 'n-ext',
      label: '198.51.100.141',
      sublabel: 'PrivateVault relay',
      ip: '198.51.100.141',
      type: 'attacker',
      status: 'compromised',
      x: 850,
      y: 80,
      os: 'Unknown',
      risk: 94,
      detail: 'External host used for the VPN session and the rclone upload. Shares a relay range with the Halcyon case.',
      links: ['n-vpn', 'n-cloud'],
    },
    {
      id: 'n-vpn',
      label: 'VPN-GW-02',
      sublabel: 'Remote access gateway',
      ip: '10.60.0.5',
      type: 'gateway',
      status: 'watch',
      x: 520,
      y: 80,
      os: 'Pulse Secure 9.x (simulated)',
      risk: 38,
      detail: 'Accepts contractor certificates. Reed\'s certificate was still trusted after his contract ended.',
      links: ['n-ext', 'n-vdi', 'n-res'],
    },
    {
      id: 'n-vdi',
      label: 'VDI-IT-02',
      sublabel: 'IT jump host',
      ip: '10.60.2.10',
      type: 'server',
      status: 'watch',
      x: 250,
      y: 280,
      os: 'Windows Server 2019 (simulated)',
      risk: 55,
      detail: 'Shared jump host for IT support. Reed opened an RDP session here, then moved to VRD-RES-17.',
      evidenceId: 'ev-winsec-2',
      links: ['n-vpn', 'n-res'],
    },
    {
      id: 'n-res',
      label: 'VRD-RES-17',
      sublabel: 'Research workstation',
      ip: '10.60.4.17',
      type: 'workstation',
      status: 'compromised',
      x: 520,
      y: 330,
      os: 'Windows 11 Research (simulated)',
      risk: 86,
      detail: 'Lena Ortiz\'s workstation. EDR recorded the USB write and the rclone upload under t.reed.',
      evidenceId: 'ev-edr-2',
      links: ['n-vpn', 'n-vdi', 'n-cloud'],
    },
    {
      id: 'n-cloud',
      label: 'PrivateVault',
      sublabel: 'sync.privatevault.example',
      ip: '198.51.100.141',
      type: 'cloud',
      status: 'compromised',
      x: 850,
      y: 330,
      os: 'Cloud storage (fictional)',
      risk: 90,
      detail: 'Private cloud bucket "reed-backup" received NV9_efficacy_draft.docx at 23:21.',
      evidenceId: 'ev-rclone',
      links: ['n-res', 'n-ext'],
    },
  ],
  netEvents: [
    { id: 'c2-ne1', ts: '22:47:02', src: '198.51.100.141', dst: '10.60.0.5', port: 443, protocol: 'TLS', bytes: '1.8 MB', status: 'allowed', note: 'VPN tunnel established as t.reed', evidenceId: 'ev-vpn-2' },
    { id: 'c2-ne2', ts: '22:49:12', src: '10.60.0.144', dst: '10.60.2.10', port: 3389, protocol: 'RDP', bytes: '64 KB', status: 'allowed', note: 'RDP to IT jump host VDI-IT-02' },
    { id: 'c2-ne3', ts: '22:49:40', src: '10.60.2.10', dst: '10.60.4.17', port: 3389, protocol: 'RDP', bytes: '92 KB', status: 'allowed', note: 'RDP to research workstation VRD-RES-17', evidenceId: 'ev-winsec-2' },
    { id: 'c2-ne4', ts: '23:21:09', src: '10.60.4.17', dst: '198.51.100.141', port: 443, protocol: 'TLS', bytes: '18.4 MB', status: 'flagged', note: 'rclone upload to sync.privatevault.example', evidenceId: 'ev-rclone' },
    { id: 'c2-ne5', ts: '23:58:00', src: '198.51.100.141', dst: '198.51.100.141', port: 443, protocol: 'TLS', bytes: '18.4 MB', status: 'allowed', note: 'Object replicated to cloud bucket reed-backup', evidenceId: 'ev-rclone' },
    { id: 'c2-ne6', ts: '08:05:00', src: '10.60.4.17', dst: '10.60.0.5', port: 443, protocol: 'TLS', bytes: '1.1 MB', status: 'allowed', note: 'Endpoint telemetry upload' },
  ],
  entities: [
    { id: 'ent-veridian', label: 'Veridian Biotics', kind: 'org', sublabel: 'Client · biotech research', detail: 'Clinical-stage biotech firm developing the NV-9 compound.' },
    { id: 'ent-reed', label: 'Tomás Reed', kind: 'person', sublabel: 'Former IT contractor', detail: 'Contract ended 1 November. VPN and admin accounts stayed active. USB asset IT-04417 was never returned.' },
    { id: 'ent-ortiz', label: 'Dr. Lena Ortiz', kind: 'person', sublabel: 'Lead researcher, NV-9', detail: 'Author of the leaked draft. Badged into the Building B cleanroom from 22:58 to 23:42.' },
    { id: 'ent-priya', label: 'Priya Shah', kind: 'person', sublabel: 'Business development', detail: 'Emailed a public conference abstract to an external contact. No access to the trial draft.' },
    { id: 'ent-usb', label: 'USB-8G-7C21', kind: 'artifact', sublabel: 'Encrypted removable drive', detail: 'Serial appears in the EDR USB write and in the IT asset register under Tomás Reed.' },
    { id: 'ent-phantom', label: 'PHANTOM', kind: 'mystery', sublabel: 'Unidentified network', detail: 'Operation GLASSHOUSE appears in a hidden temp artifact.', revealOnEvidence: ['ev-phantom-2'] },
  ],
  evidence: [
    { id: 'ev-vpn-2', title: 'VPN log: t.reed', kind: 'log', summary: 'Contractor account t.reed logged in from 198.51.100.141 at 22:47.', detail: 'The account was still active after the contract ended on 1 November.', key: true },
    { id: 'ev-winsec-2', title: 'Workstation security log', kind: 'log', summary: 'Reed used RDP and psexec to act inside Ortiz\'s session 2.', detail: 'Session 2 was unlocked by a remote service token from session 0 at 23:01, not by Ortiz\'s badge.', key: true },
    { id: 'ev-edr-2', title: 'EDR USB and upload trace', kind: 'log', summary: 'USB serial USB-8G-7C21 was written at 23:16; rclone uploaded at 23:21.', detail: 'The upload went to sync.privatevault.example as remote "reed-backup".', key: true },
    { id: 'ev-doc-meta', title: 'NV9 draft metadata', kind: 'file', summary: 'Author l.ortiz; last saved by t.reed; revision 14.', detail: 'The author field is set at creation. The last-saved-by field records who wrote revision 14.', key: true },
    { id: 'ev-asset', title: 'Asset register', kind: 'file', summary: 'USB serial USB-8G-7C21 was issued to Tomás Reed (IT-04417).', detail: 'The drive was never returned when his contract ended.', key: true },
    { id: 'ev-badge', title: 'Badge access log', kind: 'file', summary: 'Ortiz was in the Building B cleanroom from 22:58 to 23:42.', detail: 'Building B is 190 km from Building A. No badge event exists for Reed that night.', key: true },
    { id: 'ev-offboard', title: 'Contractor offboarding audit', kind: 'file', summary: 'Reed\'s VPN and admin accounts stayed active after 1 November.', detail: 'The checklist closed after badge deactivation. Network and privileged accounts were never removed.', key: true },
    { id: 'ev-rclone', title: 'rclone sync log', kind: 'log', summary: 'Upload to sync.privatevault.example/reed-backup at 23:21.', detail: 'Config path and account email point to t.reed.', key: true },
    { id: 'ev-priya', title: 'Priya Shah email export', kind: 'file', summary: 'Shared a public conference abstract, not trial data.', detail: 'No confidential NV-9 data in the thread.' },
    { id: 'ev-ortiz-mail', title: 'Ortiz personal email', kind: 'file', summary: 'Forwarded a public preprint to her personal address.', detail: 'A policy violation, but the attachment is public and predates the leak. Not the trial draft.' },
    { id: 'ev-org-chart', title: 'Employee directory', kind: 'file', summary: 'Roles, locations, and after-hours access for persons of interest.', detail: 'Reed is listed as a contractor whose badge was deactivated.' },
    { id: 'ev-phantom-2', title: 'Hidden artifact: ._glasshouse.tmp', kind: 'file', summary: 'PHANTOM // OPERATION GLASSHOUSE // ASSET: REED // NEXT: LEDGER', detail: 'Carved from unallocated space on VRD-RES-17. Reed was recruited by a larger network.', phantom: true },
  ],
  correlations: [
    { entity: 't.reed', kind: 'account', count: 16, note: 'Active from 22:47 to 23:25 across VPN, WinSec, Sysmon, EDR, and firewall.' },
    { entity: 'l.ortiz', kind: 'account', count: 9, note: 'Badge events in Building B overlap the workstation events in Building A.' },
    { entity: '198.51.100.141', kind: 'IP address', count: 5, note: 'External relay. VPN login and rclone upload destination.' },
    { entity: 'USB-8G-7C21', kind: 'device', count: 2, note: 'Seen in EDR write at 23:16 and in the asset register.' },
    { entity: 'VRD-RES-17', kind: 'host', count: 15, note: 'Research workstation. Session 2 belongs to l.ortiz.' },
  ],
  terminalTriggers: [
    {
      match: 'whois 198.51.100.141',
      evidenceId: '',
      output: [
        'NetRange:       198.51.100.0 - 198.51.100.255 (documentation range, simulated)',
        'NetName:        RELAY-HOSTING-EU-04',
        'OrgName:        Northwind Relay Services (fictional)',
        'Passive DNS:    relay-141.northwind.example -> sync.privatevault.example',
        'Threat note:    "same hosting range as relay-77; invoices settled in credits"',
      ],
    },
    {
      match: 'nmap 10.60.4.17',
      evidenceId: '',
      output: [
        'Starting simulated scan of VRD-RES-17 (10.60.4.17)',
        'PORT     STATE  SERVICE',
        '3389/tcp open   ms-wbt-server',
        '445/tcp  open   microsoft-ds',
        'Scan complete: 2 open ports. No packets left this browser.',
      ],
    },
  ],
  reportKeywords: {
    narrative: ['reed', 'vpn', 'rdp', 'session', 'usb', 'usb-8g-7c21', 'rclone', 'privatevault', 'ortiz', 'glasshouse', 'contractor', 'cleanroom'],
    recommendations: ['disable', 'revoke', 'offboard', 'contractor', 'mfa', 'least privilege', 'usb', 'block', 'monitor', 'audit', 'vpn', 'privileged'],
  },
  phantomFragment: 'PHANTOM // OPERATION GLASSHOUSE // ASSET: REED // NEXT: LEDGER',
  completionNote: 'Veridian has the truth and the board has a decision to make. The PHANTOM trail now points to a ledger.',
  nextTeaser: 'Northstar Clearing reports $4.2 million in suspicious vendor payments and a stolen board pack. This case is different.',
};
