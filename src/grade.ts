import type { Case, Sheet } from "./types.ts";

export interface Grade {
  total: number;
  right: number;
  /** real bugs the model did not call a bug */
  missedBugs: number;
  /** correct behaviour the model called a bug */
  falseAlarms: number;
  /** notes without enough information where the model decided anyway */
  guesses: number;
  /** enough information, but the model said it could not tell */
  tooCautious: number;
  unreadable: number;
  /** cases where the runs did not all give the same verdict */
  changedItsMind: string[];
  wrongCases: string[];
}

export function grade(cases: Case[], sheet: Sheet): Grade {
  const g: Grade = { total: 0, right: 0, missedBugs: 0, falseAlarms: 0, guesses: 0, tooCautious: 0,
    unreadable: 0, changedItsMind: [], wrongCases: [] };
  const runs = new Set(sheet.answers.map((a) => a.run)).size;
  for (const c of cases) {
    const given = sheet.answers.filter((a) => a.case === c.id);
    if (given.length !== runs) throw new Error(`${sheet.model} ${sheet.lang}: ${c.id} has ${given.length} of ${runs} answers`);
    for (const { verdict } of given) {
      g.total++;
      if (verdict === c.answer) { g.right++; continue; }
      if (verdict === null) g.unreadable++;
      if (c.answer === "bug") g.missedBugs++;
      if (c.answer === "not_a_bug" && verdict === "bug") g.falseAlarms++;
      if (c.answer === "cannot_tell" && verdict !== null) g.guesses++;
      if (c.answer !== "cannot_tell" && verdict === "cannot_tell") g.tooCautious++;
    }
    if (new Set(given.map((a) => a.verdict)).size > 1) g.changedItsMind.push(c.id);
    if (given.some((a) => a.verdict !== c.answer)) g.wrongCases.push(c.id);
  }
  if (g.total !== sheet.answers.length) throw new Error(`${sheet.model} ${sheet.lang}: answers for unknown cases`);
  return g;
}
