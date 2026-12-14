export const colors = {
  bg: '#0A0A0E',
  surface: '#121217',
  surfaceAlt: '#1A1A22',
  surfaceHigh: '#22222C',
  border: '#26262F',
  text: '#F4F2EC',
  muted: '#9A9AA6',
  faint: '#5F5F6B',
  accent: '#FFC46B',
  accentSoft: 'rgba(255, 196, 107, 0.16)',
  accent2: '#FF7A9C',
  accent3: '#8E7CFF',
  like: '#FF5D8F',
  danger: '#FF5A5A',
  white: '#FFFFFF',
  black: '#000000',
};

export const gradients = {
  hero: ['#FFB35C', '#FF6B8A', '#7C5CFF'],
  mix: [
    ['#FF8A5C', '#FF4D8D'],
    ['#7C5CFF', '#4FC3FF'],
    ['#14B8A6', '#84CC16'],
    ['#F59E0B', '#EF4444'],
    ['#8B5CF6', '#EC4899'],
    ['#0EA5E9', '#22D3EE'],
    ['#F43F5E', '#8B5CF6'],
    ['#10B981', '#38BDF8'],
  ],
  playerBackdrop: ['rgba(10,10,14,0.55)', 'rgba(10,10,14,0.92)', '#0A0A0E'],
};

export const spacing = (n) => n * 4;

export const radius = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999,
};

export const typography = {
  display: { fontSize: 30, fontWeight: '800', letterSpacing: -0.6, color: colors.text },
  title: { fontSize: 22, fontWeight: '800', letterSpacing: -0.3, color: colors.text },
  section: { fontSize: 17, fontWeight: '700', color: colors.text },
  body: { fontSize: 14, fontWeight: '500', color: colors.text },
  small: { fontSize: 12, fontWeight: '500', color: colors.muted },
  tiny: { fontSize: 11, fontWeight: '600', color: colors.muted },
};

export const TAB_BAR_HEIGHT = 62;
export const MINI_PLAYER_HEIGHT = 58;
