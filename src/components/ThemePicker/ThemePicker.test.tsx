import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { themePresets } from '../../theme/presets';
import { ThemeProvider } from '../ThemeProvider';
import { ThemePicker } from './ThemePicker';

describe('ThemePicker', () => {
  it('shows every theme and marks the current one', () => {
    render(
      <ThemeProvider defaultTheme="sakura-bloom">
        <ThemePicker previewFonts={false} />
      </ThemeProvider>,
    );
    const group = screen.getByRole('group', { name: 'Theme' });
    expect(group.querySelectorAll('button')).toHaveLength(20);
    expect(screen.getByRole('button', { name: /Sakura Bloom/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('button', { name: /Arctic Frost/ })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  it('switches the surrounding provider on click', async () => {
    render(
      <ThemeProvider defaultTheme="slate-breeze" loadFonts={false}>
        <ThemePicker previewFonts={false} />
      </ThemeProvider>,
    );
    await userEvent.click(screen.getByRole('button', { name: /Royal Bollywood/ }));
    await waitFor(() =>
      expect(document.documentElement.dataset.engenTheme).toBe('royal-bollywood'),
    );
    expect(screen.getByRole('button', { name: /Royal Bollywood/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('works standalone with value + onChange', async () => {
    const onChange = vi.fn();
    render(
      <ThemePicker
        themes={themePresets.slice(0, 3)}
        value="lavender-dream"
        onChange={onChange}
        compact
        previewFonts={false}
        aria-label="Look"
      />,
    );
    expect(screen.getByRole('group', { name: 'Look' }).querySelectorAll('button')).toHaveLength(3);
    // Compact cards hide descriptions.
    expect(screen.queryByText('Pastel lavender, soft sparkles')).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: /Midnight Aurora/ }));
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'midnight-aurora' }),
      expect.anything(),
    );
  });

  it('loads subset preview fonts once', () => {
    render(<ThemePicker />);
    const link = document.getElementById('engen-theme-picker-fonts');
    expect(link?.getAttribute('href')).toMatch(/fonts\.googleapis\.com.*&text=/);
  });
});
