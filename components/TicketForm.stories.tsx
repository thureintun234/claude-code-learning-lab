import { expect, fn } from 'storybook/test';
import preview from '../.storybook/preview';
import TicketForm from './TicketForm';
import { sampleMembers } from './fixtures';

const meta = preview.meta({
  component: TicketForm,
  tags: ['ai-generated'],
  args: { members: sampleMembers, onCreate: fn(), onCancel: fn(), onManageTeam: fn() },
});

/** Create stays disabled until there is a title. */
export const Empty = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Create ticket' })).toBeDisabled();
  },
});

export const FillingItIn = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.type(canvas.getByLabelText('Title'), 'Fix login redirect');
    await userEvent.type(canvas.getByLabelText('Description'), 'Redirects to / instead of the page.');
    await userEvent.click(canvas.getByRole('radio', { name: 'Todo' }));
    await userEvent.click(canvas.getByRole('button', { name: /Choose who gets the new issue/ }));
    await userEvent.click(canvas.getByRole('button', { name: /Arun Patel/ }));
    await userEvent.click(canvas.getByRole('button', { name: 'Create ticket' }));
    await expect(args.onCreate).toHaveBeenCalledWith({
      title: 'Fix login redirect',
      description: 'Redirects to / instead of the page.',
      status: 'todo',
      assigneeId: 'm-arun',
      priority: 'medium',
      dueDate: null,
    });
  },
});

export const PriorityAndDueDate = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.type(canvas.getByLabelText('Title'), 'Ship it');
    await userEvent.click(canvas.getByRole('button', { name: 'Urgent' }));
    await userEvent.type(canvas.getByLabelText('Due date'), '2030-05-17');
    await userEvent.click(canvas.getByRole('button', { name: 'Create ticket' }));
    await expect(args.onCreate).toHaveBeenCalledWith(
      expect.objectContaining({ priority: 'urgent', dueDate: '2030-05-17' }),
    );
  },
});

/** A past date is allowed, with a warning. */
export const PastDueDateWarns = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByLabelText('Due date'), '2020-01-01');
    await expect(canvas.getByRole('status')).toHaveTextContent('will show as overdue');
    await userEvent.click(canvas.getByRole('button', { name: 'Clear date' }));
    await expect(canvas.queryByRole('status')).toBeNull();
  },
});

export const Cancelling = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Cancel' }));
    await expect(args.onCancel).toHaveBeenCalled();
  },
});

/** Prefilled from the quick-add bar. */
export const Prefilled = meta.story({
  args: { initialStatus: 'in_progress', initialAssigneeId: 'm-maya' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('radio', { name: 'In Progress' })).toHaveAttribute('aria-checked', 'true');
    await expect(canvas.getByRole('button', { name: /New issues go to Maya Chen/ })).toBeVisible();
  },
});

/** A viewer can't be given a new ticket, so the picker falls back to unassigned. */
export const ViewerPrefill = meta.story({
  args: { initialAssigneeId: 'm-lena' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: /Choose who gets the new issue/ })).toBeVisible();
  },
});
