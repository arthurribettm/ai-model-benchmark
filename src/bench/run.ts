// Usage: npm run bench -- <model> <en|pt> [parallel]
import { writeFileSync } from "node:fs";
import { ask, inParallel } from "../cli.ts";
import { items } from "./sections.ts";

const [model, lang, parallel = "2"] = process.argv.slice(2);
if (!model || (lang !== "en" && lang !== "pt")) throw new Error("Usage: npm run bench -- <model> <en|pt> [parallel]");

const exam = items(lang);
const replies: Record<string, { text: string; outputTokens: number; thinkingTokens: number }> = {};
await inParallel(exam, Number(parallel), async (q) => { replies[`${q.section}/${q.id}`] = await ask(model, q.system, q.text); });
const sorted = Object.fromEntries(exam.map((q) => [`${q.section}/${q.id}`, replies[`${q.section}/${q.id}`]]));
writeFileSync(`bench-results/${model}.${lang}.json`, JSON.stringify({ model, lang, date: new Date().toISOString().slice(0, 10), replies: sorted }, null, 2) + "\n");
console.log(`${model} ${lang}: ${exam.length} answers saved`);
