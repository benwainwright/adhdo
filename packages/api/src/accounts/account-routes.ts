import { account, accountList, registration, type Credentials } from '@starter/core';
import { Hono } from 'hono';
import { validateJsonBody, type JsonContext } from '#src/app/json-body.ts';
import type { WithAppData } from '#src/data/app-data.ts';
import { HttpStatus } from '#src/http-status.ts';
import { hashPassword } from './passwords.ts';

const registerWith = (withData: WithAppData) =>
  withData({ write: ['users'] }, async ({ users }, context: JsonContext<Credentials>) => {
    const { email, password } = context.req.valid('json');
    const isNew = await users.createPending({ email, passwordHash: await hashPassword(password) });
    return isNew
      ? context.json({ status: 'pending' }, HttpStatus.Created)
      : context.json({ error: 'Already registered' }, HttpStatus.Conflict);
  });

const approveWith = (withData: WithAppData) =>
  withData({ write: ['users'] }, async ({ users }, context) => {
    const id = account.shape.id.safeParse(context.req.param('id'));
    const approved = id.success ? await users.updateToActive(id.data) : undefined;
    return approved
      ? context.json(account.parse(approved), HttpStatus.Ok)
      : context.json({ error: 'No such account' }, HttpStatus.NotFound);
  });

export const createAccountRoutes = (withData: WithAppData) =>
  new Hono()
    .post('/api/registrations', validateJsonBody(registration), registerWith(withData))
    .get(
      '/api/accounts',
      withData({ read: ['users'] }, async ({ users }, context) =>
        context.json(accountList.parse({ accounts: await users.listAccounts() }), HttpStatus.Ok),
      ),
    )
    .post('/api/accounts/:id/approval', approveWith(withData));
