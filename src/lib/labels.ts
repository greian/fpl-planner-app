import type { ChipName, Position } from './types';

export const POS_LABEL: Record<Position, string> = { GK: 'MV', DEF: 'FÖR', MID: 'MIT', FWD: 'ANF' };
export const POS_ORDER: Position[] = ['GK', 'DEF', 'MID', 'FWD'];

/** "lör 3 jan 12:00" in the device's time zone. */
export function fmtDeadline(iso: string): string {
  const d = new Date(iso);
  const day = d.toLocaleDateString('sv-SE', { weekday: 'short', day: 'numeric', month: 'short' });
  const time = d.toLocaleTimeString('sv-SE', { hour: '2-digit', minute: '2-digit' });
  return `${day} ${time}`;
}

export const CHIP_LABEL: Record<ChipName, string> = { wildcard: 'Wildcard', freehit: 'Free Hit', bboost: 'Bench Boost', '3xc': 'Triple Captain' };
export const CHIP_SHORT: Record<ChipName, string> = { wildcard: 'WC', freehit: 'FH', bboost: 'BB', '3xc': 'TC' };
export const CHIP_HELP: Record<ChipName, string> = {
  wildcard: 'Alla byten den här omgången är gratis och laget behålls.',
  freehit: 'Ett tillfälligt lag för en omgång. Omgången efter är ditt vanliga lag tillbaka.',
  bboost: 'Bänkens poäng räknas också den här omgången.',
  '3xc': 'Kaptenen ger trefaldiga poäng den här omgången.',
};
