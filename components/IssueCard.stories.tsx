import { expect, fn } from 'storybook/test';
import preview from '../.storybook/preview';
import { IssueCardView } from './IssueCard';
import { makeIssue, sampleMembers } from './fixtures';

const meta = preview.meta({
  component: IssueCardView,
  tags: ['ai-generated'],
  args: {
    issue: makeIssue({ number: 2 }),
    onStatusChange: fn(),
    onDelete: fn(),
    members: sampleMembers,
    onAssign: fn(),
    onManageTeam: fn(),
    onUpdate: fn(),
  },
  decorators: [(Story) => <div style={{ width: 300 }}><Story /></div>],
});

export const Backlog = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await expect(canvas.getByText(/ISS-002/)).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Todo →' }));
    await expect(args.onStatusChange).toHaveBeenCalledWith('issue-2', 'todo');
  },
});

export const InProgress = meta.story({
  args: { issue: makeIssue({ number: 1, title: 'Write API routes', status: 'in_progress' }) },
});

/** Done cards are struck through and offer Reopen instead of a next step. */
export const Done = meta.story({
  args: { issue: makeIssue({ number: 3, title: 'Set up project skeleton', status: 'done' }) },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: /Reopen/ }));
    await expect(args.onStatusChange).toHaveBeenCalledWith('issue-3', 'todo');
  },
});

/** A ticket with a description shows it under the title. */
export const WithDescription = meta.story({
  args: { issue: makeIssue({ number: 2, description: 'Cards flicker when moved between columns on slow devices.' }) },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/Cards flicker/)).toBeVisible();
  },
});

export const ChangingPriority = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: /Change priority/ }));
    await userEvent.click(canvas.getByRole('button', { name: 'Urgent' }));
    await expect(args.onUpdate).toHaveBeenCalledWith('issue-2', { priority: 'urgent' });
  },
});

export const Urgent = meta.story({ args: { issue: makeIssue({ number: 2, priority: 'urgent' }) } });
export const LowPriority = meta.story({ args: { issue: makeIssue({ number: 2, priority: 'low' }) } });

/** An open issue past its due date is flagged. */
export const Overdue = meta.story({
  args: { issue: makeIssue({ number: 2, dueDate: '2020-01-01' }) },
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText('Due date, overdue')).toBeVisible();
  },
});

/** Done issues are never overdue, and show when they shipped. */
export const DoneWithPastDueDate = meta.story({
  args: { issue: makeIssue({ number: 3, status: 'done', dueDate: '2020-01-01' }) },
  play: async ({ canvas }) => {
    await expect(canvas.queryByLabelText('Due date, overdue')).toBeNull();
    await expect(canvas.getByText(/done /)).toBeVisible();
  },
});

export const SettingDueDate = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.type(canvas.getByLabelText('Due date'), '2030-05-17');
    await expect(args.onUpdate).toHaveBeenCalledWith('issue-2', { dueDate: '2030-05-17' });
  },
});

/** Changed since creation, so the meta line says when. */
export const RecentlyUpdated = meta.story({
  args: { issue: makeIssue({ number: 2, createdAt: new Date(Date.now() - 48 * 3_600_000).toISOString(), updatedAt: new Date(Date.now() - 2 * 3_600_000).toISOString() }) },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/updated 2h/)).toBeVisible();
  },
});

/** Unassigned cards show a dashed "Assign" chip. */
export const Unassigned = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: /Assign someone/ })).toBeVisible();
  },
});

export const Assigned = meta.story({
  args: { issue: makeIssue({ number: 2, assigneeId: 'm-maya' }) },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: /Assigned to Maya Chen/ }));
    await userEvent.click(canvas.getByRole('button', { name: /Arun Patel/ }));
    await expect(args.onAssign).toHaveBeenCalledWith('issue-2', 'm-arun');
  },
});

export const Unassigning = meta.story({
  args: { issue: makeIssue({ number: 2, assigneeId: 'm-maya' }) },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: /Change assignee/ }));
    await userEvent.click(canvas.getByRole('button', { name: /Unassigned/ }));
    await expect(args.onAssign).toHaveBeenCalledWith('issue-2', null);
  },
});

/** A viewer who held the issue before keeps it, but can't be picked again. */
export const ViewerAssignee = meta.story({
  args: { issue: makeIssue({ number: 2, assigneeId: 'm-lena' }) },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('button', { name: /Assigned to Lena Ortiz/ })).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: /Change assignee/ }));
    await expect(canvas.getByRole('button', { name: /Arun Patel/ })).toBeVisible();
    // Only the trigger names Lena; the menu doesn't offer her.
    await expect(canvas.getAllByRole('button', { name: /Lena Ortiz/ })).toHaveLength(1);
  },
});

export const MenuLinksToTeam = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: /Assign someone/ }));
    await userEvent.click(canvas.getByRole('button', { name: 'Manage team' }));
    await expect(args.onManageTeam).toHaveBeenCalled();
  },
});

export const Delete = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: /Delete/ }));
    await expect(args.onDelete).toHaveBeenCalledWith(args.issue);
  },
});

export const LongTitle = meta.story({
  args: {
    issue: makeIssue({
      title: 'Investigate why the drag overlay flickers when a card moves between columns on slow devices',
    }),
  },
});

/** The lifted copy shown while dragging. Its border and glow follow the status colour. */
export const Overlay = meta.story({ args: { overlay: true } });

/** What stays behind in the column while the card is being dragged. */
export const Placeholder = meta.story({ args: { placeholder: true } });

/** The brief highlight pulse right after a drop. */
export const Landed = meta.story({ args: { landed: true } });

/** Edit button swaps the title for an input: Enter saves, Escape cancels. */
export const EditingTitle = meta.story({
  args: { issue: makeIssue({ number: 2, title: 'Design board layout' }) },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: /Edit title of/ }));
    const input = canvas.getByRole('textbox', { name: 'Issue title' });
    await userEvent.clear(input);
    await userEvent.type(input, 'Design the board{Enter}');
    await expect(args.onUpdate).toHaveBeenCalledWith('issue-2', { title: 'Design the board' });
  },
});

export const CancelEditingTitle = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: /Edit title of/ }));
    await userEvent.type(canvas.getByRole('textbox', { name: 'Issue title' }), ' changed{Escape}');
    await expect(args.onUpdate).not.toHaveBeenCalled();
    await expect(canvas.getByRole('button', { name: /Edit title of/ })).toBeVisible();
  },
});
