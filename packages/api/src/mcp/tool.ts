import type {
  CallToolResult,
  McpServer,
  StandardSchemaWithJSON,
} from '@modelcontextprotocol/server';

export interface ToolRequest {
  readonly method: 'GET' | 'POST' | 'PUT';
  readonly path: string;
  readonly body?: unknown;
}

type Call = (request: ToolRequest) => Promise<CallToolResult>;

interface ToolDetails<Input> {
  readonly name: string;
  readonly title: string;
  readonly description: string;
  readonly input: StandardSchemaWithJSON<unknown, Input>;
  readonly toRequest: (input: Input) => ToolRequest;
}

export interface Tool {
  readonly isReading: boolean;
  readonly register: (server: McpServer, call: Call) => void;
}

const createTool =
  (isReading: boolean) =>
  <Input>(details: ToolDetails<Input>): Tool => ({
    isReading,
    register: (server, call) => {
      const { name, title, description, input, toRequest } = details;
      const annotations = {
        readOnlyHint: isReading,
        destructiveHint: false,
        idempotentHint: isReading,
        openWorldHint: false,
      };
      server.registerTool(name, { title, description, inputSchema: input, annotations }, (given) =>
        call(toRequest(given)),
      );
    },
  });

export const createReadingTool = createTool(true);
export const createChangingTool = createTool(false);
