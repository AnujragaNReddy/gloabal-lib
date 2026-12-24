import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';

import { Card } from './Card';

describe('Card', () => {
  it('renders a div by default and forwards props', () => {
    render(<Card data-testid="c">Hello</Card>);
    const card = screen.getByTestId('c');
    expect(card.tagName).toBe('DIV');
    expect(card).toHaveTextContent('Hello');
  });

  it('renders the requested element with tone and padding classes', () => {
    const ref = createRef<HTMLElement>();
    render(
      <Card as="section" tone="hero" padding="lg" interactive ref={ref} aria-label="Banner">
        Hi
      </Card>,
    );
    const card = screen.getByRole('region', { name: 'Banner' });
    expect(card.tagName).toBe('SECTION');
    expect(ref.current).toBe(card);
    expect(card.className).toMatch(/hero/);
    expect(card.className).toMatch(/pad-lg/);
    expect(card.className).toMatch(/interactive/);
  });
});
