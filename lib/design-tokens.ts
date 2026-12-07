/**
 * ContractShield — design tokens (single source of truth)
 *
 * Aturan file ini:
 * - Hanya data murni (angka & string). Tanpa import DOM / CSS / Tailwind,
 *   sehingga bisa dipakai langsung oleh React Native (NativeWind atau StyleSheet).
 * - Tailwind (tailwind.config.ts) membaca file ini, jadi mengubah nilai di sini
 *   otomatis mengubah web. Jangan menulis hex warna di tempat lain.
 * - Satuan: angka = px (dp di React Native), kecuali dinyatakan lain.
 */

/* ------------------------------------------------------------------ */
/* Risk levels                                                         */
/* ------------------------------------------------------------------ */

export const riskLevels = ['high', 'medium', 'low'] as const;
export type RiskLevel = (typeof riskLevels)[number];

/* ------------------------------------------------------------------ */
/* Palette (nilai mentah dari brief)                                   */
/* ------------------------------------------------------------------ */

export const palette = {
  alabaster: '#F9F8F6', // background utama (light)
  obsidian: '#0E0E10', // background utama (dark)
  white: '#FFFFFF', // surface / card (light)
  hairline: '#E5E5E0', // border tipis (light)
  charcoal: '#141413', // teks utama (light)
  slate: '#6B6B65', // teks sekunder (light)
  forest: '#1A3C34', // aksen: CTA utama (light)
  bronze: '#9A7B4F', // aksen: elemen aktif & focus ring (light)

  // Palet khusus Dashboard (high-contrast elevated)
  dashBand: '#0F241F', // Executive Dark Header / Hero KPI Band
  dashBandLine: '#C8A253', // garis aksen emas pada band
  emerald: '#10B981', // Emerald Signal
  royalForest: '#145343',
  brightGold: '#D4A853',
  ochre: '#E07A22', // warning / pending
  crimson: '#C93B3B', // critical risk
  chartIvory: '#FAF9F5', // permukaan kartu KPI & grafik
  chartBorder: '#D8D6CE',
} as const;

/* ------------------------------------------------------------------ */
/* Semantic themes                                                     */
/* ------------------------------------------------------------------ */

export interface RiskShades {
  /** Warna teks / ikon */
  fg: string;
  /** Latar tint lembut untuk badge */
  soft: string;
  /** Border tipis untuk badge */
  line: string;
  /** Garis bawah pasal di editor kontrak, dan titik indikator */
  underline: string;
}

export interface Theme {
  canvas: string;
  surface: string;
  surfaceMuted: string;
  line: string;
  lineStrong: string;
  ink: string;
  inkMuted: string;
  accent: string;
  accentHover: string;
  accentForeground: string;
  focus: string;
  /** Token khusus Dashboard */
  dashBand: string;
  dashBandForeground: string;
  dashBandLine: string;
  dashEmerald: string;
  dashForest: string;
  dashGold: string;
  dashOchre: string;
  dashCrimson: string;
  dashSurface: string;
  dashBorder: string;
  risk: Record<RiskLevel, RiskShades>;
}

const lightTheme: Theme = {
  canvas: palette.alabaster,
  surface: palette.white,
  surfaceMuted: '#F3F2EE',
  line: palette.hairline,
  lineStrong: '#BDBCB2',
  ink: palette.charcoal,
  inkMuted: palette.slate,
  accent: palette.forest,
  accentHover: '#122B25',
  accentForeground: '#FFFFFF',
  focus: palette.bronze,
  dashBand: palette.dashBand,
  dashBandForeground: palette.alabaster,
  dashBandLine: palette.dashBandLine,
  dashEmerald: palette.emerald,
  dashForest: palette.royalForest,
  dashGold: palette.brightGold,
  dashOchre: palette.ochre,
  dashCrimson: palette.crimson,
  dashSurface: palette.chartIvory,
  dashBorder: palette.chartBorder,
  risk: {
    // Soft Crimson
    high: { fg: '#9B3535', soft: '#F8ECEB', line: '#E8C9C7', underline: '#B94A48' },
    // Warm Amber
    medium: { fg: '#8A5A12', soft: '#F9F1E0', line: '#EBD9B0', underline: '#C98A1E' },
    // Sage Green
    low: { fg: '#3F6249', soft: '#ECF1EA', line: '#CBD9C6', underline: '#6F9577' },
  },
};

const darkTheme: Theme = {
  canvas: palette.obsidian,
  surface: '#161618',
  surfaceMuted: '#1C1C1F',
  line: '#2A2A2D',
  lineStrong: '#4A4A4F',
  ink: '#F2F1EC',
  inkMuted: '#9B9B94',
  // Forest terlalu gelap di atas obsidian, jadi CTA memakai bronze yang lebih terang.
  accent: '#B8975F',
  accentHover: '#C9AA73',
  accentForeground: palette.obsidian,
  focus: '#C9AA73',
  dashBand: '#0A1714',
  dashBandForeground: '#F2F1EC',
  dashBandLine: palette.dashBandLine,
  dashEmerald: '#34D399',
  dashForest: '#2F8F76',
  dashGold: palette.brightGold,
  dashOchre: '#EB8F3C',
  dashCrimson: '#E25A5A',
  dashSurface: '#171A18',
  dashBorder: '#3A413D',
  risk: {
    high: { fg: '#E39A97', soft: '#2A1819', line: '#4A2A2B', underline: '#D2706D' },
    medium: { fg: '#E0B061', soft: '#2A2212', line: '#4A3B1C', underline: '#D39A3A' },
    low: { fg: '#98BFA0', soft: '#172119', line: '#2B3F30', underline: '#7FAE89' },
  },
};

export const themes = { light: lightTheme, dark: darkTheme } satisfies Record<string, Theme>;
export type ThemeName = keyof typeof themes;

/* ------------------------------------------------------------------ */
/* Typography                                                          */
/* ------------------------------------------------------------------ */

export const fonts = {
  /** Editorial serif: HANYA untuk hero headline */
  serif: 'Instrument Serif',
  /** Geometric sans: seluruh UI dan teks tubuh */
  sans: 'Plus Jakarta Sans',
} as const;

/** Fallback stack untuk web (nama font utama diisi lewat CSS variable next/font). */
export const fontFallbacks = {
  serif: ['Playfair Display', 'Georgia', 'Times New Roman', 'serif'],
  sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
} as const;

export interface TypeStyle {
  /** px */
  size: number;
  /** rasio unitless (kalikan dengan size untuk nilai absolut di React Native) */
  lineHeight: number;
  /** em */
  letterSpacing: number;
  weight: 400 | 500 | 600;
  family: keyof typeof fonts;
}

export const typography = {
  scale: {
    display: { size: 72, lineHeight: 1.15, letterSpacing: -0.02, weight: 400, family: 'serif' },
    h1: { size: 40, lineHeight: 1.15, letterSpacing: -0.02, weight: 500, family: 'sans' },
    h2: { size: 32, lineHeight: 1.2, letterSpacing: -0.02, weight: 500, family: 'sans' },
    h3: { size: 24, lineHeight: 1.25, letterSpacing: -0.02, weight: 500, family: 'sans' },
    h4: { size: 20, lineHeight: 1.25, letterSpacing: -0.02, weight: 500, family: 'sans' },
    'body-lg': { size: 18, lineHeight: 1.6, letterSpacing: 0, weight: 400, family: 'sans' },
    body: { size: 16, lineHeight: 1.6, letterSpacing: 0, weight: 400, family: 'sans' },
    small: { size: 14, lineHeight: 1.55, letterSpacing: 0, weight: 400, family: 'sans' },
    caption: { size: 12, lineHeight: 1.55, letterSpacing: 0, weight: 500, family: 'sans' },
    /** Teks kontrak / dokumen */
    document: { size: 15, lineHeight: 1.7, letterSpacing: 0, weight: 400, family: 'sans' },
    /** Sel tabel */
    table: { size: 14, lineHeight: 1.7, letterSpacing: 0, weight: 400, family: 'sans' },
  } satisfies Record<string, TypeStyle>,
  /** Ukuran display di layar kecil (Tailwind memakai clamp antara nilai ini dan scale.display.size) */
  displayMobileSize: 44,
} as const;

export type TypeScaleName = keyof typeof typography.scale;

/** Helper untuk React Native: ubah rasio line-height menjadi nilai absolut. */
export function toNativeTextStyle(name: TypeScaleName) {
  const s: TypeStyle = typography.scale[name];
  return {
    fontFamily: fonts[s.family],
    fontSize: s.size,
    lineHeight: Math.round(s.size * s.lineHeight),
    letterSpacing: s.letterSpacing * s.size,
    fontWeight: String(s.weight) as '400' | '500' | '600',
  };
}

/* ------------------------------------------------------------------ */
/* Spacing (grid 8px)                                                  */
/* ------------------------------------------------------------------ */

export const grid = 8;

/**
 * Di Tailwind, skala bawaan tetap dipakai dengan langkah kelipatan 8px:
 * 2 = 8, 4 = 16, 6 = 24, 8 = 32, 12 = 48, 16 = 64, 24 = 96.
 */
export const spacing = {
  xs: 8,
  sm: 16,
  md: 24,
  lg: 32,
  xl: 48,
  xxl: 64,
  xxxl: 96,
} as const;

/* ------------------------------------------------------------------ */
/* Shape                                                               */
/* ------------------------------------------------------------------ */

export const radii = {
  /** Input, button */
  control: 8,
  /** Card, panel */
  card: 12,
  /** Bottom sheet, drawer */
  sheet: 20,
  pill: 9999,
} as const;

/** Hanya dua level shadow yang diizinkan. */
export const shadows = {
  none: 'none',
  hairline: '0 1px 2px rgba(0, 0, 0, 0.03)',
} as const;

/* ------------------------------------------------------------------ */
/* Motion (detik, sesuai framer-motion)                                */
/* ------------------------------------------------------------------ */

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const motion = {
  duration: { fast: 0.2, base: 0.25, slow: 0.3, reveal: 0.6 },
  /** Jeda antar item pada Staggered Cascade (detik) */
  stagger: 0.06,
  /** Offset vertikal item daftar (px) */
  listOffsetY: 14,
  /** Tebal garis progres scroll (px) */
  scrollProgressHeight: 1.5,
  ease,
  /** Offset vertikal untuk fade + subtle slide. Tanpa spring / bounce. */
  offsetY: 8,
};

/** String cubic-bezier untuk CSS. */
export const cssEase = `cubic-bezier(${ease.join(', ')})`;

/* ------------------------------------------------------------------ */
/* Layout & icon                                                       */
/* ------------------------------------------------------------------ */

export const layout = {
  /** Minimum area sentuh (px) */
  touchTarget: 44,
  measure: { body: '68ch', max: '75ch' },
  breakpoints: { sm: 640, md: 768, lg: 1024, xl: 1280 },
  sidebar: { expanded: 264, collapsed: 72 },
  contentMaxWidth: 1200,
} as const;

export const icon = {
  /** WAJIB untuk semua ikon lucide-react */
  strokeWidth: 1.5,
  size: { sm: 16, md: 20, lg: 24 },
} as const;