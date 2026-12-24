import { useEffect, useMemo } from 'react';
import type { CSSProperties, MouseEvent } from 'react';

import { CheckIcon } from '../internal/icons';
import { cn } from '../../utils/cn';
import { buildTheme, resolveFont } from '../../theme/buildTheme';
import { themePresets } from '../../theme/presets';
import type { ThemeDecor, ThemeDefinition } from '../../theme/types';
import { useOptionalTheme } from '../ThemeProvider/ThemeProvider';
import styles from './ThemePicker.module.css';

const DECOR_LABEL: Record<ThemeDecor, string> = {
  none: 'Clean',
  aurora: 'Aurora',
  synthgrid: 'Synth grid',
  scanlines: 'CRT scanlines',
  matrix: 'Code rain',
  vinyl: 'Spinning vinyl',
  ruled: 'Ruled paper',
  halftone: 'Halftone',
  bubbles: 'Bubbles',
  leaves: 'Falling leaves',
  stripes: 'Groovy stripes',
  petals: 'Petals',
  stars: 'Starfield',
  confetti: 'Confetti',
  mandala: 'Mandala',
  steam: 'Steam',
  snow: 'Snowfall',
  sparkles: 'Sparkles',
};

const EQ = [0.5, 0.9, 0.65, 1, 0.4, 0.75, 0.55];
const PREVIEW_FONT_ID = 'engen-theme-picker-fonts';

/** One small stylesheet with each theme's display face, subset to its name. */
function usePreviewFonts(themes: readonly ThemeDefinition[], enabled: boolean) {
  useEffect(() => {
    if (!enabled || typeof document === 'undefined') return;
    const families = [
      ...new Set(
        themes
          .map((t) => resolveFont(t.font.display).google?.split(':')[0])
          .filter((g): g is string => Boolean(g)),
      ),
    ];
    if (!families.length) return;
    const text = encodeURIComponent(
      [...new Set(themes.map((t) => t.name).join('') + 'Aa')].join(''),
    );
    const href = `https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&')}&text=${text}&display=swap`;
    let link = document.getElementById(PREVIEW_FONT_ID) as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement('link');
      link.id = PREVIEW_FONT_ID;
      link.rel = 'stylesheet';
      document.head.appendChild(link);
    }
    if (link.getAttribute('href') !== href) link.setAttribute('href', href);
  }, [themes, enabled]);
}

export interface ThemePickerProps {
  /** Themes to show. @default the provider's `themes`, else the 20 built-ins */
  themes?: readonly ThemeDefinition[];
  /** Selected theme id. @default the provider's current theme */
  value?: string;
  /**
   * Called with the picked theme and the click event. Without it, the picker
   * switches the surrounding `ThemeProvider` (spreading from the click).
   */
  onChange?: (theme: ThemeDefinition, event: MouseEvent<HTMLButtonElement>) => void;
  /** Smaller cards with just the name. @default false */
  compact?: boolean;
  /** Show each theme's description and tags. @default !compact */
  showDescription?: boolean;
  /** Load the display fonts (subset) for the card names. @default true */
  previewFonts?: boolean;
  /** Minimum card width in px; the grid fits as many columns as it can. */
  minItemWidth?: number;
  /** Accessible name of the group. @default 'Theme' */
  'aria-label'?: string;
  className?: string;
  style?: CSSProperties;
}

/**
 * A grid of theme cards, each drawn in its own theme (colours, fonts,
 * corners, card style). Inside a `ThemeProvider` it just works; or control it
 * with `value` + `onChange`.
 */
export function ThemePicker({
  themes: themesProp,
  value,
  onChange,
  compact = false,
  showDescription = !compact,
  previewFonts = true,
  minItemWidth,
  'aria-label': ariaLabel = 'Theme',
  className,
  style,
}: ThemePickerProps) {
  const ctx = useOptionalTheme();
  const themes = themesProp ?? ctx?.themes ?? themePresets;
  const selectedId = value ?? ctx?.theme.id;
  usePreviewFonts(themes, previewFonts);
  const cards = useMemo(() => themes.map((t) => ({ t, vars: buildTheme(t).vars })), [themes]);

  function pick(event: MouseEvent<HTMLButtonElement>, theme: ThemeDefinition) {
    if (onChange) onChange(theme, event);
    else if (ctx && theme.id !== selectedId) ctx.setTheme(theme, { origin: event });
  }

  const gridStyle = minItemWidth
    ? ({ '--engen-picker-min': `${minItemWidth}px`, ...style } as CSSProperties)
    : style;

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cn(styles.picker, compact && styles.compact, className)}
      style={gridStyle}
    >
      {cards.map(({ t, vars }) => {
        const selected = t.id === selectedId;
        return (
          <button
            key={t.id}
            type="button"
            aria-pressed={selected}
            className={cn(styles.item, selected && styles.selected)}
            onClick={(e) => pick(e, t)}
            title={`${t.name}: ${t.description}`}
          >
            <span className={styles.swatch} style={vars as CSSProperties} data-surface={t.surface}>
              <span className={styles.preview} aria-hidden="true">
                <span className={styles.side}>
                  <span className={styles.avatar} />
                  <i />
                  <i className={styles.on} />
                  <i />
                </span>
                <span className={styles.main}>
                  <span className={styles.hero}>
                    <b>Aa</b>
                    <em />
                  </span>
                  <span className={styles.cards}>
                    <span className={styles.card} />
                    <span className={styles.card} />
                  </span>
                  <span className={styles.eq} data-viz={t.viz}>
                    {EQ.map((h, i) => (
                      <i key={i} style={{ '--h': h, '--d': `${i * 0.11}s` } as CSSProperties} />
                    ))}
                  </span>
                </span>
              </span>
              <span className={styles.meta}>
                <strong>{t.name}</strong>
                {showDescription && <small>{t.description}</small>}
                {showDescription && (
                  <span className={styles.tag}>
                    {DECOR_LABEL[t.decor] ?? t.decor} · {t.mode}
                  </span>
                )}
              </span>
            </span>
            {selected && (
              <span className={styles.check} aria-hidden="true">
                <CheckIcon />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
