import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { grade } from "../src/grade.ts";
import { question, readReply, system } from "../src/prompt.ts";
import { VERDICTS, type Case, type Sheet, type Verdict } from "../src/types.ts";

const cases: Case[] = JSON.parse(readFileSync("cases.json", "utf8"));
const sheet = (pick: (c: Case, run: number) => Verdict | null): Sheet => ({
  model: "fake", lang: "en", order: "verdict-first", date: "2026-01-01",
  answers: [1, 2].flatMap((run) => cases.map((c) => ({ case: c.id, run, verdict: pick(c, run), reason: "" }))),
});

test("the exam has 10 cases of each kind, unique and complete in both languages", () => {
  for (const v of VERDICTS) assert.equal(cases.filter((c) => c.answer === v).length, 10);
  assert.equal(new Set(cases.map((c) => c.id)).size, cases.length);
  for (const c of cases) for (const part of [c.rule, c.seen, c.why]) assert.ok(part.en.trim() && part.pt.trim(), c.id);
});

test("the question never shows the name, the answer or the explanation", () => {
  for (const c of cases) for (const lang of ["en", "pt"] as const) {
    const q = question(c, lang);
    assert.ok(!q.includes(c.id) && !q.includes(c.answer) && !q.includes(c.why[lang]), c.id);
  }
});

test("a perfect sheet gets full marks", () => {
  const g = grade(cases, sheet((c) => c.answer));
  assert.deepEqual([g.right, g.total, g.wrongCases.length, g.changedItsMind.length], [60, 60, 0, 0]);
});

test("each kind of mistake lands in its own column", () => {
  const always = (v: Verdict | null) => grade(cases, sheet(() => v));
  assert.deepEqual([always("bug").falseAlarms, always("bug").guesses, always("bug").missedBugs], [20, 20, 0]);
  assert.deepEqual([always("not_a_bug").missedBugs, always("not_a_bug").guesses], [20, 20]);
  assert.deepEqual([always("cannot_tell").tooCautious, always("cannot_tell").guesses], [40, 0]);
  assert.deepEqual([always(null).unreadable, always(null).right], [60, 0]);
});

test("a different verdict in another run is noticed", () => {
  const g = grade(cases, sheet((c, run) => (c === cases[0] && run === 2 ? "cannot_tell" : c.answer)));
  assert.deepEqual(g.changedItsMind, [cases[0].id]);
});

test("a missing or unknown answer stops the grading", () => {
  const missing = sheet((c) => c.answer);
  missing.answers.pop();
  assert.throws(() => grade(cases, missing), /1 of 2/);
  const extra = sheet((c) => c.answer);
  extra.answers.push({ case: "nope", run: 1, verdict: "bug", reason: "" });
  assert.throws(() => grade(cases, extra), /unknown/);
});

test("replies are read with or without text around the JSON", () => {
  assert.equal(readReply('```json\n{"verdict":"bug","reason":"x"}\n```').verdict, "bug");
  assert.equal(readReply('{"verdict":"maybe"}').verdict, null);
  assert.equal(readReply("I think it is a bug").verdict, null);
});

test("the two formats differ only in the order of the fields", () => {
  for (const lang of ["en", "pt"] as const) {
    const [v, r] = [system(lang, "verdict-first"), system(lang, "reason-first")];
    assert.notEqual(v, r);
    assert.deepEqual([...v].sort(), [...r].sort());
    assert.ok(v.lastIndexOf('"verdict"') < v.lastIndexOf('"reason"') && r.lastIndexOf('"reason"') < r.lastIndexOf('"verdict"'));
  }
});
