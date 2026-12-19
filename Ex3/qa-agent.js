import { readFile, writeFile } from 'node:fs/promises';
import { createInterface } from 'node:readline/promises';
import { ToolLoopAgent, stepCountIs, tool } from 'ai';
import { google } from '@ai-sdk/google';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import * as z from 'zod/v4';
import { getLoginSnapshot } from './playwright-qa.js';
import { inspectLoginRuntime } from './devtools-qa.js';
if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
  throw new Error('Set GOOGLE_GENERATIVE_AI_API_KEY in this terminal first.');
}

const maxSteps = 20;
const componentFile = new URL('./components/LoginForm.html', import.meta.url);
const oldButton = '<button type="submit"><span aria-hidden="true">→</span></button>';
const newButton = '<button type="submit" aria-label="Đăng nhập"><span aria-hidden="true">→</span></button>';

const mcp = new Client(
  { name: 'ex3-qa-agent', version: '1.0.0' },
  { versionNegotiation: { mode: { pin: '2026-07-28' } } },
);

try {
  const endpoint = new URL('http://127.0.0.1:3001/mcp');
  console.log(`Connecting to MCP at ${endpoint}...`);
  await mcp.connect(new StreamableHTTPClientTransport(endpoint));
  console.log('Connected to MCP.');

  let reviewedSource;

  const agentSettings = {
    model: google('gemini-3.5-flash-lite'),
    instructions: [
      'Review the demo UI for accessibility. Respond in English.',
      'After an approval decision, summarize the outcome without requesting another patch.',
    ].join(' '),
    toolApproval: { applyPatch: 'user-approval' },
    tools: {
      inspect_login_accessibility: tool({
  description: 'Open the local login demo and capture its accessibility snapshot with Playwright MCP.',
  inputSchema: z.object({}),
  execute: async () => {
    console.log('MCP tool call: inspect_login_accessibility');
    return await getLoginSnapshot();
  },
}),
inspect_login_runtime: tool({
  description: 'Check console messages, network requests, and load performance for the local login demo.',
  inputSchema: z.object({}),
  execute: async () => {
    console.log('MCP tool call: inspect_login_runtime');
    return await inspectLoginRuntime();
  },
}),
      read_component: tool({
        description: 'Read the LoginForm HTML source over MCP.',
        inputSchema: z.object({ name: z.enum(['LoginForm']) }),
        execute: async ({ name }) => {
          console.log(`MCP tool call: read_component(${name})`);
          const result = await mcp.callTool({
            name: 'read_component',
            arguments: { name },
          });

          if (result.isError) {
            return result;
          }

          reviewedSource = result.structuredContent.source;
          return result.structuredContent;
        },
      }),

      applyPatch: tool({
        description: 'Add an accessible name to the icon-only LoginForm submit button.',
        inputSchema: z.object({ component: z.enum(['LoginForm']) }),
        execute: async () => {
          const currentSource = await readFile(componentFile, 'utf8');

          if (currentSource !== reviewedSource) {
            return { applied: false, message: 'The file changed after review. Run the agent again.' };
          }

          if (currentSource.split(oldButton).length !== 2) {
            return { applied: false, message: 'Expected exactly one matching button.' };
          }

          await writeFile(componentFile, currentSource.replace(oldButton, newButton), 'utf8');
          console.log('Patch applied to components/LoginForm.html.');
          return { applied: true };
        },
      }),
    },
  };

  const agent = new ToolLoopAgent({
    ...agentSettings,
    stopWhen: stepCountIs(maxSteps),
  });

  const messages = [{
    role: 'user',
content: 'Call inspect_login_accessibility, read_component for LoginForm, and inspect_login_runtime once each. Report the button accessible name, any console issues, the HTTP status of /demo, and the observed LCP. If INP is missing, say it was not measured. Request applyPatch only if the button has no accessible name.', }];

  console.log('Calling Gemini...');
  const result = await agent.generate({ messages });
  const approvals = result.content.filter(
    (part) => part.type === 'tool-approval-request' && !part.isAutomatic,
  );

  if (approvals.length === 0) {
    console.log(result.text || 'No patch was requested.');
  } else if (
    approvals.length !== 1
    || approvals[0].toolCall.toolName !== 'applyPatch'
    || reviewedSource?.split(oldButton).length !== 2
    || result.steps.length >= maxSteps
  ) {
    console.log('The patch could not be reviewed with the current source and step budget.');
  } else {
    const [approval] = approvals;
    console.log('\nApproval required for components/LoginForm.html');
    console.log(`- ${oldButton}`);
    console.log(`+ ${newButton}`);

    const terminal = createInterface({ input: process.stdin, output: process.stdout });
    let approved;

    try {
      const answer = await terminal.question('Type approve to apply the patch, or deny to cancel: ');
      approved = answer.trim().toLowerCase() === 'approve';
    } finally {
      terminal.close();
    }

    if (!approved) {
      console.log('Patch denied. No changes were written.');
    } else {
      const continuation = new ToolLoopAgent({
        ...agentSettings,
        stopWhen: stepCountIs(maxSteps - result.steps.length),
      });

      const completed = await continuation.generate({
        messages: [
          ...messages,
          ...result.responseMessages,
          {
            role: 'tool',
            content: [{
              type: 'tool-approval-response',
              approvalId: approval.approvalId,
              approved: true,
            }],
          },
        ],
      });

      if (completed.text) {
        console.log(completed.text);
      }
    }
  }
} finally {
  await mcp.close();
}