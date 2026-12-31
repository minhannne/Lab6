import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm, rmdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline/promises";
import { fileURLToPath } from "node:url";

const scenario = process.argv[2];
if (scenario !== "decline" && scenario !== "approve") {
  throw new Error("Usage: node scripts/check-patch-approval.mjs <decline|approve>");
}

const shouldApprove = scenario === "approve";
const before = "<button></button>";
const after = '<button aria-label="Save"></button>';
const root = await mkdtemp(join(tmpdir(), "hw5-patch-check-"));
const file = join(root, "demo.html");
const serverPath = fileURLToPath(new URL("../dist/server.js", import.meta.url));

try {
  await writeFile(file, before + "\n", "utf8");
  const server = spawn(process.execPath, [serverPath], {
    cwd: root,
    stdio: ["pipe", "pipe", "inherit"],
  });
  const closed = new Promise((resolve) => server.once("close", resolve));
  const lines = createInterface({ input: server.stdout });
  const messages = lines[Symbol.asyncIterator]();

  function send(message) {
    server.stdin.write(JSON.stringify({ jsonrpc: "2.0", ...message }) + "\n");
  }

  async function receive() {
    const { done, value } = await messages.next();
    assert.equal(done, false, "Server stopped without an MCP response.");
    return JSON.parse(value);
  }

  async function resultFor(id) {
    const response = await receive();
    assert.equal(response.id, id);
    assert.ok(response.result, JSON.stringify(response.error));
    assert.equal(response.result.isError ?? false, false, JSON.stringify(response.result));
    return response.result;
  }

  try {
    send({
      id: 1,
      method: "initialize",
      params: {
        protocolVersion: "2025-11-25",
        capabilities: { elicitation: { form: {} } },
        clientInfo: { name: "hw5-manual-check", version: "1.0.0" },
      },
    });
    assert.equal((await resultFor(1)).serverInfo.name, "mcp-dev-agent");
    send({ method: "notifications/initialized" });

    send({ id: 2, method: "tools/list", params: {} });
    const { tools } = await resultFor(2);
    assert.deepEqual(tools.map(({ name }) => name).sort(), [
      "audit_wcag_route", "propose_a11y_patch", "scan_env_secrets",
    ]);
    const patchTool = tools.find(({ name }) => name === "propose_a11y_patch");
    assert.equal(patchTool.annotations?.readOnlyHint, false);
    assert.equal(patchTool._meta?.toolApproval, "user-approval");

    send({
      id: 3,
      method: "tools/call",
      params: { name: patchTool.name, arguments: { path: "demo.html", before, after } },
    });
    const form = await receive();
    assert.equal(form.method, "elicitation/create", JSON.stringify(form));
    assert.equal(form.params.requestedSchema.properties.approve.type, "boolean");
    assert.equal(await readFile(file, "utf8"), before + "\n");
    console.log("\n" + form.params.message + "\n");

    const terminal = createInterface({ input: process.stdin, output: process.stdout });
    let answer;
    try {
      const prompt = shouldApprove ? "Nhập y để đồng ý: " : "Nhập n để từ chối: ";
      answer = (await terminal.question(prompt)).trim().toLowerCase();
    } finally {
      terminal.close();
    }

    const expectedAnswer = shouldApprove ? "y" : "n";
    const matchesScenario = answer === expectedAnswer;
    send({
      id: form.id,
      result: matchesScenario && shouldApprove
        ? { action: "accept", content: { approve: true } }
        : { action: "decline" },
    });
    const result = await resultFor(3);
    console.log(result.content[0].text);
    const actual = (await readFile(file, "utf8")).trimEnd();
    console.log("demo.html: " + actual);
    assert.equal(actual, matchesScenario && shouldApprove ? after : before);
    if (!matchesScenario) throw new Error("Chưa hoàn tất lượt kiểm tra. Hãy chạy lại và nhập " + expectedAnswer + ".");
    console.log("PASS: " + scenario);
  } finally {
    lines.close();
    server.stdin.end();
    server.kill();
    await closed;
  }
} finally {
  await rm(file, { force: true });
  await rmdir(root);
}
