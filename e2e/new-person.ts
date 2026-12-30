import { randomUUID } from 'node:crypto';
import { accountList } from '@starter/core';
import { expect, type APIRequestContext, type Page } from '@playwright/test';
import { ADMIN, signIn } from './sign-in.ts';

async function createPerson(request: APIRequestContext) {
  const person = { email: `person-${randomUUID()}@example.com`, password: 'a long password' };
  await request.post('/api/registrations', { data: person });
  await request.post('/api/session', { data: ADMIN });
  const listed = await request.get('/api/accounts');
  const { accounts } = accountList.parse(await listed.json());
  const account = accounts.find(({ email }) => email === person.email);
  const approved = await request.post(`/api/accounts/${String(account?.id)}/approval`);
  expect(approved.ok()).toBe(true);
  return person;
}

export async function signInAsNewPerson(page: Page, request: APIRequestContext) {
  const person = await createPerson(request);
  await page.goto('/');
  await signIn(page, person);
  await expect(page.getByRole('button', { name: 'Add a thought' })).toBeVisible();
}
