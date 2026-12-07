import preview from '../../.storybook/preview';
import { STATUSES } from '@/lib/types';
import StatusIcon from './StatusIcon';

const meta = preview.meta({
  component: StatusIcon,
  tags: ['ai-generated'],
  args: { status: 'in_progress' },
});

export const Default = meta.story({
  decorators: [(Story) => <div data-status="in_progress" style={{ color: 'var(--c)' }}><Story /></div>],
});

/** Each status has its own glyph and accent colour. */
export const AllStatuses = meta.story({
  render: () => (
    <div style={{ display: 'flex', gap: 20 }}>
      {STATUSES.map((s) => (
        <div key={s.key} data-status={s.key} style={{ color: 'var(--c)', textAlign: 'center' }}>
          <StatusIcon status={s.key} size={28} />
          <div style={{ fontSize: 12, marginTop: 6, color: 'var(--muted)' }}>{s.label}</div>
        </div>
      ))}
    </div>
  ),
});
