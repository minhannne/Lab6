import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';

const demoUrl = 'http://127.0.0.1:3001/demo';

export async function inspectLoginRuntime() {
  const client = new Client({ name: 'ex3-devtools-qa', version: '1.0.0' });
  const transport = new StdioClientTransport({
    command: 'cmd.exe',
    args: [
      '/d', '/c', 'npx', '-y', 'chrome-devtools-mcp@latest',
      '--headless', '--isolated', '--no-usage-statistics', '--no-performance-crux',
    ],
  });

  async function call(name, args) {
    const result = await client.callTool({ name, arguments: args });
    const text = result.content
      .filter((part) => part.type === 'text')
      .map((part) => part.text)
      .join('\n');

    if (result.isError) {
      throw new Error(`${name} failed: ${text}`);
    }

    return text;
  }

  try {
    await client.connect(transport);

    const pages = await call('new_page', { url: demoUrl });
    const selectedPage = pages
      .split(/\r?\n/)
      .find((line) => line.includes(demoUrl) && line.includes('[selected]'));

    const pageId = Number(selectedPage?.match(/^\s*(\d+):/)?.[1]);
    if (!Number.isInteger(pageId)) {
      throw new Error(`Could not find the selected demo page:\n${pages}`);
    }

    const consoleMessages = await call('list_console_messages', { pageId });
    const networkRequests = await call('list_network_requests', { pageId });
    const performanceTrace = await call('performance_start_trace', {
      pageId,
      reload: true,
      autoStop: true,
    });

    return { consoleMessages, networkRequests, performanceTrace };
  } finally {
    await client.close();
  }
}