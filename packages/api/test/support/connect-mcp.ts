import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import type { accountsApp } from './accounts-app.ts';

type App = Awaited<ReturnType<typeof accountsApp>>['app'];

const ADDRESS = 'https://adhdo.example/api/mcp';

export async function connectMcp(app: App, secret: string) {
  const client = new Client({ name: 'test', version: '1.0.0' });
  const transport = new StreamableHTTPClientTransport(new URL(ADDRESS), {
    fetch: async (url, init) => app.fetch(new Request(String(url), init)),
    requestInit: { headers: { authorization: `Bearer ${secret}` } },
  });
  await client.connect(transport);
  const callTool = async (name: string, given: Record<string, unknown> = {}) => {
    const { content, isError } = await client.callTool({ name, arguments: given });
    const [first] = content;
    return { isError: isError ?? false, text: first?.type === 'text' ? first.text : '' };
  };
  return { client, callTool };
}
