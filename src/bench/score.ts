// Grades the saved replies again, from scratch. No AI is used here.
import { readdirSync, readFileSync } from "node:fs";
import { finalAnswer, items } from "./sections.ts";

console.log("| Model | Language | Easy | Medium | Hard | Extreme | Instructions | Judging | Output tokens |\n|---|---|---:|---:|---:|---:|---:|---:|---:|");
const misses: string[] = [];
for (const f of readdirSync("bench-results").sort()) {
  const { model, lang, replies } = JSON.parse(readFileSync(`bench-results/${f}`, "utf8"));
  const exam = items(lang);
  if (Object.keys(replies).length !== exam.length) throw new Error(`${f}: expected ${exam.length} replies`);
  let tokens = 0;
  const count: Record<string, [number, number]> = {};
  for (const q of exam) {
    const reply = replies[`${q.section}/${q.id}`];
    if (!reply) throw new Error(`${f}: no reply for ${q.id}`);
    tokens += reply.outputTokens;
    const c = (count[q.group || q.section] ??= [0, 0]);
    c[1]++;
    if (q.ok(reply.text)) c[0]++;
    else misses.push(`${model} ${lang} ${q.section}/${q.id}: ${q.section === "instructions" ? JSON.stringify(reply.text) : finalAnswer(reply.text)}`);
  }
  const cell = (k: string) => count[k].join("/");
  console.log(`| ${model} | ${lang} | ${["easy", "medium", "hard", "extreme", "instructions", "judging"].map(cell).join(" | ")} | ${tokens} |`);
}
if (misses.length) console.log("\nMissed:\n" + misses.join("\n"));
