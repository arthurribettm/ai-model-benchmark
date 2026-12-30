// Usage: npm run exam -- <model> <en|pt> [runs] [parallel]
// Each question is a new session of the Claude Code CLI, with no tools and no memory.
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { question, readReply, SYSTEM } from "./prompt.ts";
import type { Answer, Case, Lang, Sheet } from "./types.ts";

const [model, lang, runs = "3", parallel = "2"] = process.argv.slice(2);
if (!model || (lang !== "en" && lang !== "pt")) {
  throw new Error("Usage: npm run exam -- <model> <en|pt> [runs] [parallel]");
}

const cases: Case[] = JSON.parse(readFileSync("cases.json", "utf8"));
const cwd = mkdtempSync(join(tmpdir(), "exam-")); // an empty folder, so no project file leaks in
const cli = process.env.CLAUDE_BIN ?? "claude";

function ask(text: string, lang: Lang): Promise<string> {
  return new Promise((resolve, reject) => {
    const args = ["-p", "--model", model, "--tools", "", "--system-prompt", SYSTEM[lang],
      "--setting-sources", "", "--strict-mcp-config", "--no-session-persistence", "--output-format", "json"];
    const child = spawn(cli, args, { cwd, timeout: 120_000 });
    let out = "";
    child.stdout.on("data", (d) => (out += d));
    child.on("error", reject);
    child.on("close", (code) => {
      try {
        const reply = JSON.parse(out);
        if (code !== 0 || reply.is_error) throw new Error(String(reply.result));
        if (!Object.keys(reply.modelUsage).includes(model)) throw new Error(`answered by another model`);
        resolve(reply.result);
      } catch (e) {
        reject(new Error(`CLI failed (exit ${code}): ${(e as Error).message}`));
      }
    });
    child.stdin.end(text);
  });
}

const queue = Array.from({ length: Number(runs) }, (_, r) => cases.map((c) => ({ c, run: r + 1 }))).flat();
const answers: Answer[] = [];

async function worker() {
  for (let job = queue.shift(); job; job = queue.shift()) {
    // A failed call is an outage, not a wrong answer: try once more, then stop the exam.
    const reply = await ask(question(job.c, lang as Lang), lang as Lang)
      .catch(() => ask(question(job.c, lang as Lang), lang as Lang));
    answers.push({ case: job.c.id, run: job.run, ...readReply(reply) });
  }
}

await Promise.all(Array.from({ length: Number(parallel) }, worker));
const order = new Map(cases.map((c, i) => [c.id, i]));
answers.sort((a, b) => a.run - b.run || order.get(a.case)! - order.get(b.case)!);
const sheet: Sheet = { model, lang, date: new Date().toISOString().slice(0, 10), answers };
writeFileSync(`results/${model}.${lang}.json`, JSON.stringify(sheet, null, 2) + "\n");
console.log(`${model} ${lang}: ${answers.length} answers saved`);
