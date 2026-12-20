import { McpServer } from "@modelcontextprotocol/server";

export function createServer(): McpServer {
  return new McpServer({
    name: "ex4-web-audit",
    version: "1.0.0",
  });
}