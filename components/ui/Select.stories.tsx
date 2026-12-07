import { expect, fn } from 'storybook/test';
import preview from '../../.storybook/preview';
import { STATUSES } from '@/lib/types';
import Select from './Select';

const meta = preview.meta({
  component: Select,
  tags: ['ai-generated'],
  args: {
    label: 'Status',
    defaultValue: 'todo',
    onChange: fn(),
    children: STATUSES.map((s) => (
      <option key={s.key} value={s.key}>
        {s.label}
      </option>
    )),
  },
});

export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const select = canvas.getByRole('combobox', { name: 'Status' });
    await userEvent.selectOptions(select, 'done');
    await expect(select).toHaveValue('done');
    await expect(args.onChange).toHaveBeenCalled();
  },
});

export const Disabled = meta.story({ args: { disabled: true } });
