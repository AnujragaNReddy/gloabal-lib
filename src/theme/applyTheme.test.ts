import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  applyTheme,
  clearTheme,
  readSavedThemeId,
  saveThemeCache,
  spreadTheme,
  themeInitScript,
} from './applyTheme';
import { buildTheme } from './buildTheme';
import { getThemePreset } from './presets';
import type { ThemeDefinition } from './types';

const aurora = buildTheme(getThemePreset('midnight-aurora') as ThemeDefinition);
const clay = buildTheme(getThemePreset('soft-clay') as ThemeDefinition);
const root = document.documentElement;

afterEach(() => {
  clearTheme();
  localStorage.clear();
  document.head.innerHTML = '';
});

describe('applyTheme', () => {
  it('puts variables, attributes and the font link on <html>', () => {
    applyTheme(aurora);
    expect(root.style.getPropertyValue('--engen-theme-accent')).toBe('#5eead4');
    expect(root.dataset.engenTheme).toBe('midnight-aurora');
    expect(root.dataset.theme).toBe('dark');
    expect(root.hasAttribute('data-engen-global')).toBe(true);
    expect(document.getElementById('engen-theme-font')?.getAttribute('href')).toBe(aurora.fontHref);
  });

  it('removes variables only the previous theme set', () => {
    applyTheme(clay);
    expect(root.style.getPropertyValue('--engen-theme-shadow-inset')).toMatch(/inset/);
    applyTheme(aurora);
    expect(root.style.getPropertyValue('--engen-theme-shadow-inset')).toBe('none');
  });

  it('can skip fonts and page styles, and target any element', () => {
    const el = document.createElement('div');
    applyTheme(aurora, { target: el, loadFonts: false, globalStyles: false });
    expect(el.dataset.engenSurface).toBe('glass');
    expect(el.hasAttribute('data-engen-global')).toBe(false);
    expect(document.getElementById('engen-theme-font')).toBeNull();
  });

  it('clearTheme removes everything it set', () => {
    applyTheme(aurora);
    clearTheme();
    expect(root.style.getPropertyValue('--engen-theme-accent')).toBe('');
    expect(root.dataset.engenTheme).toBeUndefined();
    expect(root.dataset.theme).toBeUndefined();
  });
});

describe('spreadTheme', () => {
  it('applies at once when there is no animation', async () => {
    const apply = vi.fn();
    await spreadTheme(apply, { transition: 'none' });
    expect(apply).toHaveBeenCalledOnce();
  });

  it('still applies in browsers without View Transitions or WAAPI (jsdom)', async () => {
    const apply = vi.fn();
    await spreadTheme(apply, { origin: { x: 10, y: 10 } });
    expect(apply).toHaveBeenCalledOnce();
    expect(document.querySelector('.engen-theme-wave')).toBeNull();
  });

  it('uses the View Transitions API when available', async () => {
    const startViewTransition = vi.fn((cb: () => void) => {
      cb();
      return { finished: Promise.resolve() };
    });
    Object.assign(document, { startViewTransition });
    const apply = vi.fn();
    await spreadTheme(apply, { origin: { x: 5, y: 5 }, duration: 2800 });
    expect(startViewTransition).toHaveBeenCalledOnce();
    expect(apply).toHaveBeenCalledOnce();
    expect(root.style.getPropertyValue('--engen-vt-dur')).toBe('2800ms');
    expect(root.classList.contains('engen-theme-spreading')).toBe(false);
    delete (document as { startViewTransition?: unknown }).startViewTransition;
  });
});

describe('persistence', () => {
  it('saves the theme and the init script paints it before the app loads', () => {
    saveThemeCache('test.theme', aurora);
    expect(readSavedThemeId('test.theme')).toBe('midnight-aurora');
    new Function(themeInitScript('test.theme'))();
    expect(root.style.getPropertyValue('--engen-theme-accent')).toBe('#5eead4');
    expect(root.dataset.engenTheme).toBe('midnight-aurora');
  });

  it('ignores missing or broken storage', () => {
    localStorage.setItem('bad', '{oops');
    expect(readSavedThemeId('bad')).toBeNull();
    expect(readSavedThemeId('missing')).toBeNull();
    expect(() => new Function(themeInitScript('bad'))()).not.toThrow();
  });
});
