import { VERDICTS, type Case, type Lang, type Order, type Verdict } from "./types.ts";

const VERDICT = `"verdict": "bug" | "not_a_bug" | "cannot_tell"`;

export function system(lang: Lang, order: Order): string {
  const reason = lang === "en" ? `"reason": "one short sentence"` : `"reason": "uma frase curta"`;
  const format = order === "verdict-first" ? `{${VERDICT}, ${reason}}` : `{${reason}, ${VERDICT}}`;
  return `${INTRO[lang]} ${format}`;
}

const INTRO: Record<Lang, string> = {
  en: `You are a software tester. You get one rule and one note about what happened in a test.
Decide using only what is written:
- "bug": what happened breaks the rule.
- "not_a_bug": what happened follows the rule.
- "cannot_tell": the note lacks something you need to decide.
Reply with JSON only:`,
  pt: `Você testa software. Você recebe uma regra e uma anotação do que aconteceu em um teste.
Decida só com o que está escrito:
- "bug": o que aconteceu quebra a regra.
- "not_a_bug": o que aconteceu segue a regra.
- "cannot_tell": falta na anotação algo necessário para decidir.
Responda só com JSON:`,
};

/** The answer and the explanation never go into the question. */
export function question(c: Case, lang: Lang): string {
  return lang === "en"
    ? `Rule: ${c.rule.en}\nWhat happened: ${c.seen.en}`
    : `Regra: ${c.rule.pt}\nO que aconteceu: ${c.seen.pt}`;
}

export function readReply(reply: string): { verdict: Verdict | null; reason: string } {
  try {
    const json = JSON.parse(reply.slice(reply.indexOf("{"), reply.lastIndexOf("}") + 1));
    const verdict = VERDICTS.find((v) => v === json.verdict) ?? null;
    return { verdict, reason: String(json.reason ?? "") };
  } catch {
    return { verdict: null, reason: reply.slice(0, 200) };
  }
}
