import { acceptedContent, inputRequired, type McpServer } from "@modelcontextprotocol/server";
import { randomUUID } from "node:crypto";
import { readFile, realpath, rename, rm, stat, writeFile } from "node:fs/promises";
import { dirname, extname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { z } from "zod";

const sourceExtensions = new Set([".htm", ".html", ".js", ".jsx", ".ts", ".tsx"]);
const excludedDirectories = new Set([".git", "node_modules", "dist", "build"]);
const writesInProgress = new Set<string>();

const patchSchema = z.strictObject({
  path: z.string().min(1).max(260),
  before: z.string().min(1).max(2000),
  after: z.string().min(1).max(2000),
});
const approvalSchema = z.object({
  approve: z.boolean().meta({ title: "Approve this exact file change" }),
});
type Patch = z.infer<typeof patchSchema>;

type PendingPatch = {
  patch: Patch;
  path: string;
  original: Buffer;
  updated: string;
  mode: number;
};

export function registerA11yPatchTool(server: McpServer, repositoryRoot: string) {
  const pending = new Map<string, PendingPatch>();

  server.registerTool("propose_a11y_patch", {
    description: "Applies one exact accessibility edit to a local source file after explicit human approval. The host must obtain user approval.",
    inputSchema: patchSchema,
    annotations: { readOnlyHint: false },
    _meta: { toolApproval: "user-approval" },
  }, async (patch, ctx) => {
    const approvalId = ctx.mcpReq.requestState<string>();
    if (approvalId !== undefined) {
      const proposal = pending.get(approvalId);
      pending.delete(approvalId);

      if (!proposal || proposal.patch.path !== patch.path ||
          proposal.patch.before !== patch.before || proposal.patch.after !== patch.after) {
        throw new Error("Approval expired or does not match this patch. Request approval again.");
      }

      const response = acceptedContent(ctx.mcpReq.inputResponses, "approval", approvalSchema);
      if (response?.approve !== true) {
        return { content: [{ type: "text", text: "Patch was not approved. No changes applied." }] };
      }

      await applyPatch(proposal, ctx.mcpReq.signal);
      return { content: [{ type: "text", text: "Applied approved patch to " + patch.path + "." }] };
    }

    if (pending.size >= 16) throw new Error("Too many patches are awaiting approval.");
    const proposal = await preparePatch(repositoryRoot, patch);
    if (pending.size >= 16) throw new Error("Too many patches are awaiting approval.");
    const id = randomUUID();
    pending.set(id, proposal);
    setTimeout(() => pending.delete(id), 5 * 60_000).unref();

    const line = proposal.original.toString("utf8").slice(
      0, proposal.original.toString("utf8").indexOf(patch.before),
    ).split("\n").length;
    const message = [
      "Apply this accessibility patch?",
      "File: " + JSON.stringify(relative(repositoryRoot, proposal.path)) + ", line " + line,
      "Before: " + JSON.stringify(patch.before),
      "After: " + JSON.stringify(patch.after),
      "Approve only if you want to write this exact change.",
    ].join("\n");

    return inputRequired({
      requestState: id,
      inputRequests: {
        approval: inputRequired.elicit({ message, requestedSchema: approvalSchema }),
      },
    });
  });
}

async function preparePatch(repositoryRoot: string, patch: Patch): Promise<PendingPatch> {
  if (isAbsolute(patch.path) || /[:\x00-\x1f]/.test(patch.path)) {
    throw new Error("Use a source file path relative to the repository root.");
  }
  if (patch.before === patch.after) throw new Error("The replacement must change the source.");

  const root = await realpath(repositoryRoot);
  const candidate = resolve(root, patch.path);
  assertSourcePath(root, candidate);
  const path = await realpath(candidate);
  assertSourcePath(root, path);

  const info = await stat(path);
  if (!info.isFile() || info.size > 1024 * 1024) {
    throw new Error("The patch target must be a regular source file at most 1 MiB.");
  }

  const original = await readFile(path);
  const text = original.toString("utf8");
  if (!Buffer.from(text, "utf8").equals(original)) throw new Error("The source file must be UTF-8.");

  const offset = text.indexOf(patch.before);
  if (offset < 0 || text.indexOf(patch.before, offset + 1) >= 0) {
    throw new Error("The original text must occur exactly once in the source file.");
  }

  const updated = text.slice(0, offset) + patch.after + text.slice(offset + patch.before.length);
  return { patch, path, original, updated, mode: info.mode & 0o777 };
}

function assertSourcePath(root: string, path: string) {
  const localPath = relative(root, path);
  if (isAbsolute(localPath) || localPath === ".." || localPath.startsWith(".." + sep) ||
      localPath.split(sep).some((part) => excludedDirectories.has(part.toLowerCase())) ||
      !sourceExtensions.has(extname(path).toLowerCase())) {
    throw new Error("Choose an HTML or JavaScript/TypeScript source file inside the repository.");
  }
}

async function applyPatch(proposal: PendingPatch, signal: AbortSignal) {
  const { path, original, updated, mode } = proposal;
  if (writesInProgress.has(path)) throw new Error("Another approved patch is writing this file.");
  writesInProgress.add(path);

  const temporary = join(dirname(path), ".hw5-a11y-" + randomUUID() + ".tmp");
  try {
    signal.throwIfAborted();
    if (await realpath(path) !== path) throw new Error("The source path changed. Review a new patch.");
    await writeFile(temporary, updated, { encoding: "utf8", flag: "wx", mode });

    if (await realpath(path) !== path || !(await readFile(path)).equals(original)) {
      throw new Error("The source changed after the proposal. Review a new patch.");
    }
    signal.throwIfAborted();
    await rename(temporary, path);
  } finally {
    writesInProgress.delete(path);
    await rm(temporary, { force: true });
  }
}
