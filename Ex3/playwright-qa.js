import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';

export async function getLoginSnapshot() {
  const client = new Client({ name: 'ex3-playwright-qa', version: '1.0.0' });
  const transport = new StdioClientTransport({
    command: 'cmd.exe',
    args: ['/d', '/c', 'npx', '-y', '@playwright/mcp@latest', '--headless', '--isolated'],
  });

  try {
    await client.connect(transport);

    const navigation = await client.callTool({
      name: 'browser_navigate',
      arguments: { url: 'http://127.0.0.1:3001/demo' },
    });

    if (navigation.isError) {
      throw new Error('Playwright could not open the demo page.');
    }

    const snapshot = await client.callTool({
      name: 'browser_snapshot',
      arguments: {},
    });

    if (snapshot.isError) {
      throw new Error('Playwright could not capture the accessibility snapshot.');
    }

    return snapshot.content
      .filter((part) => part.type === 'text')
      .map((part) => part.text)
      .join('\n');
  } finally {
    await client.close();
  }
}