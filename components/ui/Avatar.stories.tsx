import { expect } from 'storybook/test';
import preview from '../../.storybook/preview';
import Avatar from './Avatar';

const meta = preview.meta({
  component: Avatar,
  tags: ['ai-generated'],
  args: { member: { id: 'm-maya', name: 'Maya Chen' }, size: 'lg' },
});

export const Initials = meta.story({
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('.avatar')).toHaveAttribute('data-initials', 'MC');
  },
});

/** A single name gives a single letter. */
export const SingleName = meta.story({ args: { member: { id: 'm-you', name: 'You' } } });

/** No person: the dashed "+" used for unassigned. */
export const Empty = meta.story({
  args: { member: null },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('.avatar-empty')).toHaveAttribute('data-initials', '+');
  },
});

export const Sizes = meta.story({
  render: () => (
    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
      {(['xs', 'sm', 'md', 'lg'] as const).map((size) => (
        <Avatar key={size} size={size} member={{ id: 'm-arun', name: 'Arun Patel' }} />
      ))}
    </div>
  ),
});
