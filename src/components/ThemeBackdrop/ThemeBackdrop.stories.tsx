import type { Meta, StoryObj } from '@storybook/react';

import { ThemeBackdrop } from './ThemeBackdrop';

const effects = [
  'aurora',
  'synthgrid',
  'scanlines',
  'matrix',
  'vinyl',
  'bubbles',
  'leaves',
  'stripes',
  'petals',
  'stars',
  'confetti',
  'mandala',
  'steam',
  'snow',
  'sparkles',
] as const;

const meta = {
  title: 'Theming/ThemeBackdrop',
  component: ThemeBackdrop,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  args: { effect: 'aurora', position: 'absolute' },
  argTypes: { effect: { control: 'select', options: effects } },
  decorators: [
    (Story) => (
      <div style={{ position: 'relative', height: 420, background: '#0b1020', overflow: 'hidden' }}>
        {Story()}
      </div>
    ),
  ],
} satisfies Meta<typeof ThemeBackdrop>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Aurora: Story = {};
export const Starfield: Story = { args: { effect: 'stars' } };
export const CodeRain: Story = {
  args: { effect: 'matrix', colors: ['#39ff6a', '#2ee6d6', '#e6e14a'] },
};
/** `getEnergy` drives the motion — here a fake 120 bpm pulse. */
export const ReactsToEnergy: Story = {
  args: {
    effect: 'confetti',
    getEnergy: () => Math.max(0, Math.sin((performance.now() / 500) * Math.PI)) ** 4,
  },
};
