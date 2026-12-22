import { useState } from 'react';
import { expect, fn } from 'storybook/test';
import preview from '../.storybook/preview';
import { NO_FILTER, type IssueFilter } from '@/lib/filter';
import FilterBar from './FilterBar';
import { sampleMembers } from './fixtures';

const meta = preview.meta({
  component: FilterBar,
  tags: ['ai-generated'],
  args: { filter: NO_FILTER, onChange: fn(), members: sampleMembers, shown: 12, total: 12 },
});

/** With no filter the summary is empty and there is nothing to clear. */
export const Idle = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('button', { name: 'Clear filters' })).toBeNull();
  },
});

export const Filtered = meta.story({
  args: { filter: { query: 'login', assignee: 'm-maya', priority: 'urgent' }, shown: 2, total: 12 },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('2 of 12 shown')).toBeVisible();
    await expect(canvas.getByRole('searchbox', { name: 'Search issues' })).toHaveValue('login');
    await expect(canvas.getByRole('button', { name: 'Clear filters' })).toBeEnabled();
  },
});

/** Local state stands in for the board: typing narrows the filter, Clear resets it. */
export const Interactive = meta.story({
  render: (args) => {
    const [filter, setFilter] = useState<IssueFilter>(NO_FILTER);
    return <FilterBar {...args} filter={filter} onChange={setFilter} shown={3} total={12} />;
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('searchbox', { name: 'Search issues' }), 'api');
    await expect(canvas.getByText('3 of 12 shown')).toBeVisible();
    await userEvent.selectOptions(canvas.getByLabelText('Filter by priority'), 'urgent');
    await userEvent.click(canvas.getByRole('button', { name: 'Clear filters' }));
    await expect(canvas.getByRole('searchbox', { name: 'Search issues' })).toHaveValue('');
    await expect(canvas.queryByRole('button', { name: 'Clear filters' })).toBeNull();
  },
});
