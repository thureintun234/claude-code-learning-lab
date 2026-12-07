import { useState } from 'react';
import { expect } from 'storybook/test';
import preview from '../../.storybook/preview';
import { STATUSES, type Status } from '@/lib/types';
import Pill from './Pill';

const meta = preview.meta({
  component: Pill,
  tags: ['ai-generated'],
  args: { status: 'todo', children: 'Todo' },
});

export const Unselected = meta.story({});
export const Selected = meta.story({ args: { selected: true } });

/** A radiogroup of pills, as the composer uses it to choose a column. */
export const Group = meta.story({
  render: () => {
    const [value, setValue] = useState<Status>('backlog');
    return (
      <div className="pills" role="radiogroup" aria-label="Column">
        {STATUSES.map((s) => (
          <Pill key={s.key} status={s.key} selected={value === s.key} onClick={() => setValue(s.key)}>
            {s.label}
          </Pill>
        ))}
      </div>
    );
  },
  play: async ({ canvas, userEvent }) => {
    const todo = canvas.getByRole('radio', { name: 'Todo' });
    await expect(todo).toHaveAttribute('aria-checked', 'false');
    await userEvent.click(todo);
    await expect(todo).toHaveAttribute('aria-checked', 'true');
    await expect(canvas.getByRole('radio', { name: 'Backlog' })).toHaveAttribute('aria-checked', 'false');
  },
});
