import { expect, test, vi } from "vitest";

vi.mock("@modelcontextprotocol/server/stdio", () => ({
  serveStdio: vi.fn(),
}));

test("writes startup logs to stderr and reserves stdout for MCP", async () => {
  const stdout = vi.spyOn(console, "log").mockImplementation(() => {});
  const stderr = vi.spyOn(console, "error").mockImplementation(() => {});

  try {
    await import("../src/index.js");

    expect(stdout).not.toHaveBeenCalled();
    expect(stderr).toHaveBeenCalledWith(
      "Ex4 MCP server is waiting for a client.",
    );
  } finally {
    vi.restoreAllMocks();
  }
});