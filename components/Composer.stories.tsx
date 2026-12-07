import { useState } from 'react';
import { expect, fn } from 'storybook/test';
import preview from '../.storybook/preview';
import type { Status } from '@/lib/types';
import Composer from './Composer';
import { sampleMembers } from './fixtures';

const meta = preview.meta({
  component: Composer,
  tags: ['ai-generated'],
  args: {
    title: '',
    status: 'backlog',
    onTitleChange: fn(),
    onStatusChange: fn(),
    onSubmit: fn((e: React.FormEvent) => e.preventDefault()),
    members: sampleMembers,
    assigneeId: null,
    onAssigneeChange: fn(),
    onManageTeam: fn(),
    onNewTicket: fn(),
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
    const [assigneeId, setAssigneeId] = useState<string | null>(null);
    return (
      <Composer
        title={title}
        status={status}
        onTitleChange={setTitle}
        onStatusChange={setStatus}
        onSubmit={args.onSubmit}
        members={args.members}
        assigneeId={assigneeId}
        onAssigneeChange={setAssigneeId}
        onManageTeam={args.onManageTeam}
        onNewTicket={args.onNewTicket}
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

/** The picker offers everyone but viewers, and the choice shows on the trigger. */
export const ChoosingAnAssignee = meta.story({
  render: Interactive.input.render,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: /Choose who gets the new issue/ }));
    await expect(canvas.queryByRole('button', { name: /Lena Ortiz/ })).toBeNull();
    await userEvent.click(canvas.getByRole('button', { name: /Maya Chen/ }));
    await expect(canvas.getByRole('button', { name: /New issues go to Maya Chen/ })).toBeVisible();
  },
});

export const NewTicketButton = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'New ticket' }));
    await expect(args.onNewTicket).toHaveBeenCalled();
  },
});

/** A viewer picked earlier is treated as no assignee. */
export const ViewerSelected = meta.story({
  args: { assigneeId: 'm-lena' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: /Choose who gets the new issue/ })).toBeVisible();
  },
});
