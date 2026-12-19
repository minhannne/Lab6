import assert from 'node:assert/strict';
import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';

const protocolVersion = '2026-07-28';

const client = new Client(
  { name: 'ex3-stdio-check', version: '1.0.0' },
  { versionNegotiation: { mode: { pin: protocolVersion } } },
);

const transport = new StdioClientTransport({
  command: process.execPath,
  args: ['index.js'],
});

try {
  await client.connect(transport);
  assert.equal(client.getProtocolEra(), 'modern');

  const result = await client.callTool({
    name: 'check_component_name',
    arguments: { name: 'LoginForm' },
  });

  assert.equal(result.structuredContent?.valid, true);
  console.log(`OK: MCP ${protocolVersion}, check_component_name returned valid=true`);
} finally {
  await client.close();
}