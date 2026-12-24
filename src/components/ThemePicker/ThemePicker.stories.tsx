import type { Meta, StoryObj } from '@storybook/react';

import { ThemeProvider } from '../ThemeProvider';
import { ThemePicker } from './ThemePicker';

const meta = {
  title: 'Theming/ThemePicker',
  component: ThemePicker,
  tags: ['autodocs'],
  decorators: [(Story) => <ThemeProvider>{Story()}</ThemeProvider>],
} satisfies Meta<typeof ThemePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Compact: Story = { args: { compact: true } };
