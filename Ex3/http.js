import { createServer as createHttpServer } from 'node:http';
import { createMcpHandler } from '@modelcontextprotocol/server';
import { toNodeHandler } from '@modelcontextprotocol/node';
import { createServer } from './server.js';
import { readFile } from 'node:fs/promises';
const host = '127.0.0.1';
const port = 3001;
const allowedHost = `${host}:${port}`;
const allowedOrigin = `http://${allowedHost}`;
const handleMcp = toNodeHandler(createMcpHandler(createServer));

const httpServer = createHttpServer(async (req, res) => {
  const origin = req.headers.origin;
  if (req.headers.host !== allowedHost ||
      (origin !== undefined && origin !== allowedOrigin)) {
    res.writeHead(403).end('Forbidden');
    return;
  }

  if (req.method === 'GET' && req.url === '/demo') {
    try {
      const file = new URL('./components/LoginForm.html', import.meta.url);
      const html = await readFile(file, 'utf8');
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(html);
    } catch (error) {
      console.error('GET /demo:', error);
      res.writeHead(500).end('Unable to load LoginForm');
    }
    return;
  }

  if (req.url === '/mcp') {
    await handleMcp(req, res);
    return;
  }

  res.writeHead(404).end('Not found');
});

httpServer.listen(port, host, () => {
  console.error(`MCP HTTP listening at ${allowedOrigin}/mcp`);
});