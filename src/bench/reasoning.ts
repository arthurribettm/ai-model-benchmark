// Reasoning problems made by code. The answer key is computed, never written by an AI.
import type { Lang } from "../types.ts";

export type Level = "easy" | "medium" | "hard" | "extreme";
export interface Problem { id: string; kind: string; level: Level; text: Record<Lang, string>; answer: string }

const LEVELS: Level[] = ["easy", "medium", "hard"];
const PEOPLE = ["Ana", "Bruno", "Carla", "Diego", "Elisa", "Fabio", "Gilda", "Heitor"];

/** Small seeded generator, so the same seed always gives the same exam. */
export function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
type Rng = () => number;
const int = (r: Rng, min: number, max: number) => min + Math.floor(r() * (max - min + 1));
const pick = <T>(r: Rng, list: readonly T[]) => list[int(r, 0, list.length - 1)];
function shuffle<T>(r: Rng, list: readonly T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = int(r, 0, i); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// 1. Who ends up with what, after many swaps, some of them conditional.
const COLORS = [["red", "vermelha"], ["blue", "azul"], ["green", "verde"], ["yellow", "amarela"], ["white", "branca"]] as const;
export function swaps(r: Rng, level: Level) {
  const steps = { easy: 5, medium: 15, hard: 45, extreme: 200 }[level];
  const who = PEOPLE.slice(0, 5);
  const has = new Map(who.map((p, i) => [p, i]));
  const en = who.map((p, i) => `${p} has the ${COLORS[i][0]} ball.`), pt = who.map((p, i) => `${p} está com a bola ${COLORS[i][1]}.`);
  const swap = (a: string, b: string) => { const x = has.get(a)!; has.set(a, has.get(b)!); has.set(b, x); };
  for (let i = 1; i <= steps; i++) {
    const [a, b, c] = shuffle(r, who);
    if (r() < 0.4) {
      const color = int(r, 0, 4);
      en.push(`${i}. If ${a} has the ${COLORS[color][0]} ball, ${a} swaps balls with ${b}. Otherwise, ${b} swaps balls with ${c}.`);
      pt.push(`${i}. Se ${a} estiver com a bola ${COLORS[color][1]}, ${a} troca de bola com ${b}. Senão, ${b} troca de bola com ${c}.`);
      if (has.get(a) === color) swap(a, b); else swap(b, c);
    } else {
      en.push(`${i}. ${a} swaps balls with ${b}.`); pt.push(`${i}. ${a} troca de bola com ${b}.`);
      swap(a, b);
    }
  }
  const color = int(r, 0, 4);
  en.push(`At the end, who has the ${COLORS[color][0]} ball?`);
  pt.push(`No fim, quem está com a bola ${COLORS[color][1]}?`);
  return { text: { en: en.join("\n"), pt: pt.join("\n") }, answer: who.find((p) => has.get(p) === color)! };
}

// 2. A line of people described by clues. Only one order fits all of them.
interface Clue { en: string; pt: string; ok: (pos: Map<string, number>) => boolean }
export function orders(people: string[]): Map<string, number>[] {
  const out: Map<string, number>[] = [];
  const go = (left: string[], line: string[]) => {
    if (!left.length) out.push(new Map(line.map((p, i) => [p, i + 1])));
    for (const p of left) go(left.filter((x) => x !== p), [...line, p]);
  };
  go(people, []);
  return out;
}
export function line(r: Rng, level: Level) {
  const people = PEOPLE.slice(0, { easy: 4, medium: 6, hard: 8, extreme: 8 }[level]);
  const real = new Map(shuffle(r, people).map((p, i) => [p, i + 1]));
  const all = orders(people);
  const clue = (): Clue => {
    const [a, b] = shuffle(r, people), pa = real.get(a)!, pb = real.get(b)!, gap = Math.abs(pa - pb);
    const [x, y] = pa < pb ? [a, b] : [b, a];
    const kind = int(r, 0, 2);
    if (kind === 0) return { en: `${x} is somewhere ahead of ${y}.`, pt: `${x} está em algum lugar à frente de ${y}.`, ok: (m) => m.get(x)! < m.get(y)! };
    if (kind === 1 && gap > 1) return { en: `The number of people between ${a} and ${b} is exactly ${gap - 1}.`, pt: `O número de pessoas entre ${a} e ${b} é exatamente ${gap - 1}.`, ok: (m) => Math.abs(m.get(a)! - m.get(b)!) === gap };
    const not = pick(r, people.map((_, i) => i + 1).filter((n) => n !== pa));
    return { en: `${a} is not in position ${not}.`, pt: `${a} não está na posição ${not}.`, ok: (m) => m.get(a) !== not };
  };
  let clues: Clue[] = [], left = all;
  while (left.length > 1) {
    const c = clue(), next = left.filter((m) => c.ok(m));
    if (next.length < left.length) { clues.push(c); left = next; }
  }
  // Drop every clue that is not needed, so the easy path is not given away.
  for (const c of [...clues]) {
    const rest = clues.filter((x) => x !== c);
    if (all.filter((m) => rest.every((x) => x.ok(m))).length === 1) clues = rest;
  }
  const n = people.length, ask = int(r, 1, n), list = (and: string) => `${people.slice(0, -1).join(", ")} ${and} ${people.at(-1)}`;
  return {
    clues, people,
    text: {
      en: `${list("and")} are standing in a line. Position 1 is the front and position ${n} is the back.\n${clues.map((c) => `- ${c.en}`).join("\n")}\nWho is in position ${ask}?`,
      pt: `${list("e")} estão em uma fila. A posição 1 é a primeira da frente e a posição ${n} é a última.\n${clues.map((c) => `- ${c.pt}`).join("\n")}\nQuem está na posição ${ask}?`,
    },
    answer: people.find((p) => real.get(p) === ask)!,
  };
}

// 3. A stock count where each line depends on the ones before it.
export function stock(r: Rng, level: Level) {
  const lines = { easy: 6, medium: 15, hard: 40, extreme: 200 }[level];
  let now = int(r, 30, 60), lastSale = 0;
  const en = [`A store starts with ${now} units. Rules:`, "- A sale larger than the current stock is refused and changes nothing.", "- A return adds back half of the last accepted sale, rounded down. But if there was already another return after that sale, or no sale was accepted yet, the return changes nothing.", "- A delivery is always added.", "Events:"];
  const pt = [`Uma loja começa com ${now} unidades. Regras:`, "- Uma venda maior que o estoque do momento é recusada e não muda nada.", "- Uma devolução soma de volta metade da última venda aceita, arredondada para baixo. Mas, se já houve outra devolução depois dessa venda, ou se nenhuma venda foi aceita ainda, a devolução não muda nada.", "- Uma entrega é sempre somada.", "Acontecimentos:"];
  for (let i = 1; i <= lines; i++) {
    const x = r();
    if (x < 0.55) {
      const q = int(r, 5, 45);
      en.push(`${i}. Sale of ${q}.`); pt.push(`${i}. Venda de ${q}.`);
      if (q <= now) { now -= q; lastSale = q; }
    } else if (x < 0.75) {
      en.push(`${i}. Return.`); pt.push(`${i}. Devolução.`);
      now += Math.floor(lastSale / 2); lastSale = 0;
    } else {
      const q = int(r, 5, 40);
      en.push(`${i}. Delivery of ${q}.`); pt.push(`${i}. Entrega de ${q}.`); now += q;
    }
  }
  en.push("How many units are left?");
  pt.push("Quantas unidades sobraram?");
  return { text: { en: en.join("\n"), pt: pt.join("\n") }, answer: String(now) };
}

export function reasoningExam(seed = 2026, each = 4): Problem[] {
  const r = random(seed), out: Problem[] = [];
  for (const [kind, make] of Object.entries({ swaps, line, stock }))
    for (const level of LEVELS)
      for (let i = 1; i <= each; i++) {
        const { text, answer } = make(r, level);
        out.push({ id: `${kind}-${level}-${i}`, kind, level, text, answer });
      }
  // "line" stays out of this level: checking every order of 9 or more people gets slow.
  const more = random(seed + 1);
  for (const [kind, make] of Object.entries({ swaps, stock }))
    for (let i = 1; i <= each; i++) {
      const { text, answer } = make(more, "extreme");
      out.push({ id: `${kind}-extreme-${i}`, kind, level: "extreme", text, answer });
    }
  return out;
}
