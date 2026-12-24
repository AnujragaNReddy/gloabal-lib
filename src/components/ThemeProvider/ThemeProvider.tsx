import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { flushSync } from 'react-dom';

import { useIsomorphicLayoutEffect } from '../../hooks/useIsomorphicLayoutEffect';
import { cn } from '../../utils/cn';
import {
  applyTheme,
  clearTheme,
  loadThemeFonts,
  readSavedThemeId,
  saveThemeCache,
  spreadTheme,
} from '../../theme/applyTheme';
import type { ThemeTransition } from '../../theme/applyTheme';
import { buildTheme } from '../../theme/buildTheme';
import { themePresets } from '../../theme/presets';
import type { BuiltTheme, ThemeDefinition } from '../../theme/types';
import styles from './ThemeProvider.module.css';

/** Where a switch animation starts: a point, an element, or a click event. */
export type ThemeOrigin =
  | { x: number; y: number }
  | Element
  | { clientX: number; clientY: number; currentTarget?: EventTarget | null };

export interface SetThemeOptions {
  /** Where the spread starts (e.g. pass the click event). @default the centre */
  origin?: ThemeOrigin;
  /** Override the provider's transition for this switch. */
  transition?: ThemeTransition;
}

export interface ThemeContextValue {
  /** The theme currently on screen. */
  theme: ThemeDefinition;
  /** Its CSS variables and attributes. */
  built: BuiltTheme;
  /** Every theme on offer (the `themes` prop). */
  themes: readonly ThemeDefinition[];
  /** Switch theme by id or definition, with the provider's animation. */
  setTheme: (theme: string | ThemeDefinition, options?: SetThemeOptions) => void;
  /** True while a switch animation runs. */
  isTransitioning: boolean;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export interface ThemeProviderProps {
  children?: ReactNode;
  /** Themes to choose from. @default the 20 built-in `themePresets` */
  themes?: readonly ThemeDefinition[];
  /** Controlled: the theme id (or definition) to show. Pair with `onThemeChange`. */
  theme?: string | ThemeDefinition;
  /** Uncontrolled: the starting theme. @default the saved theme, else the first in `themes` */
  defaultTheme?: string | ThemeDefinition;
  /** Called when `setTheme` (or a `ThemePicker`) asks for a new theme. */
  onThemeChange?: (theme: ThemeDefinition) => void;
  /** How a switch animates. @default 'spread' */
  transition?: ThemeTransition;
  /** Switch animation length in ms (e.g. 2800 for slow motion). @default 1100 */
  transitionDuration?: number;
  /**
   * Remember the chosen theme in localStorage under this key. Pair it with
   * `themeInitScript(key)` in `<head>` to paint it before the app loads.
   */
  storageKey?: string;
  /**
   * `document` themes the whole page (`<html>`); `element` themes only the
   * children, inside a wrapper `<div>` (no switch animation).
   * @default 'document'
   */
  scope?: 'document' | 'element';
  /** Load the themes' fonts from Google Fonts. Turn off to self-host. @default true */
  loadFonts?: boolean;
  /**
   * Also style the page: background, text colour, body font, display font on
   * headings. Off = only CSS variables (and component tokens). @default true
   */
  globalStyles?: boolean;
  /** Wrapper class (scope `element` only). */
  className?: string;
  /** Wrapper style (scope `element` only). */
  style?: CSSProperties;
}

function resolve(
  value: string | ThemeDefinition | undefined | null,
  themes: readonly ThemeDefinition[],
): ThemeDefinition | undefined {
  if (!value) return undefined;
  if (typeof value !== 'string') return value;
  return themes.find((t) => t.id === value);
}

function originPoint(origin: ThemeOrigin | undefined): { x: number; y: number } | undefined {
  if (!origin) return undefined;
  if ('x' in origin && 'y' in origin && typeof origin.x === 'number') return origin;
  if ('clientX' in origin) {
    // Keyboard "clicks" have no pointer position: use the element's centre.
    if (origin.clientX || origin.clientY) return { x: origin.clientX, y: origin.clientY };
    const el = origin.currentTarget;
    if (el instanceof Element) return originPoint(el);
    return undefined;
  }
  if (origin instanceof Element) {
    const r = origin.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  return undefined;
}

/**
 * Puts a theme on the page (or on its children) and lets anything below
 * switch it with `useTheme().setTheme` or a `<ThemePicker>`. Every library
 * component follows the theme through its CSS tokens.
 */
export function ThemeProvider({
  children,
  themes = themePresets,
  theme: controlled,
  defaultTheme,
  onThemeChange,
  transition = 'spread',
  transitionDuration = 1100,
  storageKey,
  scope = 'document',
  loadFonts = true,
  globalStyles = true,
  className,
  style,
}: ThemeProviderProps) {
  const fallback = themes[0];
  if (!fallback) throw new Error('ThemeProvider: `themes` must not be empty');

  const [internal, setInternal] = useState<ThemeDefinition>(
    () =>
      resolve(
        storageKey && typeof window !== 'undefined' ? readSavedThemeId(storageKey) : null,
        themes,
      ) ??
      resolve(defaultTheme, themes) ??
      fallback,
  );
  const requested = resolve(controlled, themes) ?? (controlled ? fallback : internal);
  // What is on screen; trails `requested` while an animation runs.
  const [shown, setShown] = useState<ThemeDefinition>(requested);
  const [isTransitioning, setTransitioning] = useState(false);
  const pending = useRef<SetThemeOptions>({});
  const doc = scope === 'document';

  const built = useMemo(() => buildTheme(shown), [shown]);

  // First paint: apply at once, before the browser paints.
  useIsomorphicLayoutEffect(() => {
    if (!doc) return undefined;
    applyTheme(buildTheme(shown), { loadFonts, globalStyles });
    return () => clearTheme();
    // Only on mount/unmount and when page-level options change; theme
    // switches go through the animated effect below.
  }, [doc, loadFonts, globalStyles]);

  // A new theme was asked for: animate to it.
  useEffect(() => {
    if (requested.id === shown.id && requested === shown) return;
    const next = requested;
    const nextBuilt = buildTheme(next);
    const opts = pending.current;
    pending.current = {};
    if (!doc) {
      setShown(next);
      return;
    }
    let cancelled = false;
    const run = async () => {
      setTransitioning(true);
      // Never switch synchronously inside this effect (flushSync below).
      await Promise.resolve();
      if (loadFonts) await loadThemeFonts(next, nextBuilt);
      if (cancelled) return;
      await spreadTheme(
        () => {
          applyTheme(nextBuilt, { loadFonts, globalStyles });
          // The new snapshot must already show the new React state too.
          flushSync(() => setShown(next));
        },
        {
          origin: originPoint(opts.origin),
          duration: transitionDuration,
          transition: opts.transition ?? transition,
          waveColor: nextBuilt.vars['--engen-theme-bg'],
        },
      );
      if (!cancelled) setTransitioning(false);
    };
    void run();
    return () => {
      cancelled = true;
    };
    // `shown` is deliberately left out: it changes as a result of this effect.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requested, doc]);

  // Remember the choice.
  useEffect(() => {
    if (storageKey) saveThemeCache(storageKey, built, globalStyles);
  }, [storageKey, built, globalStyles]);

  const setTheme = useCallback(
    (value: string | ThemeDefinition, options: SetThemeOptions = {}) => {
      const next = resolve(value, themes);
      if (!next) {
        console.warn(`ThemeProvider: no theme "${String(value)}" in \`themes\``);
        return;
      }
      pending.current = options;
      onThemeChange?.(next);
      if (controlled === undefined) setInternal(next);
    },
    [themes, onThemeChange, controlled],
  );

  const value = useMemo<ThemeContextValue>(
    () => ({ theme: shown, built, themes, setTheme, isTransitioning }),
    [shown, built, themes, setTheme, isTransitioning],
  );

  if (doc) return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;

  const dataAttrs = Object.fromEntries(
    Object.entries(built.attrs).map(([k, v]) => [`data-${k}`, v]),
  );
  return (
    <ThemeContext.Provider value={value}>
      <div
        className={cn(styles.scope, className)}
        style={{ ...(built.vars as CSSProperties), colorScheme: shown.mode, ...style }}
        {...dataAttrs}
      >
        {children}
      </div>
    </ThemeContext.Provider>
  );
}

/** The current theme and `setTheme`. Must be used inside a `ThemeProvider`. */
export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within a ThemeProvider');
  return ctx;
}

/** Like `useTheme`, but returns null outside a `ThemeProvider`. */
export function useOptionalTheme(): ThemeContextValue | null {
  return useContext(ThemeContext);
}
