import { McpServer, type CallToolResult } from '@modelcontextprotocol/server';
import { describeService } from './describe-service.ts';
import type { ToolRequest } from './tool.ts';
import { INBOX_TOOLS } from './tools/inbox-tools.ts';
import { PROJECT_TOOLS } from './tools/project-tools.ts';
import { READING_TOOLS } from './tools/reading-tools.ts';
import { RESPONSIBILITY_TOOLS } from './tools/responsibility-tools.ts';
import { TASK_TOOLS } from './tools/task-tools.ts';

const ALL_TOOLS = [
  ...READING_TOOLS,
  ...INBOX_TOOLS,
  ...TASK_TOOLS,
  ...PROJECT_TOOLS,
  ...RESPONSIBILITY_TOOLS,
];

export interface McpCaller {
  readonly canChange: boolean;
  readonly send: (request: ToolRequest) => Promise<Response>;
}

async function readAnswer(response: Response): Promise<CallToolResult> {
  return { content: [{ type: 'text', text: await response.text() }], isError: !response.ok };
}

export function createMcpServer({ canChange, send }: McpCaller) {
  const server = new McpServer(
    { name: 'adhdo', title: 'ADHDo', version: '1.0.0' },
    { instructions: describeService(new Date()) },
  );
  const offered = ALL_TOOLS.filter(({ isReading }) => canChange || isReading);
  for (const tool of offered) {
    tool.register(server, async (request) => readAnswer(await send(request)));
  }
  return server;
}
