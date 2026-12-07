import { expect, fn } from 'storybook/test';
import preview from '../.storybook/preview';
import { IssueCardView } from './IssueCard';
import { makeIssue } from './fixtures';

const meta = preview.meta({
  component: IssueCardView,
  tags: ['ai-generated'],
  args: {
    issue: makeIssue({ number: 2 }),
    onStatusChange: fn(),
    onDelete: fn(),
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
