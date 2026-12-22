import { DndContext } from '@dnd-kit/core';
import { expect, fn } from 'storybook/test';
import preview from '../.storybook/preview';
import Column from './Column';
import { makeIssue, sampleMembers } from './fixtures';

// Column uses useDroppable and sortable cards, which both need a DndContext.
const meta = preview.meta({
  component: Column,
  tags: ['ai-generated'],
  args: {
    status: 'todo',
    label: 'Todo',
    subtitle: 'Ready to be picked up',
    issues: [
      makeIssue({ number: 1, title: 'Write API routes', status: 'todo', order: 0 }),
      makeIssue({ number: 4, title: 'Add keyboard shortcuts', status: 'todo', order: 1 }),
    ],
    isTarget: false,
    dragging: false,
    landedId: null,
    onStatusChange: fn(),
    onDelete: fn(),
    members: sampleMembers,
    onAssign: fn(),
    onManageTeam: fn(),
    onUpdate: fn(),
  },
  decorators: [
    (Story) => (
      <DndContext>
        <div style={{ width: 300 }}>
          <Story />
        </div>
      </DndContext>
    ),
  ],
});

export const Populated = meta.story({
  play: async ({ canvas }) => {
    const column = canvas.getByRole('region', { name: 'Todo' });
    await expect(column).toBeVisible();
    await expect(canvas.getByText('Write API routes')).toBeVisible();
    await expect(canvas.getByText('2')).toBeVisible();
  },
});

export const Empty = meta.story({ args: { issues: [] } });

/** A card is being dragged over this column: tinted background and glow. */
export const DropTarget = meta.story({ args: { isTarget: true } });

/** A filter hides every card in this column: the empty zone says so instead of inviting a drop. */
export const NoMatches = meta.story({
  args: { issues: [], filtered: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('No matches')).toBeVisible();
  },
});

/** An empty column while some other drag is in progress: the drop zone brightens. */
export const EmptyWhileDragging = meta.story({ args: { issues: [], dragging: true } });

export const Backlog = meta.story({
  args: {
    status: 'backlog',
    label: 'Backlog',
    subtitle: 'Ideas and someday work',
    issues: [makeIssue({ number: 2, status: 'backlog' })],
  },
});

export const InProgress = meta.story({
  args: {
    status: 'in_progress',
    label: 'In Progress',
    subtitle: 'Actively being worked on',
    issues: [makeIssue({ number: 1, title: 'Write API routes', status: 'in_progress' })],
  },
});

export const Done = meta.story({
  args: {
    status: 'done',
    label: 'Done',
    subtitle: 'Shipped and closed',
    issues: [makeIssue({ number: 3, title: 'Set up project skeleton', status: 'done' })],
  },
});
