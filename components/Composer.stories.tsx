import { useState } from 'react';
import { expect, fn } from 'storybook/test';
import preview from '../.storybook/preview';
import type { Status } from '@/lib/types';
import Composer from './Composer';

const meta = preview.meta({
  component: Composer,
  tags: ['ai-generated'],
  args: {
    title: '',
    status: 'backlog',
    onTitleChange: fn(),
    onStatusChange: fn(),
    onSubmit: fn((e: React.FormEvent) => e.preventDefault()),
  },
});

/** With no title the Add button is disabled. */
export const Empty = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: /Add issue/ })).toBeDisabled();
  },
});

export const Filled = meta.story({
  args: { title: 'Fix login redirect', status: 'in_progress' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: /Add issue/ })).toBeEnabled();
    await expect(canvas.getByRole('radio', { name: 'In Progress' })).toHaveAttribute('aria-checked', 'true');
  },
});

/** Typing, choosing a column, and submitting, with local state standing in for the board. */
export const Interactive = meta.story({
  render: (args) => {
    const [title, setTitle] = useState('');
    const [status, setStatus] = useState<Status>('backlog');
    return (
      <Composer
        title={title}
        status={status}
        onTitleChange={setTitle}
        onStatusChange={setStatus}
        onSubmit={args.onSubmit}
      />
    );
  },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.type(canvas.getByLabelText('New issue title'), 'Ship the design system');
    await userEvent.click(canvas.getByRole('radio', { name: 'Todo' }));
    await expect(canvas.getByRole('radio', { name: 'Todo' })).toHaveAttribute('aria-checked', 'true');
    await userEvent.click(canvas.getByRole('button', { name: /Add issue/ }));
    await expect(args.onSubmit).toHaveBeenCalled();
  },
});
