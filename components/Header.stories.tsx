import { expect, fn } from 'storybook/test';
import preview from '../.storybook/preview';
import Header from './Header';
import { makeIssue, sampleIssues, sampleMembers } from './fixtures';

const meta = preview.meta({
  component: Header,
  tags: ['ai-generated'],
  args: { issues: sampleIssues, members: sampleMembers, teamOpen: false, onToggleTeam: fn() },
});

/** One issue per stage except Todo: the Flow bar skips empty segments. */
export const Mixed = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByText('33% shipped')).toBeVisible();
    await expect(canvas.getByText(/2 open · 1 shipped/)).toBeVisible();
  },
});

/** No issues: 0% shipped and an empty bar, not NaN. */
export const Empty = meta.story({
  args: { issues: [] },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('0% shipped')).toBeVisible();
  },
});

/** Two open issues are unassigned, so the team line says so. */
export const WithUnassigned = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await expect(canvas.getByText('4 people · 2 open issues unassigned')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Manage team' }));
    await expect(args.onToggleTeam).toHaveBeenCalled();
  },
});

export const EveryIssueAssigned = meta.story({
  args: { issues: [makeIssue({ number: 1, assigneeId: 'm-maya' }), makeIssue({ number: 2, assigneeId: 'm-arun' })] },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('4 people · every open issue is assigned')).toBeVisible();
  },
});

/** With nothing open the team line shows only the head count. */
export const OnlyTeam = meta.story({
  args: { issues: [makeIssue({ number: 1, status: 'done' })], members: sampleMembers.slice(0, 1) },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('1 person')).toBeVisible();
  },
});

export const AllShipped = meta.story({
  args: {
    issues: [makeIssue({ number: 1, status: 'done' }), makeIssue({ number: 2, status: 'done' })],
  },
});
