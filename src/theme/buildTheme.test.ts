import { describe, expect, it } from 'vitest';

import { buildTheme, checkThemeContrast, themeFontHref, themeVar } from './buildTheme';
import { contrast } from './color';
import { getThemePreset, themePresets } from './presets';
import type { ThemeDefinition } from './types';

describe('themePresets', () => {
  it('has 20 themes with unique ids', () => {
    expect(themePresets).toHaveLength(20);
    expect(new Set(themePresets.map((t) => t.id)).size).toBe(20);
  });

  it.each(themePresets.map((t) => [t.id, t] as const))(
    '%s passes WCAG AA contrast',
    (_id, theme) => {
      expect(checkThemeContrast(theme)).toEqual([]);
    },
  );

  it('finds a preset by id', () => {
    expect(getThemePreset('neon-sunset')?.name).toBe('Neon Sunset');
    expect(getThemePreset('nope')).toBeUndefined();
  });
});

describe('buildTheme', () => {
  const theme = getThemePreset('brutal-pop') as ThemeDefinition;
  const built = buildTheme(theme);

  it('emits theme variables and component tokens', () => {
    expect(built.vars[themeVar('accent')]).toBe(theme.colors.accent);
    expect(built.vars['--engen-button-solid-bg']).toBe(theme.colors.accent);
    expect(built.vars['--engen-button-solid-fg']).toBe(theme.colors.onAccent);
    expect(built.vars['--engen-color-text']).toBe(theme.colors.text);
    // brutal: hard shadows and square corners
    expect(built.vars['--engen-button-shadow']).toMatch(/3px 3px 0/);
    expect(built.vars['--engen-button-radius']).toBe('0px');
  });

  it('sets structural attributes, including the dark-mode switch', () => {
    expect(built.attrs).toMatchObject({
      'engen-theme': 'brutal-pop',
      'engen-surface': 'brutal',
      'engen-mode': 'light',
      theme: 'light',
    });
    expect(buildTheme(getThemePreset('midnight-aurora') as ThemeDefinition).attrs.theme).toBe(
      'dark',
    );
  });

  it('keeps secondary text readable even from a faint palette colour', () => {
    const faint: ThemeDefinition = { ...theme, colors: { ...theme.colors, muted: '#f0f0f0' } };
    const v = buildTheme(faint).vars[themeVar('text-muted')] ?? '';
    expect(contrast(v, faint.colors.surface)).toBeGreaterThanOrEqual(4.5);
  });

  it('applies hand-tuned overrides last', () => {
    const custom: ThemeDefinition = { ...theme, vars: { 'hero-bg': 'red' } };
    expect(buildTheme(custom).vars[themeVar('hero-bg')]).toBe('red');
  });

  it('builds a Google Fonts URL from built-in and custom fonts', () => {
    expect(themeFontHref(theme)).toMatch(
      /^https:\/\/fonts\.googleapis\.com\/css2\?family=Archivo\+Black&family=Archivo:/,
    );
    const selfHosted: ThemeDefinition = {
      ...theme,
      font: { display: { family: 'My Font' }, body: { family: 'My Font' } },
    };
    expect(themeFontHref(selfHosted)).toBeNull();
    expect(buildTheme(selfHosted).vars[themeVar('font-body')]).toMatch(/^'My Font'/);
  });
});
