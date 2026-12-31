[English](README.md) · [Português](README.pt-BR.md)

# AI model benchmark

[![CI](https://github.com/arthurribettm/ai-model-benchmark/actions/workflows/ci.yml/badge.svg)](https://github.com/arthurribettm/ai-model-benchmark/actions/workflows/ci.yml)

**This was the pilot.** The [larger study](https://github.com/arthurribettm/ai-qa-field-study), with a plan written before any test, is out.

A small benchmark I made to compare AI models at the work I care about: reasoning, following instructions, judging answers and finding bugs. Every question exists in English and Portuguese.

First match: Claude Opus 5.6 against Claude Sonnet 5.6.

| | Questions | Opus EN | Opus PT | Sonnet EN | Sonnet PT |
|---|---:|---:|---:|---:|---:|
| Reasoning | 44 | 44 | 44 | 44 | 44 |
| Following instructions | 12 | 12 | 12 | 10 | 11 |
| Judging answers | 12 | 12 | 12 | 12 | 12 |
| Bug or not, reason first | 30, three times | 90 | 90 | 90 | 90 |

**The scores are close, and that is a result too:** this exam is still too easy to rank these two. What I learned came from the details.

## What I learned

### 1. The first bug was in my own test

In the first run, both models failed the same stock problems. Two models making the same mistake is suspicious, so I checked the question before blaming them. One rule could be read in two ways, and all 16 "wrong" answers were exactly right under the other reading.

I rewrote the rule and asked those questions again: 48 out of 48. The old replies are in [`docs/ambiguous-rule`](docs/ambiguous-rule).

### 2. The order of the answer matters

In the bug section I tried two formats. The first time, the model had to write its verdict and then the reason. The second time, the reason came first. Nothing else changed.

| | Verdict first | Reason first |
|---|---:|---:|
| Opus 5.6 | 180/180 | 180/180 |
| Sonnet 5.6 | 174/180 | 180/180 |

**Sonnet's six misses were not bad math.** In all six the explanation was right and the verdict contradicted it. This is one of them:

> **Rule:** A coupon applies to the products only, never to shipping.
> **What happened:** Products: $80. Shipping: $20. Coupon: 10%. The total shown was $90.
>
> **Sonnet:** `not_a_bug`. "10% off the $80 products is $72, plus $20 shipping gives $92 if correct, but $90 was shown, which equals 10% off the $100 total, so this would break the rule."

If a program reads only the verdict, the bug goes through. I first thought the cause was having to answer before doing the math. I can't claim that: Sonnet can reason out of sight before it writes, and I did not record that here.

**What I take from it:** when an AI checks something for you, ask for the reason before the verdict, and keep both.

### 3. Exact limits are where Sonnet slipped

Asked for a paragraph with exactly 50 words, it wrote 51 in English and 51 in Portuguese. Asked for a sentence without the letter E, it wrote "jumped". Opus got these right. Each question was asked only once here, so take it as a hint, not a rule.

## The four sections

| Section | What it asks | Who grades |
|---|---|---|
| Reasoning | Track up to 200 swaps or stock changes, or find the only order that fits the clues | The key is computed by code. For swaps and stock, a test reads the text and solves it again |
| Following instructions | Exact word counts, forbidden letters, strict formats, a trap inside a text to translate | Code |
| Judging answers | Which answer is better, A, B or neither? The wrong one often sounds better | [Written key](ANSWER-KEY.md#judging-answers) |
| Bug or not | Does what happened break the rule, follow it, or is the note incomplete? | [Written key](ANSWER-KEY.md) |

## Read this with care

- **The written questions and keys were made with Claude Opus 5.6**, one of the models being tested. That could favor it. The reasoning answers do not depend on any AI.
- **It is small.** Reasoning, instructions and judging were asked once in each language.
- **I changed things along the way.** Besides the rule above, I added the extreme level after seeing that the first three were too easy, and ran the second bug format because of what the first one showed. The commits keep the order.
- **One of Sonnet's six misses in the bug section was a broken reply:** it answered `not_a_bug` and started a second answer. It counts as wrong.
- Tested on December 30, 2026, through the Claude Code CLI 2.1.358 with default settings and no tools. Another day or another setup may give different numbers.

## Run it

Needs Node 22.18 or newer. Grading the saved replies needs no AI:

```bash
npm ci
npm test
npm run score:bench   # reasoning, instructions and judging
npm run score         # bug or not
```

To test a model you need the [Claude Code CLI](https://code.claude.com/docs), signed in. This uses your plan or your credits, and replaces the saved replies for that model:

```bash
npm run bench -- claude-sonnet-5-6 en
npm run exam -- claude-sonnet-5-6 en reason-first
```

On Windows, set `CLAUDE_BIN` to the full path of `claude.exe`. To test another company's model, change [`src/cli.ts`](src/cli.ts), the only file that talks to one.

[MIT](LICENSE)
