// Usage: npm run exam -- <model> <en|pt> <verdict-first|reason-first> [runs] [parallel]
import { readFileSync, renameSync, writeFileSync } from "node:fs";
import { question, readReply, system } from "./prompt.ts";
import type { Case, Sheet } from "./types.ts";

const [model, lang, order, runs = "3", parallel = "2"] = process.argv.slice(2);
if (!model || (lang !== "en" && lang !== "pt") || (order !== "verdict-first" && order !== "reason-first")) {
  throw new Error("Usage: npm run exam -- <model> <en|pt> <verdict-first|reason-first> [runs] [parallel]");
}
const runCount = Number(runs);
const concurrency = Number(parallel);
if (!Number.isSafeInteger(runCount) || runCount < 1) throw new Error("runs must be an integer of at least 1");
if (!Number.isSafeInteger(concurrency) || concurrency < 1) throw new Error("parallel must be an integer of at least 1");

const cases: Case[] = JSON.parse(readFileSync("cases.json", "utf8"));
const { ask, inParallel } = await import("./cli.ts");

const queue = Array.from({ length: runCount }, (_, r) => cases.map((c) => ({ c, run: r + 1 }))).flat();
const position = new Map(cases.map((c, i) => [c.id, i]));
const sheet: Sheet = { model, lang, order, date: new Date().toISOString().slice(0, 10), answers: [] };
const file = `results/${order}.${model}.${lang}.json`;
const temporary = `${file}.${process.pid}.tmp`;
let failure: { error: unknown } | undefined;

await inParallel(queue, Math.min(concurrency, queue.length), async (job) => {
  if (failure) return;
  try {
    const reply = await ask(model, system(lang, order), question(job.c, lang));
    sheet.answers.push({ case: job.c.id, run: job.run, ...readReply(reply.text) });
    sheet.answers.sort((a, b) => a.run - b.run || position.get(a.case)! - position.get(b.case)!);
    // Replace the results only after the complete snapshot has been flushed.
    writeFileSync(temporary, JSON.stringify(sheet, null, 2) + "\n", { flush: true });
    renameSync(temporary, file);
  } catch (error) {
    // Stop asking new questions and let calls already in flight save their replies.
    failure ??= { error };
  }
});
if (failure) throw failure.error;
console.log(`${order} ${model} ${lang}: ${sheet.answers.length} answers saved`);
