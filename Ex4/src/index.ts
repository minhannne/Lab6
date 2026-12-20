import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { createServer } from "./server.js";

void serveStdio(createServer);
console.error("Ex4 MCP server is waiting for a client.");