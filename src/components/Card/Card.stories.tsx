import type { Meta, StoryObj } from '@storybook/react';

import { Card } from './Card';

const meta = {
  title: 'Components/Card',
  component: Card,
  tags: ['autodocs'],
  args: { children: 'A themed card', padding: 'md', tone: 'surface' },
  argTypes: {
    tone: {
      control: 'select',
      options: [
        'surface',
        'strong',
        'hero',
        'promo',
        'sidebar',
        'accent',
        'stat1',
        'stat2',
        'stat3',
        'stat4',
      ],
    },
    padding: { control: 'inline-radio', options: ['none', 'sm', 'md', 'lg'] },
  },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Surface: Story = {};
export const Hero: Story = { args: { tone: 'hero', padding: 'lg' } };
export const Interactive: Story = { args: { interactive: true, children: 'Hover me' } };
