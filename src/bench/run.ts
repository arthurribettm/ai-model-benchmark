// Usage: npm run bench -- <model> <en|pt> [parallel] [only]
// With [only], for example "stock|extreme", the matching questions are asked again and the other saved replies stay.
import { readFileSync, writeFileSync } from "node:fs";
import { ask, inParallel } from "../cli.ts";
import { items } from "./sections.ts";

const [model, lang, parallel = "2", only = ""] = process.argv.slice(2);
if (!model || (lang !== "en" && lang !== "pt")) throw new Error("Usage: npm run bench -- <model> <en|pt> [parallel]");

const exam = items(lang);
const file = `bench-results/${model}.${lang}.json`;
const replies: Record<string, { text: string; outputTokens: number; thinkingTokens: number }> = only ? JSON.parse(readFileSync(file, "utf8")).replies : {};
await inParallel(exam.filter((q) => new RegExp(only).test(q.id)), Number(parallel), async (q) => { replies[`${q.section}/${q.id}`] = await ask(model, q.system, q.text); });
const sorted = Object.fromEntries(exam.map((q) => [`${q.section}/${q.id}`, replies[`${q.section}/${q.id}`]]));
writeFileSync(file, JSON.stringify({ model, lang, date: new Date().toISOString().slice(0, 10), replies: sorted }, null, 2) + "\n");
console.log(`${model} ${lang}: ${exam.length} answers saved`);
