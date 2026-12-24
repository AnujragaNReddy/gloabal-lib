import type { Meta, StoryObj } from '@storybook/react';

import { Button } from '../Button';
import { Card } from '../Card';
import { Input } from '../Input';
import { Select } from '../Select';
import { Tag } from '../Tag';
import { ThemeBackdrop } from '../ThemeBackdrop';
import { ThemePicker } from '../ThemePicker';
import { ThemeProvider, useTheme } from './ThemeProvider';

const meta = {
  title: 'Theming/ThemeProvider',
  component: ThemeProvider,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  args: { transition: 'spread', transitionDuration: 1100 },
  argTypes: {
    transition: { control: 'inline-radio', options: ['spread', 'fade', 'none'] },
    defaultTheme: { control: 'text' },
  },
} satisfies Meta<typeof ThemeProvider>;

export default meta;
type Story = StoryObj<typeof meta>;

function Showcase() {
  const { theme } = useTheme();
  return (
    <div style={{ position: 'relative', padding: 32, display: 'grid', gap: 24 }}>
      <Card tone="hero" padding="lg">
        <h1 style={{ margin: 0 }}>{theme.name}</h1>
        <p style={{ margin: '8px 0 16px' }}>{theme.description}</p>
        <Button size="sm">Play something</Button>
      </Card>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 16,
        }}
      >
        {(['stat1', 'stat2', 'stat3', 'stat4'] as const).map((tone, i) => (
          <Card key={tone} tone={tone}>
            <strong>Stat {i + 1}</strong>
            <p style={{ margin: 0, fontSize: 28, fontWeight: 800 }}>{(i + 1) * 128}</p>
          </Card>
        ))}
      </div>
      <Card>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'flex-end' }}>
          <Input label="Name" placeholder="Your name" />
          <Select
            options={[
              { value: 'a', label: 'Telugu' },
              { value: 'b', label: 'Hindi' },
            ]}
          />
          <Button variant="outlined" size="sm">
            Cancel
          </Button>
          <Tag>Tag</Tag>
          <Tag variant="solid">Solid</Tag>
        </div>
      </Card>
      <Card padding="lg">
        <h2 style={{ marginTop: 0 }}>Pick a theme</h2>
        <ThemePicker />
      </Card>
    </div>
  );
}

/** The whole page themed: pick a card to watch the theme spread from your click. */
export const WholePage: Story = {
  render: (args) => (
    <ThemeProvider {...args}>
      <ThemeBackdrop />
      <Showcase />
    </ThemeProvider>
  ),
};

/** Slow-motion spread (2.8 s). */
export const SlowMotion: Story = { ...WholePage, args: { transitionDuration: 2800 } };

/** `scope="element"`: two themes side by side, the page untouched. */
export const ScopedToElement: Story = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, padding: 16 }}>
      {['neon-sunset', 'cafe-latte'].map((id) => (
        <ThemeProvider
          key={id}
          scope="element"
          defaultTheme={id}
          style={{ padding: 24, borderRadius: 12 }}
        >
          <Card tone="hero" padding="lg">
            <h2 style={{ margin: 0 }}>{id}</h2>
          </Card>
          <div style={{ marginTop: 16, display: 'flex', gap: 8 }}>
            <Button size="sm">Solid</Button>
            <Button size="sm" variant="outlined">
              Outlined
            </Button>
          </div>
        </ThemeProvider>
      ))}
    </div>
  ),
};
