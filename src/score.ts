import { readdirSync, readFileSync } from "node:fs";
import { grade } from "./grade.ts";
import type { Case, Sheet } from "./types.ts";

const cases: Case[] = JSON.parse(readFileSync("cases.json", "utf8"));
const sheets: Sheet[] = readdirSync("results").filter((f) => f.endsWith(".json")).sort()
  .map((f) => JSON.parse(readFileSync(`results/${f}`, "utf8")));

console.log("| Asked first | Model | Language | Right | Missed bugs | False alarms | Guesses | Too cautious | Unreadable | Changed its mind |");
console.log("|---|---|---|---:|---:|---:|---:|---:|---:|---:|");
const graded = sheets.map((s) => ({ s, g: grade(cases, s) }));
for (const { s, g } of graded) {
  console.log(`| ${s.order.replace("-first", "")} | ${s.model} | ${s.lang} | ${g.right}/${g.total} | ${g.missedBugs} | ${g.falseAlarms} | ${g.guesses} | ${g.tooCautious} | ${g.unreadable} | ${g.changedItsMind.length} |`);
}
for (const { s, g } of graded) {
  for (const id of g.wrongCases) {
    const c = cases.find((x) => x.id === id)!;
    console.log(`\n${s.order} ${s.model} ${s.lang} · ${id} (key: ${c.answer})`);
    for (const a of s.answers.filter((x) => x.case === id)) console.log(`  run ${a.run}: ${a.verdict}: ${a.reason}`);
  }
}
