import { GoogleGenAI, mcpToTool } from '@google/genai';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';

const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
if (!apiKey) {
  throw new Error('Set GOOGLE_GENERATIVE_AI_API_KEY in this terminal first.');
}

const endpoint = new URL('http://127.0.0.1:3001/mcp');
const mcp = new Client(
  { name: 'ex3-genai-check', version: '1.0.0' },
  { versionNegotiation: { mode: { pin: '2026-07-28' } } },
);
const gemini = new GoogleGenAI({ apiKey });

try {
  await mcp.connect(new StreamableHTTPClientTransport(endpoint));

  let readSucceeded = false;
  const readOnlyClient = {
    async listTools(params) {
      const result = await mcp.listTools(params);
      return {
        ...result,
        tools: result.tools.filter((entry) => entry.name === 'read_component'),
      };
    },
    async callTool(params) {
      if (params.name !== 'read_component') {
        throw new Error('Only read_component is available in this check.');
      }

      console.log('GenAI MCP tool call: read_component');
      const result = await mcp.callTool(params);
      readSucceeded = !result.isError
        && typeof result.structuredContent?.source === 'string';
      return result;
    },
  };

  const response = await gemini.models.generateContent({
    model: 'gemini-3.5-flash-lite',
    contents: 'Call read_component with name set to LoginForm. From the returned HTML, report the submit button aria-label in one sentence.',
    config: {
      tools: [mcpToTool(readOnlyClient)],
      automaticFunctionCalling: { maximumRemoteCalls: 4 },
    },
  });

  if (!readSucceeded) {
    throw new Error('Gemini did not successfully read LoginForm over MCP.');
  }

  console.log(response.text);
  console.log('OK: Google GenAI called read_component over Streamable HTTP.');
} finally {
  await mcp.close();
}