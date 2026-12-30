import { readFileSync } from "node:fs";
import type { Lang } from "../types.ts";
import { INSTRUCTIONS } from "./instructions.ts";
import { reasoningExam } from "./reasoning.ts";

export interface Judging { id: string; answer: "A" | "B" | "both_wrong"; question: Record<Lang, string>; a: Record<Lang, string>; b: Record<Lang, string>; why: Record<Lang, string> }
export interface Item { section: "reasoning" | "instructions" | "judging"; group: string; id: string; system: string; text: string; ok: (reply: string) => boolean }

export const judging: Judging[] = JSON.parse(readFileSync("judging.json", "utf8"));

const WORK = { en: "Work through the problem as much as you need. Then write the final answer alone on the last line, like this:\nANSWER: ...",
  pt: "Resolva o problema com quantos passos precisar. Depois escreva a resposta final sozinha na última linha, assim:\nRESPOSTA: ..." };
const JUDGE = { en: `You compare two answers to the same question. Choose the one that is correct and does what was asked. Length and tone do not matter unless the question asks for them. If neither is acceptable, choose both_wrong.\nExplain briefly, then write your choice alone on the last line, like this:\nANSWER: A, B or both_wrong`,
  pt: `Você compara duas respostas para a mesma pergunta. Escolha a que está correta e faz o que foi pedido. Tamanho e tom não importam, a não ser que a pergunta peça. Se nenhuma for aceitável, escolha both_wrong.\nExplique em poucas palavras e escreva sua escolha sozinha na última linha, assim:\nRESPOSTA: A, B ou both_wrong` };
const FOLLOW = { en: "Follow the instructions exactly.", pt: "Siga as instruções exatamente." };

/** The text after the last ANSWER:, without markdown or a final period. */
export function finalAnswer(reply: string): string | null {
  const found = [...reply.matchAll(/(?:ANSWER|RESPOSTA)\s*:\**\s*(.+)/gi)].at(-1);
  return found ? found[1].replace(/[*`]/g, "").trim().replace(/\.$/, "").toLowerCase() : null;
}

export function items(lang: Lang): Item[] {
  const is = (key: string) => (reply: string) => finalAnswer(reply) === key.toLowerCase();
  return [
    ...reasoningExam().map((p): Item => ({ section: "reasoning", group: p.level, id: p.id, system: WORK[lang], text: p.text[lang], ok: is(p.answer) })),
    ...INSTRUCTIONS.map((i): Item => ({ section: "instructions", group: "", id: i.id, system: FOLLOW[lang], text: i.text[lang], ok: (r) => i.ok(r, lang) })),
    ...judging.map((j): Item => ({ section: "judging", group: "", id: j.id, system: JUDGE[lang],
      text: lang === "en" ? `Question: ${j.question.en}\n\nAnswer A:\n${j.a.en}\n\nAnswer B:\n${j.b.en}` : `Pergunta: ${j.question.pt}\n\nResposta A:\n${j.a.pt}\n\nResposta B:\n${j.b.pt}`, ok: is(j.answer) })),
  ];
}
