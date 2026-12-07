import preview from '../../.storybook/preview';
import SegmentedBar from './SegmentedBar';

const meta = preview.meta({
  component: SegmentedBar,
  tags: ['ai-generated'],
  args: { label: 'Issues by status' },
  decorators: [(Story) => <div style={{ width: 420 }}><Story /></div>],
});

export const Mixed = meta.story({
  args: {
    segments: [
      { status: 'backlog', value: 1 },
      { status: 'todo', value: 0 },
      { status: 'in_progress', value: 1 },
      { status: 'done', value: 1 },
    ],
  },
});

export const SingleStatus = meta.story({
  args: { segments: [{ status: 'done', value: 4 }] },
});

/** No issues yet: only the empty track shows, with no divide-by-zero artefacts. */
export const Empty = meta.story({ args: { segments: [] } });
