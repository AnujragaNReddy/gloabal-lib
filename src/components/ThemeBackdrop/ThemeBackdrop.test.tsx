import { render } from '@testing-library/react';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import { ThemeProvider } from '../ThemeProvider';
import { ThemeBackdrop } from './ThemeBackdrop';

beforeAll(() => {
  // jsdom has no canvas: a stub context is enough to run a frame.
  const ctx = new Proxy({}, { get: () => vi.fn(() => ({ addColorStop: vi.fn() })) });
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => ctx as never);
});

describe('ThemeBackdrop', () => {
  it('renders nothing for themes without a moving background', () => {
    const { container } = render(
      <ThemeProvider defaultTheme="mono-minimal">
        <ThemeBackdrop />
      </ThemeProvider>,
    );
    expect(container.querySelector('[data-effect]')).toBeNull();
  });

  it("draws the current theme's effect", () => {
    const { container } = render(
      <ThemeProvider defaultTheme="arctic-frost">
        <ThemeBackdrop />
      </ThemeProvider>,
    );
    const layer = container.querySelector('[data-effect]');
    expect(layer).toHaveAttribute('data-effect', 'snow');
    expect(layer).toHaveAttribute('aria-hidden', 'true');
    expect(layer?.querySelector('canvas')).not.toBeNull();
  });

  it('accepts an explicit effect, colours and position without a provider', () => {
    const { container } = render(
      <ThemeBackdrop
        effect="aurora"
        colors={['#f00', '#0f0', '#00f']}
        position="absolute"
        zIndex={-1}
      />,
    );
    const layer = container.querySelector('[data-effect="aurora"]') as HTMLElement;
    expect(layer.children).toHaveLength(3);
    expect(layer.style.position).toBe('absolute');
    expect(layer.style.getPropertyValue('--engen-backdrop-a')).toBe('#f00');
  });

  it('adds CRT overlays for the scanlines effect', () => {
    const { container } = render(<ThemeBackdrop effect="scanlines" />);
    expect(container.querySelectorAll('[aria-hidden="true"]').length).toBe(3);
  });
});
