import { act, render, renderHook, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { themePresets } from '../../theme/presets';
import { ThemeProvider, useTheme } from './ThemeProvider';

const root = document.documentElement;
afterEach(() => localStorage.clear());

function Switcher({ to }: { to: string }) {
  const { theme, setTheme } = useTheme();
  return (
    <button type="button" onClick={(e) => setTheme(to, { origin: e })}>
      {theme.id}
    </button>
  );
}

describe('ThemeProvider', () => {
  it('applies the default theme to <html> and clears it on unmount', () => {
    const { unmount } = render(<ThemeProvider defaultTheme="neon-sunset">x</ThemeProvider>);
    expect(root.dataset.engenTheme).toBe('neon-sunset');
    expect(root.style.getPropertyValue('--engen-button-solid-bg')).toBe('#ff3ea5');
    unmount();
    expect(root.dataset.engenTheme).toBeUndefined();
    expect(root.style.getPropertyValue('--engen-button-solid-bg')).toBe('');
  });

  it('starts on the first theme when none is given', () => {
    render(<ThemeProvider>x</ThemeProvider>);
    expect(root.dataset.engenTheme).toBe(themePresets[0].id);
  });

  it('switches theme through useTheme().setTheme', async () => {
    render(
      <ThemeProvider defaultTheme="slate-breeze" loadFonts={false}>
        <Switcher to="hacker-terminal" />
      </ThemeProvider>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'slate-breeze' }));
    await waitFor(() => expect(root.dataset.engenTheme).toBe('hacker-terminal'));
    expect(screen.getByRole('button')).toHaveTextContent('hacker-terminal');
  });

  it('remembers the choice under storageKey and restores it', async () => {
    const { unmount } = render(
      <ThemeProvider storageKey="t.theme" loadFonts={false}>
        <Switcher to="cafe-latte" />
      </ThemeProvider>,
    );
    await userEvent.click(screen.getByRole('button'));
    await waitFor(() => expect(root.dataset.engenTheme).toBe('cafe-latte'));
    unmount();
    render(<ThemeProvider storageKey="t.theme">x</ThemeProvider>);
    expect(root.dataset.engenTheme).toBe('cafe-latte');
  });

  it('in controlled mode only asks, via onThemeChange', async () => {
    const onThemeChange = vi.fn();
    const { rerender } = render(
      <ThemeProvider theme="mono-minimal" onThemeChange={onThemeChange} loadFonts={false}>
        <Switcher to="candy-pop" />
      </ThemeProvider>,
    );
    await userEvent.click(screen.getByRole('button'));
    expect(onThemeChange).toHaveBeenCalledWith(expect.objectContaining({ id: 'candy-pop' }));
    expect(root.dataset.engenTheme).toBe('mono-minimal');
    rerender(
      <ThemeProvider theme="candy-pop" onThemeChange={onThemeChange} loadFonts={false}>
        <Switcher to="candy-pop" />
      </ThemeProvider>,
    );
    await waitFor(() => expect(root.dataset.engenTheme).toBe('candy-pop'));
  });

  it('scope="element" themes only its own wrapper', () => {
    render(
      <ThemeProvider scope="element" defaultTheme="deep-ocean">
        <span>inside</span>
      </ThemeProvider>,
    );
    const wrapper = screen.getByText('inside').parentElement as HTMLElement;
    expect(wrapper.dataset.engenTheme).toBe('deep-ocean');
    expect(wrapper.style.getPropertyValue('--engen-theme-accent')).toBe('#3ad1e6');
    expect(root.dataset.engenTheme).toBeUndefined();
  });

  it('warns and ignores an unknown theme id', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const wrapper = ({ children }: { children: ReactNode }) => (
      <ThemeProvider defaultTheme="notebook">{children}</ThemeProvider>
    );
    const { result } = renderHook(() => useTheme(), { wrapper });
    act(() => result.current.setTheme('does-not-exist'));
    expect(warn).toHaveBeenCalled();
    expect(result.current.theme.id).toBe('notebook');
    warn.mockRestore();
  });

  it('useTheme throws outside a provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => renderHook(() => useTheme())).toThrow(/ThemeProvider/);
    vi.mocked(console.error).mockRestore();
  });
});
