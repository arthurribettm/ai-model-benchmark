import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test, type TestContext } from "node:test";
import { fileURLToPath } from "node:url";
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

function scratch(t: TestContext) {
  const cwd = mkdtempSync(join(tmpdir(), "benchmark-test-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  return cwd;
}

function runWithFake(cwd: string, script: string, args: string[], fake: string) {
  const cli = new URL("../src/cli.ts", import.meta.url).href;
  const source = `export { inParallel } from ${JSON.stringify(`${cli}?real`)};\n${fake}`;
  const hook = `import { registerHooks } from "node:module";
    registerHooks({ load(url, context, nextLoad) {
      if (url === ${JSON.stringify(cli)}) {
        return { format: "module", shortCircuit: true, source: ${JSON.stringify(source)} };
      }
      return nextLoad(url, context);
    } });`;
  const file = fileURLToPath(new URL(`../src/${script}`, import.meta.url));
  const result = spawnSync(process.execPath, ["--import", `data:text/javascript,${encodeURIComponent(hook)}`, file, ...args], {
    cwd, encoding: "utf8", timeout: 10_000,
  });
  assert.ifError(result.error);
  return result;
}

test("bench filters by section without a saved file and by id without losing other replies", (t) => {
  const cwd = scratch(t);
  copyFileSync("judging.json", join(cwd, "judging.json"));
  mkdirSync(join(cwd, "bench-results"));
  const file = join(cwd, "bench-results/fake.en.json");
  const run = (only: string, text: string) => runWithFake(cwd, "bench/run.ts", ["fake", "en", "2", only],
    `export async function ask() { return { text: ${JSON.stringify(text)}, outputTokens: 1, thinkingTokens: 0 }; }`);

  const section = run("instructions", "original");
  assert.equal(section.status, 0, section.stderr);
  const first = JSON.parse(readFileSync(file, "utf8")).replies;
  assert.equal(Object.keys(first).length, 12);
  assert.ok(Object.keys(first).every((key) => key.startsWith("instructions/")));

  const id = run("^seven-words$", "updated");
  assert.equal(id.status, 0, id.stderr);
  const saved = readFileSync(file, "utf8");
  assert.deepEqual(JSON.parse(saved).replies, {
    ...first, "instructions/seven-words": { ...first["instructions/seven-words"], text: "updated" },
  });

  const missing = run("^missing-question$", "unexpected");
  assert.equal(missing.status, 1);
  assert.match(missing.stderr, /No questions match .*missing-question/);
  assert.equal(readFileSync(file, "utf8"), saved);
});

test("exam rejects invalid runs and parallel before it reads cases or loads the CLI", (t) => {
  const cwd = scratch(t);
  const fake = 'throw new Error("CLI loaded unexpectedly"); export const ask = null;';
  for (const value of ["0", "-1", "1.5", "invalid", "Infinity"]) {
    for (const [runs, parallel, field] of [[value, "1", "runs"], ["1", value, "parallel"]]) {
      const result = runWithFake(cwd, "exam.ts", ["fake", "en", "verdict-first", runs, parallel], fake);
      assert.equal(result.status, 1);
      assert.match(result.stderr, new RegExp(`${field} must be an integer of at least 1`));
    }
  }
});

test("exam saves completed replies before a failure and waits for calls already in flight", (t) => {
  const cwd = scratch(t);
  writeFileSync(join(cwd, "cases.json"), JSON.stringify(cases.slice(0, 4)));
  mkdirSync(join(cwd, "results"));
  const file = "results/verdict-first.fake.en.json";
  const result = runWithFake(cwd, "exam.ts", ["fake", "en", "verdict-first", "1", "2"], `
    import assert from "node:assert/strict";
    import { readFileSync } from "node:fs";
    let calls = 0;
    let finishSecond;
    export async function ask() {
      switch (++calls) {
        case 1: return { text: '{"verdict":"bug","reason":"first"}' };
        case 2:
          await new Promise((resolve) => { finishSecond = resolve; });
          return { text: '{"verdict":"not_a_bug","reason":"second"}' };
        case 3:
          setImmediate(finishSecond);
          assert.equal(JSON.parse(readFileSync(${JSON.stringify(file)}, "utf8")).answers.length, 1);
          throw new Error("fake CLI outage");
        default: throw new Error("unexpected extra question");
      }
    }
  `);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /fake CLI outage/);
  assert.deepEqual(JSON.parse(readFileSync(join(cwd, file), "utf8")).answers, [
    { case: cases[0].id, run: 1, verdict: "bug", reason: "first" },
    { case: cases[1].id, run: 1, verdict: "not_a_bug", reason: "second" },
  ]);
});

test("an interrupted exam write leaves the previous checkpoint readable", (t) => {
  const cwd = scratch(t);
  writeFileSync(join(cwd, "cases.json"), JSON.stringify(cases.slice(0, 2)));
  mkdirSync(join(cwd, "results"));
  const result = runWithFake(cwd, "exam.ts", ["fake", "en", "verdict-first", "1", "1"], `
    import fs from "node:fs";
    import { syncBuiltinESMExports } from "node:module";
    const write = fs.writeFileSync;
    let writes = 0;
    fs.writeFileSync = (file, content, options) => {
      if (++writes === 2) {
        write(file, content.slice(0, 12), options);
        process.exit(23);
      }
      write(file, content, options);
    };
    syncBuiltinESMExports();
    export async function ask() { return { text: '{"verdict":"bug","reason":"saved"}' }; }
  `);
  assert.equal(result.status, 23, result.stderr);
  const file = join(cwd, "results/verdict-first.fake.en.json");
  assert.deepEqual(JSON.parse(readFileSync(file, "utf8")).answers, [
    { case: cases[0].id, run: 1, verdict: "bug", reason: "saved" },
  ]);
});
