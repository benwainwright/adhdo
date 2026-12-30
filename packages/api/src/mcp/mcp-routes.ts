import { createMcpHandler } from '@modelcontextprotocol/server';
import { Hono, type Context } from 'hono';
import { MCP_PATH } from '#src/access-keys/is-key-allowed.ts';
import type { SessionEnvironment } from '#src/accounts/authentication.ts';
import { declareNoEtag } from '#src/app/answer-not-modified.ts';
import { HttpStatus } from '#src/http-status.ts';
import { createMcpServer } from './mcp-server.ts';
import type { ToolRequest } from './tool.ts';

type SendRequest = (request: Request) => Response | Promise<Response>;

const sendAs =
  (context: Context, send: SendRequest) =>
  async ({ method, path, body }: ToolRequest) => {
    const headers = {
      authorization: String(context.req.header('authorization')),
      'content-type': 'application/json',
    };
    const url = new URL(path, context.req.url).href;
    return send(new Request(url, { method, headers, body: JSON.stringify(body) }));
  };

export const createMcpRoutes = (send: SendRequest) =>
  new Hono<SessionEnvironment>().all(MCP_PATH, declareNoEtag, async (context) => {
    const access = context.get('keyAccess');
    if (access === undefined) {
      return context.json({ error: 'Use a key from Settings' }, HttpStatus.Unauthorised);
    }
    const caller = { canChange: access === 'change', send: sendAs(context, send) };
    return createMcpHandler(() => createMcpServer(caller)).fetch(context.req.raw);
  });
