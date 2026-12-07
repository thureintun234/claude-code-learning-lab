import { useState } from 'react';
import { expect, fn } from 'storybook/test';
import preview from '../../.storybook/preview';
import { ASSIGNABLE_ROLES } from '@/lib/types';
import SegmentedControl from './SegmentedControl';

const meta = preview.meta({
  component: SegmentedControl,
  tags: ['ai-generated'],
  args: { label: 'Role', options: ASSIGNABLE_ROLES, value: 'member', onChange: fn() },
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Member' })).toHaveAttribute('aria-pressed', 'true');
    await expect(canvas.getByRole('button', { name: 'Admin' })).toHaveAttribute('aria-pressed', 'false');
  },
});

export const Inset = meta.story({ args: { tone: 'inset' } });

export const Interactive = meta.story({
  render: (args) => {
    const [value, setValue] = useState<string>('member');
    return <SegmentedControl {...args} value={value} onChange={setValue} />;
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Viewer' }));
    await expect(canvas.getByRole('button', { name: 'Viewer' })).toHaveAttribute('aria-pressed', 'true');
    await expect(canvas.getByRole('button', { name: 'Member' })).toHaveAttribute('aria-pressed', 'false');
  },
});
