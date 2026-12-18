import type { LogEntry, LogSource, Severity } from '../types';

type LogRow = [string, LogSource, string, string, Severity, string, string?];

export function makeLogs(prefix: string, rows: LogRow[]): LogEntry[] {
  return rows.map((row, index) => {
    const [ts, source, host, user, severity, message, evidenceId] = row;
    return {
      id: `${prefix}-l${String(index + 1).padStart(2, '0')}`,
      ts,
      source,
      host,
      user,
      severity,
      message,
      evidenceId,
      raw: JSON.stringify(
        {
          event_id: `${prefix.toUpperCase()}-${String(index + 1).padStart(4, '0')}`,
          timestamp: ts.replace(' ', 'T') + 'Z',
          source,
          host,
          principal: user,
          severity,
          event: message,
          evidence_ref: evidenceId ?? null,
          simulated: true,
        },
        null,
        2,
      ),
    };
  });
}
