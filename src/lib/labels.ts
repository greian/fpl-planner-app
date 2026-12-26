import type { Position } from './types';

export const POS_LABEL: Record<Position, string> = { GK: 'MV', DEF: 'FÖR', MID: 'MIT', FWD: 'ANF' };
export const POS_ORDER: Position[] = ['GK', 'DEF', 'MID', 'FWD'];

/** "lör 3 jan 12:00" in the device's time zone. */
export function fmtDeadline(iso: string): string {
  const d = new Date(iso);
  const day = d.toLocaleDateString('sv-SE', { weekday: 'short', day: 'numeric', month: 'short' });
  const time = d.toLocaleTimeString('sv-SE', { hour: '2-digit', minute: '2-digit' });
  return `${day} ${time}`;
}
