import type { Config } from 'tailwindcss';
import plugin from 'tailwindcss/plugin';
import {
  cssEase,
  fontFallbacks,
  layout,
  radii,
  riskLevels,
  shadows,
  themes,
  typography,
  type Theme,
} from './lib/design-tokens';

/* ---------- Helpers: token -> CSS variable ---------- */

const toChannels = (hex: string): string => {
  const n = parseInt(hex.replace('#', ''), 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
};

const kebab = (s: string): string => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

/** Ubah satu Theme menjadi { '--c-canvas': '249 248 246', ... } */
const themeToCssVars = (theme: Theme): Record<string, string> => {
  const vars: Record<string, string> = {};
  const { risk, ...flat } = theme;

  for (const [key, hex] of Object.entries(flat)) {
    vars[`--c-${kebab(key)}`] = toChannels(hex);
  }
  for (const level of riskLevels) {
    for (const [shade, hex] of Object.entries(risk[level])) {
      vars[`--c-risk-${level}-${shade}`] = toChannels(hex);
    }
  }
  return vars;
};

/** Warna Tailwind yang membaca CSS variable (mendukung opacity: bg-ink/60) */
const c = (name: string): string => `rgb(var(--c-${name}) / <alpha-value>)`;

/* ---------- Derived theme values ---------- */

const riskColors = Object.fromEntries(
  riskLevels.map((level) => [
    level,
    {
      DEFAULT: c(`risk-${level}-fg`),
      soft: c(`risk-${level}-soft`),
      line: c(`risk-${level}-line`),
      underline: c(`risk-${level}-underline`),
    },
  ]),
);

type FontSizeEntry = [string, { lineHeight: string; letterSpacing: string; fontWeight: string }];

const fontSize = Object.fromEntries(
  Object.entries(typography.scale).map(([name, s]): [string, FontSizeEntry] => [
    name,
    [
      name === 'display'
        ? `clamp(${typography.displayMobileSize / 16}rem, 1.5rem + 3.5vw, ${s.size / 16}rem)`
        : `${s.size / 16}rem`,
      {
        lineHeight: String(s.lineHeight),
        letterSpacing: `${s.letterSpacing}em`,
        fontWeight: String(s.weight),
      },
    ],
  ]),
);

const config: Config = {
  darkMode: 'class',
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    // Sengaja di-override (bukan extend): hanya palet ContractShield yang tersedia.
    // Tidak ada warna pelangi bawaan Tailwind, shadow besar, atau radius acak.
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      canvas: c('canvas'),
      surface: {
        DEFAULT: c('surface'),
        muted: c('surface-muted'),
      },
      line: {
        DEFAULT: c('line'),
        strong: c('line-strong'),
      },
      ink: {
        DEFAULT: c('ink'),
        muted: c('ink-muted'),
      },
      accent: {
        DEFAULT: c('accent'),
        hover: c('accent-hover'),
        foreground: c('accent-foreground'),
      },
      focus: c('focus'),
      // Palet khusus Dashboard
      dash: {
        band: {
          DEFAULT: c('dash-band'),
          foreground: c('dash-band-foreground'),
          line: c('dash-band-line'),
        },
        emerald: c('dash-emerald'),
        forest: c('dash-forest'),
        gold: c('dash-gold'),
        ochre: c('dash-ochre'),
        crimson: c('dash-crimson'),
        surface: c('dash-surface'),
        border: c('dash-border'),
      },
      risk: riskColors,
    },
    boxShadow: {
      none: shadows.none,
      hairline: shadows.hairline,
    },
    borderRadius: {
      none: '0px',
      control: `${radii.control}px`,
      card: `${radii.card}px`,
      sheet: `${radii.sheet}px`,
      full: `${radii.pill}px`,
    },
    fontSize,
    fontFamily: {
      sans: ['var(--font-sans)', ...fontFallbacks.sans],
      serif: ['var(--font-serif)', ...fontFallbacks.serif],
    },
    extend: {
      maxWidth: {
        measure: layout.measure.body,
        'measure-wide': layout.measure.max,
      },
      transitionTimingFunction: {
        luxe: cssEase,
      },
    },
  },
  plugins: [
    plugin(({ addBase, addVariant }) => {
      // Variabel warna dihasilkan dari lib/design-tokens.ts, tanpa duplikasi di CSS.
      addBase({
        ':root': { 'color-scheme': 'light', ...themeToCssVars(themes.light) },
        '.dark': { 'color-scheme': 'dark', ...themeToCssVars(themes.dark) },
      });

      // Padanan hover di layar sentuh: coarse:h-11 dll.
      addVariant('coarse', '@media (pointer: coarse)');
    }),
  ],
};

export default config;