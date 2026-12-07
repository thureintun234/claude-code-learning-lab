import { expect, fn } from 'storybook/test';
import preview from '../.storybook/preview';
import TeamPanel from './TeamPanel';
import { makeIssue, sampleMembers } from './fixtures';

const meta = preview.meta({
  component: TeamPanel,
  tags: ['ai-generated'],
  args: {
    members: sampleMembers,
    issues: [
      makeIssue({ number: 1, status: 'in_progress', assigneeId: 'm-maya' }),
      makeIssue({ number: 2, status: 'todo', assigneeId: 'm-maya' }),
      makeIssue({ number: 3, status: 'done', assigneeId: 'm-lena' }),
    ],
    onClose: fn(),
    onAdd: fn(),
    onSetRole: fn(),
    onRemove: fn(),
  },
});

/** The owner is locked; viewers say what they still hold. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Owner')).toBeVisible();
    await expect(canvas.getByText('2 issues · 1 in flight')).toBeVisible();
    await expect(canvas.getByText('View only · 1 issue still assigned')).toBeVisible();
    await expect(canvas.queryByRole('button', { name: 'Remove You from the team' })).toBeNull();
  },
});

export const ChangingARole = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const group = canvas.getByRole('group', { name: 'Role for Arun Patel' });
    await userEvent.click(group.querySelector('button:nth-child(3)') as HTMLElement);
    await expect(args.onSetRole).toHaveBeenCalledWith('m-arun', 'viewer');
  },
});

/** Nobody holds issues, so Remove acts at once. */
export const RemovingSomeoneIdle = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Remove Arun Patel from the team' }));
    await expect(args.onRemove).toHaveBeenCalledWith('m-arun');
  },
});

/** Someone with issues asks for confirmation first, and Keep backs out. */
export const ConfirmingRemoval = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Remove Maya Chen from the team' }));
    await expect(canvas.getByText('Unassigns 2 issues')).toBeVisible();
    await expect(args.onRemove).not.toHaveBeenCalled();
    await userEvent.click(canvas.getByRole('button', { name: 'Keep' }));
    await expect(canvas.queryByText('Unassigns 2 issues')).toBeNull();
    await userEvent.click(canvas.getByRole('button', { name: 'Remove Maya Chen from the team' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Remove anyway' }));
    await expect(args.onRemove).toHaveBeenCalledWith('m-maya');
  },
});

export const AddingAPerson = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await expect(canvas.getByRole('button', { name: 'Add to team' })).toBeDisabled();
    await userEvent.type(canvas.getByPlaceholderText('Full name'), 'Sam Lee');
    await userEvent.click(canvas.getAllByRole('button', { name: 'Admin' }).at(-1)!);
    await userEvent.click(canvas.getByRole('button', { name: 'Add to team' }));
    await expect(args.onAdd).toHaveBeenCalledWith('Sam Lee', 'admin');
  },
});

export const OnlyTheOwner = meta.story({ args: { members: sampleMembers.slice(0, 1), issues: [] } });
