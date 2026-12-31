import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { preferences } from '@starter/core';
import { expect, it, vi } from 'bun:test';
import { PreferencesForm } from '#src/components/features/settings/PreferencesForm/PreferencesForm.tsx';

const { pausedUntil: _pausedUntil, ...USUAL } = preferences.parse({});

const FIELDS = {
  'Look at the week ahead on': 'monday',
  'Week ahead time': '08:30',
  'Check in during the week on': '',
  'And again on': 'friday',
  'Midweek check-in time': '20:00',
  'Look back and sort the inbox on': '',
  'Look back time': '10:00',
  'Deadline time': '22:00',
  'Quiet from': '22:00',
  'Quiet until': '07:15',
  'Weekdays from': '17:00',
  'Weekends from': '11:00',
  'Every day until': '22:30',
  'Evenings to keep free each week': '3',
  'Active projects that feel like enough': '2',
  'Offer a fresh start after I’ve been away for': '14',
};

const CHECKS = [
  'Tell me when a real deadline is close',
  'Show what it’s about on the lock screen',
  'Let deadlines through during quiet hours',
  'Invite me back when I’ve been away, twice at most',
  'Friday',
  'Saturday',
  'Sunday',
  'Saturday',
];

it('changes when and how reminders come', async () => {
  const save = vi.fn(() => Promise.resolve());
  render(<PreferencesForm start={USUAL} save={save} notice={{ text: '' }} />);
  for (const [label, value] of Object.entries(FIELDS)) {
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  }
  for (const name of CHECKS) {
    await userEvent.click(screen.getByRole('checkbox', { name }));
  }
  await userEvent.click(screen.getByRole('button', { name: 'Save preferences' }));
  expect(save).toHaveBeenCalledWith({
    weeklyDay: 'monday',
    weeklyTime: '08:30',
    firstMidweekDay: null,
    secondMidweekDay: 'friday',
    midweekTime: '20:00',
    inboxDay: null,
    inboxTime: '10:00',
    remindsOfDeadlines: false,
    deadlineTime: '22:00',
    showsNames: true,
    quietFrom: '22:00',
    quietUntil: '07:15',
    deadlinesIgnoreQuiet: true,
    activeProjects: 2,
    daysAway: 14,
    eveningsOff: 3,
    remindsWhenAway: false,
    restDays: ['sunday', 'friday'],
    eveningFrom: '17:00',
    weekendFrom: '11:00',
    freeUntil: '22:30',
  });
});
