/**
 * 风舟房源 — 简约高端主题
 * 黑白灰为主，暖色点缀，干净利落
 */
export const colors = {
  primary: '#1E2A3A',         // 深藏青（低调高端）
  primaryLight: '#3D5068',
  accent: '#B5453A',         // 低调暖红（价格）
  background: '#F7F6F4',     // 微暖灰白
  surface: '#FFFFFF',
  text: '#1A1C1E',
  textSecondary: '#6B7280',
  textTertiary: '#9CA3AF',
  border: '#E5E7EB',
  borderLight: '#F3F4F6',
  success: '#4A8C5C',
  warning: '#C6903A',
  warm: '#F5F0EB',
  warmDark: '#C4B8A8',
  chipBg: '#F3F4F6',
  chipSelected: '#1E2A3A',
  overlay: 'rgba(0,0,0,0.4)',
  tagNew: '#4A8C5C',
  tagHot: '#B5453A',
};

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 };
export const radius = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, full: 9999 };
export const fontSize = { xs: 11, sm: 13, md: 15, lg: 18, xl: 22, xxl: 28, xxxl: 34 };

export const shadow = {
  card: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 6, elevation: 1 },
  header: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.03, shadowRadius: 0, elevation: 1 },
  tabBar: { shadowColor: '#000', shadowOffset: { width: 0, height: -1 }, shadowOpacity: 0.03, shadowRadius: 6, elevation: 4 },
  modal: { shadowColor: '#000', shadowOffset: { width: 0, height: -2 }, shadowOpacity: 0.06, shadowRadius: 12, elevation: 8 },
};

const theme = { colors, spacing, radius, fontSize, shadow };
export default theme;
