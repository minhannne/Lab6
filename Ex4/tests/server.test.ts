import { McpServer } from "@modelcontextprotocol/server";
import { expect, test } from "vitest";
import { createServer } from "../src/server.js";

test("creates the MCP server", () => {
  expect(createServer()).toBeInstanceOf(McpServer);
});