export const colors = {
  pitch: '#1F6B3A',
  pitchStripe: '#23763F',
  pitchLine: 'rgba(255,255,255,0.5)',
  accent: '#FFD23F',
  bg: '#F4F6F1',
  card: '#FFFFFF',
  ink: '#102018',
  mute: '#56655C',
  rule: '#D8DFD6',
  danger: '#C8371E',
  good: '#1F6B3A',
};

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 };

export const fmtPrice = (tenths: number) => (tenths / 10).toFixed(1);
export const fmtXp = (xp: number) => xp.toFixed(1);
