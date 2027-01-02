import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

export async function openMenu(subject: string) {
  await userEvent.click(await screen.findByRole('button', { name: `More: ${subject}` }));
  await screen.findByRole('menu', { name: `Actions for ${subject}` });
}

export async function chooseFromMenu(subject: string, label: string) {
  await openMenu(subject);
  await userEvent.click(await screen.findByRole('menuitem', { name: label }));
}
