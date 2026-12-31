import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { registerScanEnvSecrets } from "./tools/scanEnvSecrets.js";
import { registerWcagTool } from "./tools/auditWcag.js";
import { registerA11yPatchTool } from "./tools/proposeA11yPatch.js";

await serveStdio(() => {
  const server = new McpServer({
    name: "mcp-dev-agent",
    version: "1.0.0",
  });

  registerScanEnvSecrets(server, process.cwd());
  registerWcagTool(server);
  registerA11yPatchTool(server, process.cwd());
  return server;
});
