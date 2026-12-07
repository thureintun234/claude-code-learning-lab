import { expect } from 'storybook/test';
import preview from '../.storybook/preview';
import Header from './Header';
import { makeIssue, sampleIssues } from './fixtures';

const meta = preview.meta({
  component: Header,
  tags: ['ai-generated'],
  args: { issues: sampleIssues },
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

export const AllShipped = meta.story({
  args: {
    issues: [makeIssue({ number: 1, status: 'done' }), makeIssue({ number: 2, status: 'done' })],
  },
});
