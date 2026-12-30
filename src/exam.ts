// Usage: npm run exam -- <model> <en|pt> <verdict-first|reason-first> [runs] [parallel]
import { readFileSync, writeFileSync } from "node:fs";
import { ask, inParallel } from "./cli.ts";
import { question, readReply, system } from "./prompt.ts";
import type { Answer, Case, Lang, Order, Sheet } from "./types.ts";

const [model, lang, order, runs = "3", parallel = "2"] = process.argv.slice(2);
if (!model || (lang !== "en" && lang !== "pt") || (order !== "verdict-first" && order !== "reason-first")) {
  throw new Error("Usage: npm run exam -- <model> <en|pt> <verdict-first|reason-first> [runs] [parallel]");
}

const cases: Case[] = JSON.parse(readFileSync("cases.json", "utf8"));

const queue = Array.from({ length: Number(runs) }, (_, r) => cases.map((c) => ({ c, run: r + 1 }))).flat();
const answers: Answer[] = [];

await inParallel(queue, Number(parallel), async (job) => {
  const reply = await ask(model, system(lang, order), question(job.c, lang));
  answers.push({ case: job.c.id, run: job.run, ...readReply(reply.text) });
});
const position = new Map(cases.map((c, i) => [c.id, i]));
answers.sort((a, b) => a.run - b.run || position.get(a.case)! - position.get(b.case)!);
const sheet: Sheet = { model, lang, order, date: new Date().toISOString().slice(0, 10), answers };
writeFileSync(`results/${order}.${model}.${lang}.json`, JSON.stringify(sheet, null, 2) + "\n");
console.log(`${order} ${model} ${lang}: ${answers.length} answers saved`);
