// Usage: npm run bench -- <model> <en|pt> [parallel] [only]
// With [only], for example "stock|extreme", the matching questions are asked again and the other saved replies stay.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { ask, inParallel, type Reply } from "../cli.ts";
import { items } from "./sections.ts";

const [model, lang, parallel = "2", only = ""] = process.argv.slice(2);
if (!model || (lang !== "en" && lang !== "pt")) throw new Error("Usage: npm run bench -- <model> <en|pt> [parallel] [only]");

const exam = items(lang);
const filter = new RegExp(only);
const selected = exam.filter((q) => filter.test(q.section) || filter.test(q.id) || filter.test(`${q.section}/${q.id}`));
if (selected.length === 0) throw new Error(`No questions match [only] filter: ${only}`);

const file = `bench-results/${model}.${lang}.json`;
const replies: Record<string, Reply> = only && existsSync(file) ? JSON.parse(readFileSync(file, "utf8")).replies : {};
await inParallel(selected, Number(parallel), async (q) => { replies[`${q.section}/${q.id}`] = await ask(model, q.system, q.text); });
const keys = exam.map((q) => `${q.section}/${q.id}`).filter((key) => key in replies);
const sorted = Object.fromEntries(keys.map((key) => [key, replies[key]]));
writeFileSync(file, JSON.stringify({ model, lang, date: new Date().toISOString().slice(0, 10), replies: sorted }, null, 2) + "\n");
console.log(`${model} ${lang}: ${keys.length} answers saved`);
