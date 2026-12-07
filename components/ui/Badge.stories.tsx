import preview from '../../.storybook/preview';
import { STATUSES } from '@/lib/types';
import Badge from './Badge';

const meta = preview.meta({
  component: Badge,
  tags: ['ai-generated'],
  args: { status: 'todo', children: 3 },
});

export const Default = meta.story({});

export const AllStatuses = meta.story({
  render: () => (
    <div style={{ display: 'flex', gap: 12 }}>
      {STATUSES.map((s, i) => (
        <Badge key={s.key} status={s.key}>
          {i}
        </Badge>
      ))}
    </div>
  ),
});
