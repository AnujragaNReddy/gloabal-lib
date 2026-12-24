import type { ThemeFont, ThemeFontKey } from './fonts';

export type ThemeMode = 'light' | 'dark';

/** How cards, panels and buttons are built. */
export type ThemeSurface =
  | 'glass'
  | 'flat'
  | 'outline'
  | 'sketch'
  | 'brutal'
  | 'pop'
  | 'pixel'
  | 'neu'
  | 'neon'
  | 'paper'
  | 'ornate';

/** Corner style: from pill-round to hard square. */
export type ThemeShape = 'round' | 'soft' | 'sharp' | 'square';

/** `floating` = rounded side panels with a gap; `flush` = edge to edge. */
export type ThemeLayout = 'floating' | 'flush';

/** The living background drawn by `ThemeBackdrop`. */
export type ThemeDecor =
  | 'none'
  | 'aurora'
  | 'synthgrid'
  | 'scanlines'
  | 'matrix'
  | 'vinyl'
  | 'ruled'
  | 'halftone'
  | 'bubbles'
  | 'leaves'
  | 'stripes'
  | 'petals'
  | 'stars'
  | 'confetti'
  | 'mandala'
  | 'steam'
  | 'snow'
  | 'sparkles';

/** A hint for how audio visualizers should draw in this theme. */
export type ThemeViz =
  'bars' | 'mirror' | 'wave' | 'radial' | 'blocks' | 'dots' | 'line' | 'sketch';

/** A built-in font key (see `themeFonts`) or your own font. */
export type ThemeFontRef = ThemeFontKey | ThemeFont;

/** Colours as `#rrggbb`. Everything else is derived from these. */
export interface ThemePalette {
  /** Page background (top of the gradient). */
  bg: string;
  /** Page background (bottom of the gradient). */
  bg2: string;
  /** Cards and inputs. */
  surface: string;
  text: string;
  /** Secondary text. Pushed darker/lighter automatically if it's too faint. */
  muted: string;
  /** The main brand colour: solid buttons, selections, focus. */
  accent: string;
  /** Text on top of `accent`. */
  onAccent: string;
  /** Optional second accent (used by the `pop` surface's shadow). */
  accent2?: string;
  /** Side navigation gradient [top, bottom]. */
  sidebar: readonly [string, string];
  sidebarText: string;
  /** Banner / hero gradient [start, end]. */
  hero: readonly [string, string];
  heroText: string;
  /** Four chart / stat colours. */
  stats: readonly [string, string, string, string];
  /** Promo panel gradient [top, bottom]. */
  promo: readonly [string, string];
  promoText: string;
}

export interface ThemeDefinition {
  /** Unique, URL-safe id, e.g. `'midnight-aurora'`. */
  id: string;
  /** Display name. */
  name: string;
  /** One line shown in the picker. */
  description: string;
  mode: ThemeMode;
  surface: ThemeSurface;
  shape: ThemeShape;
  layout: ThemeLayout;
  decor: ThemeDecor;
  viz: ThemeViz;
  font: { display: ThemeFontRef; body: ThemeFontRef };
  /** Uppercase display text and buttons. */
  caps?: boolean;
  colors: ThemePalette;
  /**
   * Hand-tuned overrides for derived theme variables, without the
   * `--engen-theme-` prefix, e.g. `{ 'hero-bg': 'linear-gradient(...)' }`.
   */
  vars?: Readonly<Record<string, string>>;
}

/** The result of `buildTheme`: everything needed to put a theme on the page. */
export interface BuiltTheme {
  id: string;
  /** CSS custom properties (`--engen-*`) and their values. */
  vars: Record<string, string>;
  /** `data-*` attributes (without the prefix) for structural styles. */
  attrs: Record<string, string>;
  /** Google Fonts stylesheet URL for the theme's fonts, or null. */
  fontHref: string | null;
  /** A colour for `<meta name="theme-color">`. */
  themeColor: string;
}
