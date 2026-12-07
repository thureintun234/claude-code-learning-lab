import { expect, fn } from 'storybook/test';
import preview from '../../.storybook/preview';
import Button from './Button';

const meta = preview.meta({
  component: Button,
  tags: ['ai-generated'],
  args: { children: 'Add issue', onClick: fn() },
});

export const Primary = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Add issue' }));
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
});

/** Outline buttons take their tint from the nearest `data-status` ancestor. */
export const Outline = meta.story({
  args: { variant: 'outline', size: 'sm', children: 'Done →' },
  decorators: [(Story) => <div data-status="in_progress"><Story /></div>],
});

export const Icon = meta.story({
  args: { variant: 'icon', size: 'sm', children: '×', 'aria-label': 'Close' },
});

export const DangerIcon = meta.story({
  args: { variant: 'danger-icon', size: 'sm', children: '×', 'aria-label': 'Delete' },
});

export const Small = meta.story({ args: { size: 'sm', children: 'Undo' } });
export const Large = meta.story({ args: { size: 'lg' } });

export const Disabled = meta.story({
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Add issue' })).toBeDisabled();
  },
});

/** Proves the shared preview loaded the design tokens: --text (#f1f1f6) is the primary fill. */
export const CssCheck = meta.story({
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Add issue' });
    await expect(getComputedStyle(button).backgroundColor).toBe('rgb(241, 241, 246)');
  },
});
