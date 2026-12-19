import assert from 'node:assert/strict';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';

const url = new URL('http://127.0.0.1:3001/mcp');

const blocked = await fetch(url, {
  method: 'POST',
  headers: { Origin: 'https://example.com' },
});
assert.equal(blocked.status, 403);
console.log('OK: blocked Origin returned HTTP 403');

const client = new Client(
  { name: 'ex3-http-check', version: '1.0.0' },
  { versionNegotiation: { mode: { pin: '2026-07-28' } } },
);

try {
  await client.connect(new StreamableHTTPClientTransport(url));

  const result = await client.callTool({
    name: 'check_component_name',
    arguments: { name: 'LoginForm' },
  });

  assert.equal(result.structuredContent?.valid, true);
  console.log('OK: MCP 2026-07-28 over HTTP, valid=true');
} finally {
  await client.close();
}