import { createInterface } from "node:readline/promises";
import { runQaAgent } from "./qa-agent.js";

const prompt = process.argv.slice(2).join(" ").trim();

if (!prompt) {
  console.error('Usage: npm run qa -- "Describe the QA task"');
  process.exitCode = 1;
} else if (!process.env.OPENAI_API_KEY?.trim()) {
  console.error("Set OPENAI_API_KEY in your environment before running the QA agent.");
  process.exitCode = 1;
} else {
  const terminal = createInterface({ input: process.stdin, output: process.stderr });

  try {
    const result = await runQaAgent({
      prompt,
      confirm: async (message) => {
        if (!process.stdin.isTTY) {
          return false;
        }

        const answer = await terminal.question(message + " [y/N] ");
        return answer.trim().toLowerCase() === "y";
      },
    });

    if (result.text) console.log(result.text);
    for (const patch of result.patches) console.log(patch);
    console.error("Agent steps: " + result.steps + "/15");
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  } finally {
    terminal.close();
  }
}
