import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'bun:test';
import {
  DeviceReminders,
  type DeviceRemindersData,
} from '#src/components/features/settings/DeviceReminders/DeviceReminders.tsx';

const MAC = { id: '1', name: 'Mac', endpoint: 'https://fcm.googleapis.com/mac' };
const PHONE = { id: '2', name: 'iPhone', endpoint: 'https://web.push.apple.com/phone' };

const renderReminders = (data: DeviceRemindersData) => {
  const actions = {
    turnOn: vi.fn(),
    turnOff: vi.fn(),
    sendTest: vi.fn(),
    remove: vi.fn(),
    retry: vi.fn(),
  };
  render(<DeviceReminders {...actions} notice={{ text: '' }} state={{ kind: 'ready', data }} />);
  return actions;
};

const press = async (name: string) => {
  await userEvent.click(screen.getByRole('button', { name }));
};

it('turns on with the server’s key', async () => {
  const { turnOn } = renderReminders({ here: { kind: 'off', publicKey: 'public' }, others: [] });
  await press('Turn on reminders');
  expect(turnOn).toHaveBeenCalledWith('public');
});

it('offers a test, turning off, and removing other devices', async () => {
  const actions = renderReminders({ here: { kind: 'on', device: MAC }, others: [PHONE] });
  await press('Send a test');
  expect(actions.sendTest).toHaveBeenCalled();
  await press('Turn off reminders');
  expect(actions.turnOff).toHaveBeenCalledWith(MAC);
  await press('Remove reminders from iPhone');
  expect(actions.remove).toHaveBeenCalledWith(PHONE);
});
