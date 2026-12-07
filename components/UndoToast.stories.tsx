import { expect, fn } from 'storybook/test';
import preview from '../.storybook/preview';
import UndoToast from './UndoToast';

const meta = preview.meta({
  component: UndoToast,
  tags: ['ai-generated'],
  args: { title: 'Design board layout', onUndo: fn() },
});

export const Visible = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Undo' }));
    await expect(args.onUndo).toHaveBeenCalledOnce();
  },
});

/** With no pending delete the toast renders nothing but its live region. */
export const Hidden = meta.story({ args: { title: null } });
