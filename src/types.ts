export const VERDICTS = ["bug", "not_a_bug", "cannot_tell"] as const;
export type Verdict = (typeof VERDICTS)[number];
export type Lang = "en" | "pt";
type Text = Record<Lang, string>;

export interface Case {
  id: string;
  answer: Verdict;
  rule: Text;
  seen: Text;
  why: Text;
}

export interface Answer {
  case: string;
  run: number;
  /** null means the reply could not be read as an answer. It counts as wrong. */
  verdict: Verdict | null;
  reason: string;
}

export interface Sheet {
  model: string;
  lang: Lang;
  date: string;
  answers: Answer[];
}
