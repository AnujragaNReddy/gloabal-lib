import { resolveFont } from './buildTheme';
import type { BuiltTheme, ThemeDefinition } from './types';

// Putting a built theme on the page: CSS variables and data-* attributes on
// <html> (or any element), the theme's web fonts, <meta name="theme-color">,
// and the "spreading" switch animation.

const applied = new WeakMap<HTMLElement, string[]>();
const FONT_LINK_ID = 'engen-theme-font';

export interface ApplyThemeOptions {
  /** Element to put the theme on. @default document.documentElement */
  target?: HTMLElement;
  /** Add a Google Fonts <link> for the theme's fonts. @default true */
  loadFonts?: boolean;
  /**
   * Also style the page itself (background, text colour, body font,
   * display font on headings) — see styles/theme.css. @default true
   */
  globalStyles?: boolean;
}

function ensureFontLink(href: string): void {
  let link = document.getElementById(FONT_LINK_ID) as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.id = FONT_LINK_ID;
    link.rel = 'stylesheet';
    document.head.appendChild(link);
  }
  if (link.getAttribute('href') !== href) link.setAttribute('href', href);
}

/** Puts a built theme on an element (default `<html>`). Synchronous. */
export function applyTheme(built: BuiltTheme, options: ApplyThemeOptions = {}): void {
  if (typeof document === 'undefined') return;
  const { target = document.documentElement, loadFonts = true, globalStyles = true } = options;
  const keys = Object.keys(built.vars);
  // Drop variables only the previous theme set.
  for (const k of applied.get(target) ?? []) if (!(k in built.vars)) target.style.removeProperty(k);
  for (const k of keys) target.style.setProperty(k, built.vars[k] ?? '');
  applied.set(target, keys);
  for (const [k, v] of Object.entries(built.attrs)) target.setAttribute(`data-${k}`, v);
  if (globalStyles) target.setAttribute('data-engen-global', '');
  else target.removeAttribute('data-engen-global');
  target.style.colorScheme = built.attrs['engen-mode'] ?? 'light';

  if (target === document.documentElement) {
    if (loadFonts && built.fontHref) ensureFontLink(built.fontHref);
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (meta) meta.content = built.themeColor;
  }
}

/** Removes everything `applyTheme` put on the element. */
export function clearTheme(target?: HTMLElement): void {
  if (typeof document === 'undefined') return;
  const el = target ?? document.documentElement;
  for (const k of applied.get(el) ?? []) el.style.removeProperty(k);
  applied.delete(el);
  for (const a of [...el.attributes]) {
    if (a.name.startsWith('data-engen-')) el.removeAttribute(a.name);
  }
  el.removeAttribute('data-theme');
  el.style.removeProperty('color-scheme');
}

/**
 * Starts loading a theme's fonts and waits for them, at most `timeout` ms,
 * so a switch doesn't reflow halfway through its animation.
 */
export async function loadThemeFonts(
  theme: ThemeDefinition,
  built: BuiltTheme,
  timeout = 900,
): Promise<void> {
  if (typeof document === 'undefined' || !built.fontHref) return;
  ensureFontLink(built.fontHref);
  if (!document.fonts?.load) return;
  const families = [
    ...new Set([theme.font.display, theme.font.body].map((f) => resolveFont(f).family)),
  ];
  const wait = Promise.all(
    families.map((f) => document.fonts.load(`700 24px "${f}"`).catch(() => null)),
  );
  await Promise.race([wait, new Promise((r) => setTimeout(r, timeout))]);
}

export const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' &&
  Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

export type ThemeTransition = 'spread' | 'fade' | 'none';

export interface SpreadOptions {
  /** Where the new theme grows from, in viewport px. @default the centre */
  origin?: { x: number; y: number };
  /** Total duration in ms. @default 1100 */
  duration?: number;
  /** `spread` grows a circle from `origin`; `fade` cross-fades. @default 'spread' */
  transition?: ThemeTransition;
  /** Background for the fallback wave (browsers without View Transitions). */
  waveColor?: string;
}

/**
 * Runs `apply` — which must switch the page to the new theme synchronously —
 * inside an animated reveal. With the View Transitions API the browser
 * snapshots the old page and the new one is revealed through a soft-edged
 * circle growing from `origin`; other browsers get a colour wave. Reduced
 * motion, `transition: 'none'` or no DOM: `apply` runs at once.
 */
export async function spreadTheme(apply: () => void, options: SpreadOptions = {}): Promise<void> {
  const { duration = 1100, transition = 'spread', waveColor } = options;
  if (typeof document === 'undefined' || transition === 'none' || prefersReducedMotion()) {
    apply();
    return;
  }
  const root = document.documentElement;
  const x = options.origin?.x ?? window.innerWidth / 2;
  const y = options.origin?.y ?? window.innerHeight / 2;
  const maxR = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  root.style.setProperty('--engen-vt-x', `${x}px`);
  root.style.setProperty('--engen-vt-y', `${y}px`);
  root.style.setProperty('--engen-vt-max', `${Math.ceil(maxR + 160)}px`);
  root.style.setProperty('--engen-vt-dur', `${duration}ms`);

  const doc = document as Document & {
    startViewTransition?: (cb: () => void) => { finished: Promise<void> };
  };
  if (doc.startViewTransition) {
    const cls = transition === 'fade' ? 'engen-theme-fading' : 'engen-theme-spreading';
    root.classList.add(cls);
    const vt = doc.startViewTransition(apply);
    await vt.finished.catch(() => undefined);
    root.classList.remove(cls);
    return;
  }

  // Fallback: a wave of the new background grows (or fades in), the theme
  // switches underneath it, then the wave fades away.
  const wave = document.createElement('div');
  wave.className = 'engen-theme-wave';
  wave.style.background = waveColor ?? 'transparent';
  document.body.appendChild(wave);
  if (typeof wave.animate !== 'function') {
    wave.remove();
    apply();
    return;
  }
  const grow =
    transition === 'fade'
      ? wave.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: duration * 0.5,
          fill: 'forwards',
        })
      : wave.animate(
          [
            { clipPath: `circle(0px at ${x}px ${y}px)` },
            { clipPath: `circle(${maxR + 160}px at ${x}px ${y}px)` },
          ],
          { duration: duration * 0.75, easing: 'cubic-bezier(.55,.06,.3,1)', fill: 'forwards' },
        );
  await grow.finished.catch(() => undefined);
  apply();
  await wave
    .animate([{ opacity: 1 }, { opacity: 0 }], { duration: duration * 0.3, fill: 'forwards' })
    .finished.catch(() => undefined);
  wave.remove();
}

// ── persistence and no-flash first paint ─────────────────────────────────

interface ThemeCache {
  id: string;
  vars: Record<string, string>;
  attrs: Record<string, string>;
  fontHref: string | null;
  global: boolean;
}

export function saveThemeCache(storageKey: string, built: BuiltTheme, globalStyles = true): void {
  try {
    const cache: ThemeCache = {
      id: built.id,
      vars: built.vars,
      attrs: built.attrs,
      fontHref: built.fontHref,
      global: globalStyles,
    };
    localStorage.setItem(storageKey, JSON.stringify(cache));
  } catch {
    /* storage unavailable: the theme still applies, it may flash on next load */
  }
}

/** The theme id saved under `storageKey`, if any. */
export function readSavedThemeId(storageKey: string): string | null {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ThemeCache> | string;
    return typeof parsed === 'string' ? parsed : (parsed.id ?? null);
  } catch {
    return null;
  }
}

/**
 * A tiny inline script that paints the saved theme before your app loads,
 * so a reload never flashes the default theme. Put it in `<head>`:
 *
 * ```html
 * <script>{themeInitScript('my-app.theme')}</script>
 * ```
 */
export function themeInitScript(storageKey: string): string {
  return `(function(){try{var c=JSON.parse(localStorage.getItem(${JSON.stringify(storageKey)}));if(!c||!c.vars)return;var r=document.documentElement;for(var k in c.vars)r.style.setProperty(k,c.vars[k]);for(var a in c.attrs)r.setAttribute('data-'+a,c.attrs[a]);if(c.global)r.setAttribute('data-engen-global','');r.style.colorScheme=c.attrs['engen-mode']||'light';if(c.fontHref){var l=document.createElement('link');l.id='${FONT_LINK_ID}';l.rel='stylesheet';l.href=c.fontHref;document.head.appendChild(l);}}catch(e){}})();`;
}
