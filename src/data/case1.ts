import type { CaseData } from '../types';
import { makeLogs } from './helpers';

export const CASE_ONE: CaseData = {
  id: 'case-001',
  caseNumber: 'ZT-1147',
  title: 'The Midnight Handshake',
  subtitle: 'Unauthorized access at Halcyon Freight',
  type: 'Unauthorized Network Access',
  difficulty: 'Easy',
  client: 'Halcyon Freight',
  clientContact: 'Mira Chen · IT Operations Manager',
  payment: 1200,
  baseXp: 350,
  baseRep: 12,
  requiredRank: 1,
  timePar: 1200,
  summary:
    'A regional freight company saw a large outbound transfer from its operations server at 02:00. Find out how an outsider got in, what left the network, and whether anyone inside helped.',
  incident:
    'On 12 November, Halcyon\'s freight management server HAL-SRV-04 sent 4.8 GB to an unknown external address. The VPN gateway recorded a service-account login from outside the company shortly before the transfer.',
  background:
    'Halcyon Freight moves cargo across three states. Its IT team is small and uses a shared service account, svc_backup, for scheduled backups. The company stores route pricing and customer delivery schedules on HAL-SRV-04.',
  initialLead:
    'Start with the VPN authentication log and the firewall flows. Then check what the service account touched on HAL-SRV-04.',
  objectives: [
    { id: 'c1-o1', text: 'Review the VPN authentication log', type: 'evidence', evidenceId: 'ev-vpn-log' },
    { id: 'c1-o2', text: 'Correlate the firewall flows', type: 'evidence', evidenceId: 'ev-fw-flows' },
    { id: 'c1-o3', text: 'Read helpdesk ticket #8841', type: 'evidence', evidenceId: 'ev-helpdesk' },
    { id: 'c1-o4', text: 'Submit the incident report', type: 'report' },
    { id: 'c1-o5', text: 'Map the attacker\'s route on the board', type: 'board-link', optional: true, nodeA: 'ent-attacker', nodeB: 'ent-halsrv' },
    { id: 'c1-o6', text: 'Recover the hidden artifact', type: 'evidence', optional: true, evidenceId: 'ev-phantom-1' },
    { id: 'c1-o7', text: 'Run a whois lookup on the external IP', type: 'evidence', optional: true, evidenceId: 'ev-whois' },
  ],
  questions: [
    {
      id: 'c1-q1',
      prompt: 'Which account did the intruder use to enter Halcyon\'s network?',
      options: ['m.chen', 'svc_backup', 'backup_operator', 'administrator'],
      answer: 1,
      explanation: 'The VPN log shows a successful login for svc_backup from 198.51.100.77 at 01:43. No other account authenticated from outside.',
      weight: 2,
    },
    {
      id: 'c1-q2',
      prompt: 'How did the intruder get past multi-factor authentication?',
      options: [
        'Brute-forced a six-digit code',
        'Stole a browser session cookie',
        'Sent repeated push prompts until the user approved one',
        'Disabled MFA on the VPN gateway',
      ],
      answer: 2,
      explanation: 'Two pushes were denied, then one was approved. Mira Chen\'s ticket says she received 14 prompts and approved one by mistake. This is MFA fatigue.',
      weight: 2,
    },
    {
      id: 'c1-q3',
      prompt: 'What was taken from HAL-SRV-04?',
      options: [
        'Payroll records and customer invoices',
        'Fleet route pricing and the backup manifest',
        'Only encrypted backups; nothing left the network',
        'Employee mailbox archives',
      ],
      answer: 1,
      explanation: 'The process log shows reads of C:\\Ops\\fleet_routes.csv and C:\\Backups\\manifest.dat before the 4.8 GB outbound flow.',
      weight: 2,
    },
    {
      id: 'c1-q4',
      prompt: 'Which log best proves that data left the network?',
      options: [
        'The VPN disconnect at 02:07',
        'The firewall flow at 02:03 showing 4.8 GB to 198.51.100.77:443',
        'The failed logon by m.chen at 01:55',
        'The vendor update at 00:15',
      ],
      answer: 1,
      explanation: 'The firewall flow is the only record that shows a large transfer leaving HAL-SRV-04 for the external relay.',
      weight: 1,
    },
    {
      id: 'c1-q5',
      prompt: 'Which statement best describes Mira Chen\'s role?',
      options: [
        'She sold her credentials to the intruder',
        'She was a victim of MFA fatigue and reported it promptly',
        'She ran the archive tool under her own account',
        'She disabled the backup schedule',
      ],
      answer: 1,
      explanation: 'Chen\'s failed logon came from her desk. The archive ran as svc_backup. She reported the prompts in ticket #8841 and did not hide anything.',
      weight: 1,
    },
  ],
  files: [
    {
      id: 'c1-f1',
      name: 'README.txt',
      folder: 'case',
      ext: 'txt',
      size: '1.4 KB',
      modified: '2026-11-12 08:10',
      content: `ZERO TRACE // CASE ZT-1147
CLIENT: Halcyon Freight
INCIDENT: Unauthorized network access
RECEIVED: 2026-11-12 07:55

Halcyon's IT team reports a large outbound transfer from HAL-SRV-04
at approximately 02:00 on 12 November. The VPN gateway recorded an
external login for the service account svc_backup.

EVIDENCE PACKAGE
  /evidence  - logs and records supplied by Halcyon IT
  /recovered - data carved from HAL-SRV-04 temp storage
  /hidden    - unallocated artifacts (enable "Show hidden" to view)

NOTES
- All systems and people in this case are fictional.
- Evidence is read-only. Opening an item logs it to the case board.
- Not every suspicious-looking event is part of the attack.
- Use the terminal for whois, nmap, ping, ls, cat, and trace.`,
    },
    {
      id: 'c1-f2',
      name: 'vpn_auth_nov12.log',
      folder: 'evidence',
      ext: 'log',
      size: '3.8 KB',
      modified: '2026-11-12 07:20',
      evidenceId: 'ev-vpn-log',
      content: `# HALCYON FREIGHT // VPN-GW-01 // 2026-11-12
01:08:03  svc_backup   10.40.4.20      MFA not required (trusted backup host)  OK
01:41:07  svc_backup   198.51.100.77   MFA push -> DENIED (1 of 2)
01:41:39  svc_backup   198.51.100.77   MFA push -> DENIED (2 of 2)
01:43:12  svc_backup   198.51.100.77   MFA push -> APPROVED             LOGIN OK
01:43:15  svc_backup   198.51.100.77   session assigned 10.40.0.201
02:07:30  svc_backup   198.51.100.77   session disconnected (00:24:18)

# Analyst note: trusted-host rule skips MFA only from 10.40.4.20 (BACKUP-NAS).
# 198.51.100.77 is outside Halcyon's address space.`,
    },
    {
      id: 'c1-f3',
      name: 'firewall_flows_nov12.csv',
      folder: 'evidence',
      ext: 'csv',
      size: '2.1 KB',
      modified: '2026-11-12 07:24',
      evidenceId: 'ev-fw-flows',
      content: `time,src,dst,port,proto,bytes,action,note
00:15:22,10.40.12.22,203.0.113.45,443,TCP,84MB,ALLOW,Vendor patch CDN
01:10:11,10.40.4.20,10.40.4.10,445,TCP,1.2GB,ALLOW,Scheduled backup
01:43:12,198.51.100.77,10.40.0.5,443,TCP,2.1MB,ALLOW,VPN tunnel established
01:46:28,10.40.0.201,10.40.4.10,3389,TCP,48KB,ALLOW,RDP session
02:03:19,10.40.4.10,198.51.100.77,443,TCP,4.8GB,ALLOW,Outbound TLS
02:18:44,10.40.4.10,10.40.4.20,445,TCP,1.2GB,ALLOW,Backup replication
07:50:02,10.40.12.22,203.0.113.45,443,TCP,12MB,ALLOW,Vendor telemetry`,
    },
    {
      id: 'c1-f4',
      name: 'helpdesk_ticket_8841.txt',
      folder: 'evidence',
      ext: 'txt',
      size: '1.9 KB',
      modified: '2026-11-12 07:45',
      evidenceId: 'ev-helpdesk',
      content: `TICKET #8841 // HALCYON FREIGHT IT HELP DESK
Opened: 2026-11-12 02:14 by m.chen
Subject: Repeated MFA prompts on my phone

[02:14] m.chen:
  My phone keeps buzzing with "Approve VPN sign-in" prompts.
  I counted 14. I did not start a VPN session. Please make it stop.

[02:21] helpdesk.lmorales:
  Did you approve any of the prompts?

[02:24] m.chen:
  I hit Deny on all of them. Then one more came in and I approved it
  by mistake because I thought it was IT testing something.
  It was around 01:43. I am so sorry.

[02:27] helpdesk.lmorales:
  Do not approve any more prompts. We are disabling push for your
  account and escalating to security.

[07:45] UPDATE:
  User's workstation WS-FIN-12 shows a failed logon at 01:55 (bad
  password, user at desk). No evidence that m.chen opened a session
  on HAL-SRV-04.`,
    },
    {
      id: 'c1-f5',
      name: 'backup_schedule.txt',
      folder: 'evidence',
      ext: 'txt',
      size: '0.9 KB',
      modified: '2026-11-01 09:00',
      evidenceId: 'ev-baseline',
      content: `HALCYON FREIGHT // BACKUP SCHEDULE (APPROVED BASELINE)
Job:        nightly-freight-db
Account:    svc_backup
Source:     BACKUP-NAS (10.40.4.20)
Target:     HAL-SRV-04 (10.40.4.10)
Start:      01:10 local
Protocol:   SMB 445
Expected:   ~1.2 GB
Trust rule: MFA skipped for svc_backup when source is 10.40.4.20

Any svc_backup login from another address is outside this baseline.`,
    },
    {
      id: 'c1-f6',
      name: 'fleet_routes_q3.csv',
      folder: 'evidence',
      ext: 'csv',
      size: '4.6 KB',
      modified: '2026-11-10 17:32',
      evidenceId: 'ev-routes-file',
      content: `route_id,origin,destination,transit_days,base_rate_usd,fuel_index,contract_tier
FR-101,Port Avery,Red Mesa,2,1840,1.14,PLATINUM
FR-102,Port Avery,Calder Junction,1,960,1.14,GOLD
FR-103,Red Mesa,Lake Oren,3,2210,1.14,PLATINUM
FR-104,Calder Junction,North Quay,2,1490,1.14,GOLD
FR-105,Port Avery,North Quay,4,2875,1.14,PLATINUM
FR-106,Lake Oren,Port Avery,3,2090,1.14,SILVER
FR-107,North Quay,Red Mesa,5,3340,1.14,PLATINUM
FR-108,Calder Junction,Red Mesa,2,1710,1.14,GOLD
# Pricing model and contract tiers are confidential to Halcyon Freight.`,
    },
    {
      id: 'c1-f7',
      name: 'manifest.dat.txt',
      folder: 'recovered',
      ext: 'txt',
      size: '1.1 KB',
      modified: '2026-11-12 02:03',
      evidenceId: 'ev-manifest',
      content: `BACKUP CATALOGUE // HAL-SRV-04 // last opened 01:53:18
------------------------------------------------------------
C:\\Ops\\fleet_routes.csv             4.6 KB    READ 01:52:40
C:\\Backups\\manifest.dat             1.1 KB    READ 01:53:18
C:\\Backups\\freight_db_1109.bak     1.2 GB    not accessed
C:\\Finance\\payroll_2026Q4.xlsx      2.3 MB    not accessed
C:\\HR\\employee_records.csv          8.4 MB    not accessed
------------------------------------------------------------
# Only the two files marked READ were touched before the archive job.`,
    },
    {
      id: 'c1-f8',
      name: 'edr_archive_alert.json',
      folder: 'recovered',
      ext: 'json',
      size: '1.7 KB',
      modified: '2026-11-12 02:01',
      evidenceId: 'ev-edr-alert',
      content: `{
  "alert": "ARCHIVE_STAGED",
  "host": "HAL-SRV-04",
  "timestamp": "2026-11-12T02:01:44Z",
  "principal": "svc_backup",
  "process": "C:\\\\Program Files\\\\7-Zip\\\\7z.exe",
  "command": "7z a -mx1 C:\\\\Windows\\\\Temp\\\\svc_cache.7z C:\\\\Ops\\\\fleet_routes.csv C:\\\\Backups\\\\manifest.dat",
  "archive_size": "4.8 GB",
  "follow_up": "Archive deleted at 02:06:51; temp directory wiped",
  "simulated": true
}`,
    },
    {
      id: 'c1-f9',
      name: 'vendor_patch_notice.txt',
      folder: 'recovered',
      ext: 'txt',
      size: '0.8 KB',
      modified: '2026-11-12 00:15',
      evidenceId: 'ev-vendor-update',
      content: `VENDOR PATCH NOTICE // FleetOps Suite 8.4.2
Delivered: 2026-11-12 00:15:22
Source: 203.0.113.45 (signed vendor CDN)
Target: WS-FIN-12
Size: 84 MB
Signature: VALID (FleetOps Software)
Purpose: scheduled maintenance window

Assessment: expected baseline traffic. No link to HAL-SRV-04.`,
    },
    {
      id: 'c1-f10',
      name: '._settlement_03.tmp',
      folder: 'hidden',
      ext: 'tmp',
      size: '0.3 KB',
      modified: '2026-11-12 02:06',
      hidden: true,
      evidenceId: 'ev-phantom-1',
      content: `PHANTOM // CELL 03 // SETTLEMENT COMPLETE
PACKAGE: FLEET ROUTES Q3
BUYER: [REDACTED]
NEXT: GLASSHOUSE

[This artifact was carved from unallocated space on HAL-SRV-04.]`,
    },
  ],
  logs: makeLogs('c1', [
    ['2026-11-12 00:15:22', 'firewall', 'WS-FIN-12', 'system', 'info', 'ALLOW 10.40.12.22 -> 203.0.113.45:443 (84 MB, vendor patch CDN)', 'ev-vendor-update'],
    ['2026-11-12 01:08:03', 'vpn', 'VPN-GW-01', 'svc_backup', 'info', 'Tunnel opened from trusted backup host 10.40.4.20 (MFA skipped)'],
    ['2026-11-12 01:10:11', 'winsec', 'HAL-SRV-04', 'svc_backup', 'info', 'Scheduled backup job nightly-freight-db started (source 10.40.4.20)'],
    ['2026-11-12 01:41:07', 'vpn', 'VPN-GW-01', 'svc_backup', 'warning', 'MFA push denied (1 of 2) from 198.51.100.77', 'ev-vpn-log'],
    ['2026-11-12 01:41:39', 'vpn', 'VPN-GW-01', 'svc_backup', 'warning', 'MFA push denied (2 of 2) from 198.51.100.77', 'ev-vpn-log'],
    ['2026-11-12 01:43:12', 'vpn', 'VPN-GW-01', 'svc_backup', 'critical', 'VPN authentication SUCCESS from 198.51.100.77 (MFA approved)', 'ev-vpn-log'],
    ['2026-11-12 01:43:15', 'vpn', 'VPN-GW-01', 'svc_backup', 'info', 'Session assigned 10.40.0.201; split tunnel disabled'],
    ['2026-11-12 01:46:28', 'winsec', 'HAL-SRV-04', 'svc_backup', 'warning', 'RDP logon type 10 from 10.40.0.201'],
    ['2026-11-12 01:49:02', 'sysmon', 'HAL-SRV-04', 'svc_backup', 'warning', 'Process: cmd.exe -> whoami /priv'],
    ['2026-11-12 01:52:40', 'sysmon', 'HAL-SRV-04', 'svc_backup', 'critical', 'File read: C:\\Ops\\fleet_routes.csv', 'ev-routes-file'],
    ['2026-11-12 01:53:18', 'sysmon', 'HAL-SRV-04', 'svc_backup', 'warning', 'File read: C:\\Backups\\manifest.dat', 'ev-manifest'],
    ['2026-11-12 01:55:06', 'winsec', 'WS-FIN-12', 'm.chen', 'info', 'Failed logon (bad password) — user at desk'],
    ['2026-11-12 02:01:44', 'edr', 'HAL-SRV-04', 'svc_backup', 'critical', 'Archive created: C:\\Windows\\Temp\\svc_cache.7z (4.8 GB)', 'ev-edr-alert'],
    ['2026-11-12 02:03:19', 'firewall', 'HAL-SRV-04', 'svc_backup', 'critical', 'ALLOW TCP 10.40.4.10:51822 -> 198.51.100.77:443 (4.8 GB)', 'ev-fw-flows'],
    ['2026-11-12 02:06:51', 'edr', 'HAL-SRV-04', 'svc_backup', 'warning', 'Archive deleted; temp directory wiped'],
    ['2026-11-12 02:07:30', 'vpn', 'VPN-GW-01', 'svc_backup', 'info', 'VPN session disconnected (duration 00:24:18)'],
    ['2026-11-12 02:14:09', 'helpdesk', 'HD-DESK', 'm.chen', 'warning', 'Ticket #8841 opened: "Repeated MFA prompts on my phone"', 'ev-helpdesk'],
    ['2026-11-12 02:18:44', 'firewall', 'HAL-SRV-04', 'system', 'info', 'ALLOW 10.40.4.10 -> 10.40.4.20:445 (1.2 GB, backup replication)'],
    ['2026-11-12 03:02:00', 'winsec', 'HAL-SRV-04', 'system', 'info', 'Scheduled antivirus scan completed'],
    ['2026-11-12 07:45:12', 'helpdesk', 'HD-DESK', 'm.chen', 'warning', 'Ticket #8841 updated: user approved one prompt by mistake at ~01:43', 'ev-helpdesk'],
  ]),
  nodes: [
    {
      id: 'n-ext',
      label: '198.51.100.77',
      sublabel: 'Unknown external relay',
      ip: '198.51.100.77',
      type: 'attacker',
      status: 'compromised',
      x: 850,
      y: 80,
      os: 'Unknown',
      risk: 96,
      detail: 'External host that authenticated as svc_backup and received 4.8 GB from HAL-SRV-04. Not owned by Halcyon or any approved vendor.',
      links: ['n-vpn'],
    },
    {
      id: 'n-vpn',
      label: 'VPN-GW-01',
      sublabel: 'Remote access gateway',
      ip: '10.40.0.5',
      type: 'gateway',
      status: 'watch',
      x: 520,
      y: 80,
      os: 'FortiOS 7.2 (simulated)',
      risk: 44,
      detail: 'Accepts remote VPN sessions. Trusted-host rule skips MFA for svc_backup from BACKUP-NAS only.',
      links: ['n-ext', 'n-srv', 'n-fin', 'n-nas'],
    },
    {
      id: 'n-vendor',
      label: '203.0.113.45',
      sublabel: 'Vendor patch CDN',
      ip: '203.0.113.45',
      type: 'cloud',
      status: 'normal',
      x: 850,
      y: 270,
      os: 'Managed CDN',
      risk: 8,
      detail: 'Signed FleetOps patch delivery. The 00:15 flow to WS-FIN-12 is expected baseline traffic.',
      links: ['n-fin'],
    },
    {
      id: 'n-srv',
      label: 'HAL-SRV-04',
      sublabel: 'Freight management server',
      ip: '10.40.4.10',
      type: 'server',
      status: 'compromised',
      x: 520,
      y: 300,
      os: 'Windows Server 2022 (simulated)',
      risk: 88,
      detail: 'Stores route pricing and backup catalogues. EDR recorded an archive staged under svc_backup at 02:01.',
      evidenceId: 'ev-edr-alert',
      links: ['n-vpn', 'n-nas'],
    },
    {
      id: 'n-nas',
      label: 'BACKUP-NAS',
      sublabel: 'Backup storage',
      ip: '10.40.4.20',
      type: 'database',
      status: 'normal',
      x: 250,
      y: 450,
      os: 'TrueNAS SCALE (simulated)',
      risk: 18,
      detail: 'Runs the 01:10 nightly backup as svc_backup. This explains the earlier trusted-host VPN session.',
      links: ['n-srv', 'n-vpn'],
    },
    {
      id: 'n-fin',
      label: 'WS-FIN-12',
      sublabel: 'Finance workstation',
      ip: '10.40.12.22',
      type: 'workstation',
      status: 'normal',
      x: 850,
      y: 450,
      os: 'Windows 11 (simulated)',
      risk: 22,
      detail: 'Mira Chen\'s workstation. It received a signed vendor update at 00:15 and a failed logon at 01:55.',
      links: ['n-vpn', 'n-vendor'],
    },
  ],
  netEvents: [
    { id: 'c1-ne1', ts: '00:15:22', src: '10.40.12.22', dst: '203.0.113.45', port: 443, protocol: 'TCP', bytes: '84 MB', status: 'allowed', note: 'Signed vendor patch download', evidenceId: 'ev-vendor-update' },
    { id: 'c1-ne2', ts: '01:10:11', src: '10.40.4.20', dst: '10.40.4.10', port: 445, protocol: 'SMB', bytes: '1.2 GB', status: 'allowed', note: 'Scheduled backup job' },
    { id: 'c1-ne3', ts: '01:43:12', src: '198.51.100.77', dst: '10.40.0.5', port: 443, protocol: 'TLS', bytes: '2.1 MB', status: 'allowed', note: 'VPN tunnel established as svc_backup', evidenceId: 'ev-vpn-log' },
    { id: 'c1-ne4', ts: '01:46:28', src: '10.40.0.201', dst: '10.40.4.10', port: 3389, protocol: 'RDP', bytes: '48 KB', status: 'allowed', note: 'Remote desktop from VPN pool' },
    { id: 'c1-ne5', ts: '02:03:19', src: '10.40.4.10', dst: '198.51.100.77', port: 443, protocol: 'TLS', bytes: '4.8 GB', status: 'flagged', note: 'Sustained outbound transfer from HAL-SRV-04', evidenceId: 'ev-fw-flows' },
    { id: 'c1-ne6', ts: '02:18:44', src: '10.40.4.10', dst: '10.40.4.20', port: 445, protocol: 'SMB', bytes: '1.2 GB', status: 'allowed', note: 'Backup replication' },
    { id: 'c1-ne7', ts: '07:50:02', src: '10.40.12.22', dst: '203.0.113.45', port: 443, protocol: 'TLS', bytes: '12 MB', status: 'allowed', note: 'Vendor telemetry upload' },
  ],
  entities: [
    { id: 'ent-halcyon', label: 'Halcyon Freight', kind: 'org', sublabel: 'Client · freight logistics', detail: 'Regional freight company. Victim of the network intrusion.' },
    { id: 'ent-halsrv', label: 'HAL-SRV-04', kind: 'infra', sublabel: 'Freight management server', detail: 'Holds route pricing and backup catalogues. The archive was staged here.' },
    { id: 'ent-svc', label: 'svc_backup', kind: 'account', sublabel: 'Shared service account', detail: 'Used for nightly backups. Its password was stored on an outdated IT wiki page.' },
    { id: 'ent-chen', label: 'Mira Chen', kind: 'person', sublabel: 'IT Operations Manager', detail: 'Opened ticket #8841 after receiving repeated MFA prompts. Approved one prompt by mistake.' },
    { id: 'ent-attacker', label: 'Outside actor', kind: 'person', sublabel: 'Unidentified intruder', detail: 'Authenticated from 198.51.100.77 as svc_backup. Identity unknown.' },
    { id: 'ent-phantom', label: 'PHANTOM', kind: 'mystery', sublabel: 'Unidentified network', detail: 'Name found in a deleted temp artifact. Meaning unknown.', revealOnEvidence: ['ev-phantom-1'] },
  ],
  evidence: [
    { id: 'ev-vpn-log', title: 'VPN authentication log', kind: 'log', summary: 'svc_backup logged in from 198.51.100.77 after two denied MFA pushes.', detail: 'The approved push at 01:43:12 came from an external IP, not the trusted backup host.', key: true },
    { id: 'ev-fw-flows', title: 'Firewall flow record', kind: 'network', summary: '4.8 GB left HAL-SRV-04 for 198.51.100.77:443 at 02:03.', detail: 'The only large outbound flow to the external relay.', key: true },
    { id: 'ev-helpdesk', title: 'Helpdesk ticket #8841', kind: 'file', summary: 'Mira Chen received 14 MFA prompts and approved one by mistake.', detail: 'She denied the prompts, then approved one around 01:43 because she thought IT was testing.', key: true },
    { id: 'ev-edr-alert', title: 'EDR archive alert', kind: 'log', summary: '7-Zip staged a 4.8 GB archive under svc_backup at 02:01.', detail: 'The archive held fleet_routes.csv and manifest.dat. It was deleted at 02:06.' },
    { id: 'ev-routes-file', title: 'fleet_routes_q3.csv', kind: 'file', summary: 'Confidential route pricing and contract tiers.', detail: 'Read by svc_backup at 01:52:40, before the archive job.', key: true },
    { id: 'ev-manifest', title: 'manifest.dat', kind: 'file', summary: 'Backup catalogue read just before the archive job.', detail: 'Shows which files were touched and which were left alone.' },
    { id: 'ev-baseline', title: 'Backup schedule', kind: 'file', summary: 'The 01:10 backup from BACKUP-NAS is expected activity.', detail: 'Explains the earlier svc_backup session. It does not explain the 198.51.100.77 login.' },
    { id: 'ev-vendor-update', title: 'Vendor patch notice', kind: 'file', summary: 'The 00:15 flow to 203.0.113.45 is a signed vendor update.', detail: 'Baseline traffic. Not connected to HAL-SRV-04.' },
    { id: 'ev-whois', title: 'WHOIS / relay intel', kind: 'web', summary: '198.51.100.77 is a rented relay tied to prior intrusions.', detail: 'Registration is privacy-masked. Passive DNS links it to three other incident reports.' },
    { id: 'ev-phantom-1', title: 'Hidden artifact: ._settlement_03.tmp', kind: 'file', summary: 'PHANTOM // CELL 03 // SETTLEMENT COMPLETE // NEXT: GLASSHOUSE', detail: 'Carved from unallocated space on HAL-SRV-04. Suggests the theft was ordered by a larger network.', phantom: true },
  ],
  correlations: [
    { entity: 'svc_backup', kind: 'account', count: 13, note: 'Appears in VPN, WinSec, Sysmon, EDR, and firewall events.' },
    { entity: '198.51.100.77', kind: 'IP address', count: 7, note: 'External address. First seen at 01:41:07.' },
    { entity: '10.40.4.20', kind: 'IP address', count: 5, note: 'Trusted backup host. Active from 01:08 to 01:10.' },
    { entity: 'm.chen', kind: 'account', count: 4, note: 'Failed logon from her own workstation; opened helpdesk ticket.' },
    { entity: '203.0.113.45', kind: 'IP address', count: 3, note: 'Signed vendor CDN. Activity starts at 00:15.' },
  ],
  terminalTriggers: [
    {
      match: 'whois 198.51.100.77',
      evidenceId: 'ev-whois',
      output: [
        'NetRange:       198.51.100.0 - 198.51.100.255 (documentation range, simulated)',
        'CIDR:           198.51.100.0/24',
        'NetName:        RELAY-HOSTING-EU-04',
        'OrgName:        Northwind Relay Services (fictional)',
        'Registration:   privacy-masked',
        'Passive DNS:    relay-77.northwind.example -> 3 prior incident reports',
        'Threat note:    "rented relay; payment in untraceable credits; no known owner"',
        '',
        '[+] Evidence logged: WHOIS / relay intel',
      ],
    },
    {
      match: 'nmap 10.40.4.10',
      evidenceId: '',
      output: [
        'Starting simulated scan of HAL-SRV-04 (10.40.4.10)',
        'PORT     STATE  SERVICE',
        '3389/tcp open   ms-wbt-server',
        '445/tcp  open   microsoft-ds',
        '5985/tcp open   wsman',
        'Scan complete: 3 open ports. No packets left this browser.',
      ],
    },
  ],
  reportKeywords: {
    narrative: ['svc_backup', 'mfa', 'push', '198.51.100.77', 'fleet_routes', 'routes', 'vpn', '02:03', 'archive', 'manifest'],
    recommendations: ['rotate', 'disable', 'mfa', 'phishing', 'least privilege', 'geo', 'block', 'monitor', 'backup', 'service account', 'helpdesk', 'conditional access'],
  },
  phantomFragment: 'PHANTOM // CELL 03 // SETTLEMENT COMPLETE // NEXT: GLASSHOUSE',
  completionNote: 'Halcyon\'s routes are contained. The relay IP and the PHANTOM tag appear in other case files.',
  nextTeaser: 'A new client is waiting: Veridian Biotics suspects a trial document leaked to a competitor.',
};
