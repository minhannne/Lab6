import { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';
import { readFile } from 'node:fs/promises';
export function createServer() {
  const server = new McpServer({
    name: 'ex3-web-dev',
    version: '1.0.0',
  });

  server.registerTool(
    'check_component_name',
    {
      description: 'Check whether a React component name starts with a capital letter.',
      inputSchema: z.object({ name: z.string() }),
      outputSchema: z.object({ name: z.string(), valid: z.literal(true) }),
    },
    async ({ name }) => {
      if (!/^[A-Z][A-Za-z0-9]*$/.test(name)) {
        return {
          isError: true,
          content: [{
            type: 'text',
            text: 'Use a name that starts with A–Z and contains only letters or digits, such as LoginForm.',
          }],
        };
      }

      return {
        content: [{ type: 'text', text: `Valid component name: ${name}` }],
        structuredContent: { name, valid: true },
      };
    },
  );
server.registerTool(
  'read_component',
  {
    description: 'Read the source of the LoginForm component.',
    inputSchema: z.object({
      name: z.literal('LoginForm'),
    }),
    outputSchema: z.object({
      name: z.literal('LoginForm'),
      source: z.string(),
    }),
  },
  async ({ name }) => {
    const file = new URL('./components/LoginForm.html', import.meta.url);

    try {
      const source = await readFile(file, 'utf8');
      return {
        content: [{ type: 'text', text: source }],
        structuredContent: { name, source },
      };
    } catch (error) {
      console.error('read_component:', error.code ?? error.message);
      return {
        isError: true,
        content: [{
          type: 'text',
          text: 'Không đọc được components/LoginForm.html. Hãy kiểm tra file trong Ex3.',
        }],
      };
    }
  },
);
  return server;
}