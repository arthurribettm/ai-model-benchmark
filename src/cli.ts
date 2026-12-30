// One question, one new session of the Claude Code CLI, with no tools and no memory.
import { spawn } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const cwd = mkdtempSync(join(tmpdir(), "exam-")); // an empty folder, so no project file leaks in
const cli = process.env.CLAUDE_BIN ?? "claude";

export interface Reply { text: string; outputTokens: number; thinkingTokens: number }

function once(model: string, system: string, question: string): Promise<Reply> {
  return new Promise((resolve, reject) => {
    const args = ["-p", "--model", model, "--tools", "", "--system-prompt", system,
      "--setting-sources", "", "--strict-mcp-config", "--no-session-persistence", "--output-format", "json"];
    const child = spawn(cli, args, { cwd, timeout: 240_000 });
    let out = "";
    child.stdout.on("data", (d) => (out += d));
    child.on("error", reject);
    child.on("close", (code) => {
      try {
        const r = JSON.parse(out);
        if (code !== 0 || r.is_error) throw new Error(String(r.result));
        if (!Object.keys(r.modelUsage).includes(model)) throw new Error("answered by another model");
        resolve({ text: r.result, outputTokens: r.usage.output_tokens, thinkingTokens: r.usage.output_tokens_details?.thinking_tokens ?? 0 });
      } catch (e) {
        reject(new Error(`CLI failed (exit ${code}): ${(e as Error).message}`));
      }
    });
    child.stdin.end(question);
  });
}

/** A failed call is an outage, not a wrong answer: try once more, then stop. */
export const ask = (model: string, system: string, question: string) =>
  once(model, system, question).catch(() => once(model, system, question));

export async function inParallel<T>(jobs: T[], parallel: number, work: (job: T) => Promise<void>) {
  const queue = [...jobs];
  await Promise.all(Array.from({ length: parallel }, async () => {
    for (let job = queue.shift(); job !== undefined; job = queue.shift()) await work(job);
  }));
}
