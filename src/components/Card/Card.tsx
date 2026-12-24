import { forwardRef } from 'react';
import type { HTMLAttributes } from 'react';

import { cn } from '../../utils/cn';
import styles from './Card.module.css';

export type CardTone =
  | 'surface'
  | 'strong'
  | 'hero'
  | 'promo'
  | 'sidebar'
  | 'accent'
  | 'stat1'
  | 'stat2'
  | 'stat3'
  | 'stat4';
export type CardPadding = 'none' | 'sm' | 'md' | 'lg';
export type CardElement = 'div' | 'section' | 'article' | 'aside' | 'li';

export interface CardProps extends HTMLAttributes<HTMLElement> {
  /** HTML element to render. @default 'div' */
  as?: CardElement;
  /**
   * Which theme colours to use: `surface` (default card), `strong` (more
   * opaque), `hero` / `promo` / `sidebar` / `accent` panels, or one of the
   * four stat colours.
   * @default 'surface'
   */
  tone?: CardTone;
  /** Inner spacing. @default 'md' */
  padding?: CardPadding;
  /** Lift on hover (for clickable cards). @default false */
  interactive?: boolean;
}

/**
 * A panel built the way the current theme builds cards: frosted glass,
 * hard brutalist shadow, paper grain, neon glow, clay… Without a theme it
 * is a plain surface card driven by `--engen-card-*` tokens.
 */
export const Card = forwardRef<HTMLElement, CardProps>(function Card(
  { as: Tag = 'div', tone = 'surface', padding = 'md', interactive = false, className, ...rest },
  ref,
) {
  return (
    <Tag
      // The union of element refs is fine at runtime; TS can't narrow `Tag`.
      ref={ref as never}
      className={cn(
        styles.card,
        styles[tone],
        styles[`pad-${padding}`],
        interactive && styles.interactive,
        className,
      )}
      {...rest}
    />
  );
});
