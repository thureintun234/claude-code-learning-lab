import { expect } from 'storybook/test';
import preview from '../../.storybook/preview';
import Menu from './Menu';

const meta = preview.meta({
  component: Menu,
  tags: ['ai-generated'],
  args: {
    trigger: 'Options',
    triggerLabel: 'Open options',
    children: (close: () => void) => (
      <button type="button" className="menu-item" onClick={() => close()}>
        <span className="menu-item-name">First option</span>
      </button>
    ),
  },
  decorators: [(Story) => <div style={{ minHeight: 160 }}><Story /></div>],
});

export const Closed = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Open options' })).toHaveAttribute('aria-expanded', 'false');
  },
});

export const OpensAndPicks = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open options' }));
    await expect(canvas.getByRole('button', { name: 'First option' })).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'First option' }));
    await expect(canvas.queryByRole('button', { name: 'First option' })).toBeNull();
  },
});

export const ClosesOnEscape = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open options' }));
    await userEvent.keyboard('{Escape}');
    await expect(canvas.queryByRole('button', { name: 'First option' })).toBeNull();
  },
});

export const AlignedToEnd = meta.story({
  args: { align: 'end' },
  decorators: [(Story) => <div style={{ display: 'flex', justifyContent: 'flex-end' }}><Story /></div>],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open options' }));
    await expect(canvas.getByRole('button', { name: 'First option' })).toBeVisible();
  },
});
