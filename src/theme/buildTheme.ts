import { contrast, ensureContrast, mix, rgba } from './color';
import { themeFonts } from './fonts';
import type { ThemeFont } from './fonts';
import type {
  BuiltTheme,
  ThemeDefinition,
  ThemeFontRef,
  ThemePalette,
  ThemeShape,
  ThemeSurface,
} from './types';

// Turns a compact ThemeDefinition into CSS custom properties:
//
//   --engen-theme-*   the theme itself (backgrounds, cards, hero, sidebar,
//                     stat colours, fonts…) for apps to use in their own CSS
//   --engen-*         the existing component tokens (buttons, fields,
//                     popovers, toasts…), so every library component follows
//                     the theme with no extra props
//
// plus data-* attributes that switch structural styles (surface, shape, …).

const SHAPES: Record<ThemeShape, { rs: number; pill: string; round: string; button: string }> = {
  round: { rs: 1.15, pill: '9999px', round: '50%', button: '9999px' },
  soft: { rs: 0.85, pill: '9999px', round: '50%', button: '10px' },
  sharp: { rs: 0.3, pill: '6px', round: '50%', button: '3px' },
  square: { rs: 0, pill: '0px', round: '0px', button: '0px' },
};

const SKETCH_RADIUS = '255px 15px 225px 15px / 15px 225px 15px 255px';

/** `--engen-theme-<name>` */
export const themeVar = (name: string): string => `--engen-theme-${name}`;

export function resolveFont(ref: ThemeFontRef): ThemeFont {
  return typeof ref === 'string' ? themeFonts[ref] : ref;
}

function fontStack(ref: ThemeFontRef): string {
  return `'${resolveFont(ref).family}', ui-sans-serif, system-ui, sans-serif`;
}

/** One Google Fonts stylesheet URL for the theme's families, or null. */
export function themeFontHref(theme: ThemeDefinition): string | null {
  const families = [...new Set([theme.font.display, theme.font.body].map(resolveFont))]
    .map((f) => f.google)
    .filter((g): g is string => Boolean(g));
  const unique = [...new Set(families)];
  if (!unique.length) return null;
  return `https://fonts.googleapis.com/css2?${unique.map((g) => `family=${g}`).join('&')}&display=swap`;
}

interface SurfaceVars {
  cardBg: string;
  cardBgStrong: string;
  cardBorder: string;
  borderWidth: string;
  blur: string;
  shadowCard: string;
  shadowPop: string;
  shadowPanel: string;
  shadowInset: string;
}

function surfaceVars(s: ThemeSurface, c: ThemePalette, dark: boolean): SurfaceVars {
  const tint = c.text;
  const ink = c.text;
  const elevated = dark ? mix(c.surface, '#ffffff', 0.06) : mix(c.surface, '#ffffff', 0.5);
  const border = mix(c.surface, c.text, dark ? 0.16 : 0.13);
  const base = { borderWidth: '1px', blur: '0px', shadowInset: 'none' };
  switch (s) {
    case 'glass':
      return dark
        ? {
            ...base,
            blur: '16px',
            cardBg: rgba(c.surface, 0.62),
            cardBgStrong: rgba(elevated, 0.9),
            cardBorder: 'rgba(255,255,255,0.09)',
            shadowCard: '0 14px 34px rgba(0,0,0,0.38), inset 0 1px 0 rgba(255,255,255,0.06)',
            shadowPop: '0 6px 16px rgba(0,0,0,0.4)',
            shadowPanel: '0 18px 40px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.06)',
          }
        : {
            ...base,
            blur: '14px',
            cardBg: rgba(c.surface, 0.58),
            cardBgStrong: rgba(c.surface, 0.85),
            cardBorder: 'rgba(255,255,255,0.6)',
            shadowCard: `0 12px 30px ${rgba(tint, 0.16)}, inset 0 1px 0 rgba(255,255,255,0.7), inset 0 -2px 6px ${rgba(tint, 0.06)}`,
            shadowPop: `0 6px 14px ${rgba(tint, 0.22)}, inset 0 1px 0 rgba(255,255,255,0.45)`,
            shadowPanel: `0 18px 40px ${rgba(tint, 0.25)}, inset 0 1px 0 rgba(255,255,255,0.18)`,
          };
    case 'outline':
      return {
        ...base,
        borderWidth: '1.5px',
        cardBg: c.surface,
        cardBgStrong: c.surface,
        cardBorder: mix(c.surface, c.text, dark ? 0.45 : 0.85),
        shadowCard: 'none',
        shadowPop: 'none',
        shadowPanel: 'none',
      };
    case 'sketch':
      return {
        ...base,
        borderWidth: '2px',
        cardBg: c.surface,
        cardBgStrong: c.surface,
        cardBorder: c.text,
        shadowCard: `2px 3px 0 ${rgba(tint, 0.18)}`,
        shadowPop: `1px 2px 0 ${rgba(tint, 0.25)}`,
        shadowPanel: 'none',
      };
    case 'brutal':
      return {
        ...base,
        borderWidth: '2.5px',
        cardBg: c.surface,
        cardBgStrong: c.surface,
        cardBorder: ink,
        shadowCard: `6px 6px 0 ${ink}`,
        shadowPop: `3px 3px 0 ${ink}`,
        shadowPanel: `6px 6px 0 ${ink}`,
      };
    case 'pop':
      return {
        ...base,
        borderWidth: '2.5px',
        cardBg: c.surface,
        cardBgStrong: c.surface,
        cardBorder: ink,
        shadowCard: `6px 6px 0 ${c.accent2 ?? c.accent}`,
        shadowPop: `3px 3px 0 ${ink}`,
        shadowPanel: `6px 6px 0 ${c.accent}`,
      };
    case 'pixel':
      return {
        ...base,
        borderWidth: '3px',
        cardBg: c.surface,
        cardBgStrong: elevated,
        cardBorder: mix(c.surface, '#000000', 0.55),
        shadowCard: '6px 6px 0 rgba(0,0,0,0.6)',
        shadowPop: '4px 4px 0 rgba(0,0,0,0.65)',
        shadowPanel: '6px 0 0 rgba(0,0,0,0.5)',
      };
    case 'neu': {
      const lo = mix(c.bg, '#000000', 0.16);
      const hi = mix(c.bg, '#ffffff', 0.75);
      return {
        ...base,
        cardBg: c.bg,
        cardBgStrong: c.bg,
        cardBorder: 'rgba(255,255,255,0.35)',
        shadowCard: `9px 9px 20px ${lo}, -9px -9px 20px ${hi}`,
        shadowPop: `5px 5px 10px ${lo}, -5px -5px 10px ${hi}`,
        shadowPanel: `10px 10px 24px ${lo}, -10px -10px 24px ${hi}`,
        shadowInset: `inset 5px 5px 10px ${lo}, inset -5px -5px 10px ${hi}`,
      };
    }
    case 'neon':
      return {
        ...base,
        blur: '8px',
        cardBg: rgba(c.surface, 0.78),
        cardBgStrong: rgba(elevated, 0.92),
        cardBorder: rgba(c.accent, 0.55),
        shadowCard: `0 0 0 1px ${rgba(c.accent, 0.12)}, 0 0 26px ${rgba(c.accent, 0.2)}, inset 0 0 22px ${rgba(c.accent, 0.06)}`,
        shadowPop: `0 0 16px ${rgba(c.accent, 0.6)}`,
        shadowPanel: `0 0 30px ${rgba(c.accent, 0.22)}`,
      };
    case 'paper':
      return {
        ...base,
        cardBg: c.surface,
        cardBgStrong: elevated,
        cardBorder: border,
        shadowCard: dark
          ? '0 1px 0 rgba(255,255,255,0.04) inset, 0 14px 30px rgba(0,0,0,0.4)'
          : `0 1px 0 ${rgba(tint, 0.08)}, 0 12px 26px ${rgba(tint, 0.1)}`,
        shadowPop: `0 4px 10px ${rgba(dark ? '#000000' : tint, 0.22)}`,
        shadowPanel: dark ? '0 14px 34px rgba(0,0,0,0.45)' : `0 12px 30px ${rgba(tint, 0.16)}`,
      };
    case 'ornate':
      return {
        ...base,
        cardBg: rgba(c.surface, 0.88),
        cardBgStrong: elevated,
        cardBorder: rgba(c.accent, 0.55),
        shadowCard: `0 0 0 4px ${rgba(c.surface, 0.9)}, 0 0 0 5px ${rgba(c.accent, 0.35)}, 0 16px 34px rgba(0,0,0,0.4)`,
        shadowPop: `0 0 14px ${rgba(c.accent, 0.45)}`,
        shadowPanel: `0 0 0 1px ${rgba(c.accent, 0.4)}, 0 18px 40px rgba(0,0,0,0.45)`,
      };
    case 'flat':
    default:
      return {
        ...base,
        cardBg: c.surface,
        cardBgStrong: elevated,
        cardBorder: border,
        shadowCard: dark
          ? '0 8px 20px rgba(0,0,0,0.25)'
          : `0 1px 2px ${rgba(tint, 0.06)}, 0 8px 20px ${rgba(tint, 0.07)}`,
        shadowPop: `0 3px 8px ${rgba(dark ? '#000000' : tint, 0.18)}`,
        shadowPanel: dark ? '0 10px 30px rgba(0,0,0,0.35)' : `0 10px 30px ${rgba(tint, 0.12)}`,
      };
  }
}

function backgroundImage(theme: ThemeDefinition): string {
  const { colors: c, mode } = theme;
  const glow = mode === 'dark' ? rgba(c.accent, 0.1) : 'rgba(255,255,255,0.6)';
  const base = `radial-gradient(1100px 600px at 85% -10%, ${glow}, transparent 60%), linear-gradient(165deg, ${c.bg} 0%, ${c.bg2} 100%)`;
  const flat = `linear-gradient(${c.bg}, ${c.bg})`;
  // Image layers only: the value is used as background-image.
  switch (theme.decor) {
    case 'ruled':
      return `linear-gradient(90deg, transparent 78px, ${rgba('#e05a5a', 0.35)} 78px 80px, transparent 80px), repeating-linear-gradient(180deg, transparent 0 31px, ${rgba('#5a8fd6', 0.22)} 31px 32px), ${flat}`;
    case 'halftone': {
      const dot = encodeURIComponent(
        `<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16'><circle cx='8' cy='8' r='1.5' fill='${rgba(c.text, 0.14)}'/></svg>`,
      );
      return `url("data:image/svg+xml,${dot}"), ${flat}`;
    }
    case 'stripes':
      return `radial-gradient(circle at 100% 100%, transparent 0 140px, #d9541e 140px 175px, #e0a030 175px 210px, #5f8f5a 210px 245px, #8b5aa0 245px 280px, transparent 280px), ${base}`;
    case 'scanlines':
    case 'matrix':
      return `radial-gradient(900px 500px at 80% -10%, ${rgba(c.accent, 0.12)}, transparent 60%), ${flat}`;
    default:
      return base;
  }
}

/** Builds every CSS variable and attribute for a theme. Pure: no DOM access. */
export function buildTheme(theme: ThemeDefinition): BuiltTheme {
  const c = theme.colors;
  const dark = theme.mode === 'dark';
  const shape = SHAPES[theme.shape] ?? SHAPES.round;
  const sketch = theme.surface === 'sketch';
  const display = resolveFont(theme.font.display);
  const px = (n: number) => `${Math.round(n * shape.rs * 10) / 10}px`;

  const muted = ensureContrast(c.muted, c.surface, 4.6, c.text);
  const faint = ensureContrast(mix(c.muted, c.surface, 0.25), c.surface, 4.5, c.text);
  const elevated = dark ? mix(c.surface, '#ffffff', 0.06) : mix(c.surface, '#ffffff', 0.5);
  const border = mix(c.surface, c.text, dark ? 0.16 : 0.13);
  // The accent as text (links, outlined buttons, selected rows) must read on cards.
  const accentText = ensureContrast(c.accent, c.surface, 4.5, c.text);
  const accentHover = dark ? mix(c.accent, '#ffffff', 0.15) : mix(c.accent, '#000000', 0.12);
  const accentActive = dark ? mix(c.accent, '#000000', 0.2) : mix(c.accent, '#000000', 0.25);
  const sidebarLight = contrast(c.sidebarText, '#ffffff') < contrast(c.sidebarText, '#000000');
  const surf = surfaceVars(theme.surface, c, dark);
  const hard = theme.surface === 'brutal' || theme.surface === 'pop' || theme.surface === 'pixel';

  const t: Record<string, string> = {
    // type & shape
    'font-body': fontStack(theme.font.body),
    'font-display': fontStack(theme.font.display),
    'display-adjust': display.adjust ? String(display.adjust) : 'none',
    'display-case': theme.caps ? 'uppercase' : 'none',
    'radius-scale': String(shape.rs),
    'radius-pill': shape.pill,
    'radius-round': shape.round,
    'radius-card': sketch ? SKETCH_RADIUS : px(18),
    // page & text
    bg: c.bg,
    'bg-image': backgroundImage(theme),
    surface: c.surface,
    'surface-elevated': elevated,
    border,
    text: c.text,
    'text-muted': muted,
    'text-faint': faint,
    accent: c.accent,
    'accent-text': accentText,
    'accent-strong': accentActive,
    'on-accent': c.onAccent,
    'accent-2': c.accent2 ?? c.stats[1],
    ink: c.text,
    // cards & panels
    'card-bg': surf.cardBg,
    'card-bg-strong': surf.cardBgStrong,
    'card-border': surf.cardBorder,
    'border-width': surf.borderWidth,
    blur: surf.blur,
    'shadow-card': surf.shadowCard,
    'shadow-pop': surf.shadowPop,
    'shadow-panel': surf.shadowPanel,
    'shadow-inset': surf.shadowInset,
    'panel-bg': theme.surface === 'neu' ? c.bg : rgba(c.surface, 0.9),
    // side navigation
    'sidebar-bg': `linear-gradient(180deg, ${c.sidebar[0]} 0%, ${c.sidebar[1]} 100%)`,
    'sidebar-text': c.sidebarText,
    'sidebar-text-muted': ensureContrast(
      mix(c.sidebarText, c.sidebar[0], 0.22),
      c.sidebar[0],
      4.5,
      c.sidebarText,
    ),
    'sidebar-active-bg': theme.surface === 'neu' ? c.bg : c.sidebarText,
    'sidebar-active-text': theme.surface === 'neu' ? c.accent : c.sidebar[0],
    'sidebar-hover': sidebarLight ? rgba(c.sidebarText, 0.08) : 'rgba(255,255,255,0.1)',
    // hero / banner
    'hero-bg': `linear-gradient(135deg, ${c.hero[0]} 0%, ${c.hero[1]} 100%)`,
    'hero-text': c.heroText,
    'hero-text-muted': ensureContrast(mix(c.heroText, c.hero[0], 0.2), c.hero[1], 4.5, c.heroText),
    'hero-button-bg': c.accent,
    'hero-button-text': c.onAccent,
    // promo panel
    'promo-bg': `linear-gradient(180deg, ${c.promo[0]} 0%, ${c.promo[1]} 100%)`,
    'promo-text': c.promoText,
    'promo-button-bg': c.accent,
    'promo-button-text': c.onAccent,
    // charts, visualizers, background effects
    'viz-1': c.accent,
    'viz-2': c.stats[1],
    'decor-1': c.accent,
    'decor-2': c.stats[1],
    'decor-3': c.stats[2],
  };
  c.stats.forEach((hex, i) => {
    const n = i + 1;
    t[`stat-${n}`] = hex;
    t[`stat-${n}-bg`] = dark
      ? `linear-gradient(160deg, ${mix(c.surface, hex, 0.26)}, ${mix(c.surface, hex, 0.12)})`
      : `linear-gradient(160deg, ${mix(c.surface, hex, 0.1)}, ${mix(c.surface, hex, 0.24)})`;
    t[`stat-${n}-fg`] = contrast('#ffffff', hex) >= 3 ? '#ffffff' : mix(hex, '#000000', 0.75);
  });
  // Hand-tuned values win over derived ones.
  Object.assign(t, theme.vars ?? {});

  const vars: Record<string, string> = {};
  for (const [k, v] of Object.entries(t)) vars[themeVar(k)] = v;

  // ── the library's own component tokens ──────────────────────────────
  const disabledBg = mix(c.surface, c.text, dark ? 0.22 : 0.3);
  const disabledFg = ensureContrast(mix(c.text, c.surface, 0.45), disabledBg, 3, c.text);
  Object.assign(vars, {
    '--engen-font-family': fontStack(theme.font.body),
    '--engen-color-bg': c.bg,
    '--engen-color-surface': c.surface,
    '--engen-color-text': c.text,
    '--engen-color-text-muted': muted,
    '--engen-color-border': border,
    '--engen-color-primary-50': mix(c.surface, c.accent, 0.08),
    '--engen-color-primary-100': mix(c.surface, c.accent, 0.16),
    '--engen-color-primary-500': accentHover,
    '--engen-color-primary-600': c.accent,
    '--engen-color-primary-700': accentActive,
    '--engen-color-focus-ring': rgba(c.accent, 0.45),
    '--engen-radius-sm': px(4),
    '--engen-radius-md': px(8),
    '--engen-radius-lg': px(12),
    '--engen-radius-full': shape.pill,
    '--engen-shadow-sm': surf.shadowPop === 'none' ? 'none' : surf.shadowPop,
    '--engen-shadow-md': surf.shadowCard,
    '--engen-shadow-lg': surf.shadowPanel === 'none' ? surf.shadowCard : surf.shadowPanel,

    '--engen-button-radius': sketch ? SKETCH_RADIUS : shape.button,
    '--engen-button-border-width': hard ? surf.borderWidth : '1.5px',
    '--engen-button-text-transform': theme.caps ? 'uppercase' : 'none',
    '--engen-button-letter-spacing': theme.caps ? '0.03em' : '0.01em',
    '--engen-button-font-size': theme.caps ? '0.75rem' : '0.875rem',
    '--engen-button-solid-bg': c.accent,
    '--engen-button-solid-fg': c.onAccent,
    '--engen-button-solid-bg-hover': accentHover,
    '--engen-button-solid-bg-active': accentActive,
    '--engen-button-solid-border': hard ? c.text : 'transparent',
    '--engen-button-outlined-fg': accentText,
    '--engen-button-outlined-border': hard ? c.text : accentText,
    '--engen-button-outlined-bg': hard ? c.surface : 'transparent',
    '--engen-button-outlined-bg-hover': accentHover,
    '--engen-button-outlined-fg-hover': c.onAccent,
    '--engen-button-outlined-bg-active': accentActive,
    '--engen-button-disabled-bg': disabledBg,
    '--engen-button-disabled-fg': disabledFg,
    '--engen-button-disabled-border': disabledBg,
    '--engen-button-shadow': hard
      ? surf.shadowPop
      : theme.surface === 'neon'
        ? `0 0 18px ${rgba(c.accent, 0.55)}`
        : theme.surface === 'neu'
          ? surf.shadowPop
          : 'none',
    '--engen-button-active-transform': hard ? 'translate(3px, 3px)' : 'none',
    '--engen-button-shadow-active': hard
      ? 'none'
      : theme.surface === 'neu'
        ? surf.shadowInset
        : 'none',

    '--engen-field-radius': sketch ? SKETCH_RADIUS : px(8),
    '--engen-field-border-width': hard ? '2px' : '1px',
    '--engen-field-bg': c.surface,
    '--engen-field-fg': c.text,
    '--engen-field-placeholder-fg': muted,
    '--engen-field-border': hard ? c.text : mix(c.surface, c.text, dark ? 0.3 : 0.28),
    '--engen-field-border-hover': c.accent,
    '--engen-field-border-focus': accentText,
    '--engen-field-filled-bg': c.accent,
    '--engen-field-filled-fg': c.onAccent,
    '--engen-field-filled-border': hard ? c.text : c.accent,
    '--engen-field-disabled-bg': mix(c.surface, c.text, 0.08),
    '--engen-field-disabled-fg': ensureContrast(
      mix(c.text, c.surface, 0.55),
      mix(c.surface, c.text, 0.08),
      3,
      c.text,
    ),

    '--engen-popover-bg': elevated,
    '--engen-popover-border': border,
    '--engen-popover-radius': px(10),
    '--engen-popover-shadow': surf.shadowPanel === 'none' ? surf.shadowCard : surf.shadowPanel,
    '--engen-option-fg': c.text,
    '--engen-option-meta-fg': muted,
    '--engen-option-active-bg': c.accent,
    '--engen-option-active-fg': c.onAccent,
    '--engen-option-selected-fg': accentText,
    '--engen-control-accent': c.accent,
    '--engen-link-fg': accentText,

    '--engen-input-radius': sketch ? SKETCH_RADIUS : px(8),
    '--engen-input-border-width': hard ? '2px' : '1px',
    '--engen-input-bg': c.surface,
    '--engen-input-fg': c.text,
    '--engen-input-placeholder-fg': faint,
    '--engen-input-border': hard ? c.text : mix(c.surface, c.text, dark ? 0.3 : 0.28),
    '--engen-input-border-hover': c.accent,
    '--engen-input-border-focus': accentText,
    '--engen-input-focus-fg': c.text,
    '--engen-input-disabled-bg': mix(c.surface, c.text, 0.08),
    '--engen-input-disabled-fg': ensureContrast(
      mix(c.text, c.surface, 0.55),
      mix(c.surface, c.text, 0.08),
      3,
      c.text,
    ),
    '--engen-input-adornment-fg': muted,

    '--engen-radio-border': mix(c.surface, c.text, 0.5),
    '--engen-radio-checked': accentText,
    '--engen-radio-label-fg': muted,
    '--engen-radio-label-checked-fg': c.text,
    '--engen-radio-disabled-fg': mix(c.surface, c.text, 0.25),

    '--engen-tag-radius': shape.pill,
    '--engen-tag-subtle-bg': mix(c.surface, c.text, 0.1),
    '--engen-tag-subtle-fg': c.text,
    '--engen-tag-solid-bg': c.accent,
    '--engen-tag-solid-fg': c.onAccent,

    '--engen-toast-radius': px(10),
    '--engen-toast-bg': elevated,
    '--engen-toast-fg': c.text,
    '--engen-toast-shadow': surf.shadowPanel === 'none' ? surf.shadowCard : surf.shadowPanel,

    '--engen-card-bg': t['card-bg'] ?? surf.cardBg,
    '--engen-card-fg': c.text,
    '--engen-card-border': t['card-border'] ?? surf.cardBorder,
    '--engen-card-border-width': surf.borderWidth,
    '--engen-card-radius': sketch ? SKETCH_RADIUS : px(18),
    '--engen-card-shadow': surf.shadowCard,
    '--engen-card-blur': surf.blur,
  });

  return {
    id: theme.id,
    vars,
    attrs: {
      'engen-theme': theme.id,
      'engen-mode': theme.mode,
      'engen-surface': theme.surface,
      'engen-shape': theme.shape,
      'engen-layout': theme.layout,
      'engen-decor': theme.decor,
      // The library's existing dark-mode switch, for tokens a theme doesn't set.
      theme: theme.mode,
    },
    fontHref: themeFontHref(theme),
    themeColor: c.sidebar[0],
  };
}

export interface ContrastIssue {
  /** What was checked, e.g. `'muted text on surface'`. */
  pair: string;
  ratio: number;
  min: number;
}

/**
 * Checks the readable pairs of a theme against WCAG AA. Useful in tests for
 * your own themes; the built-in ones all pass.
 */
export function checkThemeContrast(theme: ThemeDefinition): ContrastIssue[] {
  const c = theme.colors;
  const vars = buildTheme(theme).vars;
  const get = (k: string) => vars[themeVar(k)] ?? '';
  const isHex = (v: string) => /^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(v);
  const pairs: Array<[string, string, string, number]> = [
    ['text on surface', c.text, c.surface, 4.5],
    ['text on background', c.text, c.bg, 4.5],
    ['muted text on surface', get('text-muted'), c.surface, 4.5],
    ['accent text on surface', get('accent-text'), c.surface, 4.5],
    ['button text on accent', c.onAccent, c.accent, 4.5],
    ['sidebar text on sidebar', c.sidebarText, c.sidebar[0], 4.5],
    ['hero text on hero', c.heroText, c.hero[0], 4.5],
    ['promo text on promo', c.promoText, c.promo[0], 4.5],
  ];
  return pairs
    .filter(([, fg, bg]) => isHex(fg) && isHex(bg))
    .map(([pair, fg, bg, min]) => ({ pair, ratio: Math.round(contrast(fg, bg) * 100) / 100, min }))
    .filter((r) => r.ratio < r.min);
}
