import { test } from "node:test";
import assert from "node:assert/strict";
import { SEED_EXAMS, SEED_QUESTIONS } from "@/lib/seedData";
import { evaluateAnswer } from "@/engine/answer-evaluator";
import { evaluateAndGenerateFullResult } from "@/engine/scoring-engine";
import type { Question } from "@/types/question";

/**
 * Every paper, every question: the report marks the key's option right and every other option
 * wrong, and an all-correct sitting scores the paper's full marks.
 */

const byId = new Map(SEED_QUESTIONS.map((q) => [q.id, q]));
const papers = SEED_EXAMS.map((exam) => ({ exam, questions: (exam.questionIds ?? []).map((id) => byId.get(id)) }));

const gradeInput = (exam: (typeof SEED_EXAMS)[number], questions: Question[], answers: Record<string, string>) => ({
    exam,
    questions,
    answers,
    timeSpentMap: {},
    student: { studentId: "s1", name: "Test Student", grade: 6 } as never,
    device: {} as never,
    startedAt: "2026-12-11T09:00:00.000Z",
    submittedAt: "2026-12-11T10:00:00.000Z",
  });
const grade = (exam: (typeof SEED_EXAMS)[number], questions: Question[], answers: Record<string, string>) =>
  evaluateAndGenerateFullResult(gradeInput(exam, questions, answers));

test("every paper's questions exist", () => {
  for (const { exam, questions } of papers) {
    const missing = (exam.questionIds ?? []).filter((_, i) => !questions[i]);
    assert.deepEqual(missing, [], `${exam.id} lists questions that don't exist`);
    assert.ok(questions.length > 0, `${exam.id} has no questions`);
  }
});

test("only the key's option is marked correct, on every question", () => {
  const faults: string[] = [];
  for (const { exam, questions } of papers) {
    for (const q of questions as Question[]) {
      const mc = q.multipleChoiceConfig;
      if (!mc) {
        faults.push(`${exam.id} ${q.id}: no options/key`);
        continue;
      }
      const ids = mc.options.map((o) => o.id);
      if (!ids.includes(mc.correctOptionId)) faults.push(`${exam.id} ${q.id}: key ${mc.correctOptionId} is not an option`);
      for (const id of ids) {
        const right = evaluateAnswer(q, { questionId: q.id, type: q.questionType, answer: id, timestamp: 0, timeSpentSeconds: 0 }).isCorrect;
        if (right !== (id === mc.correctOptionId)) faults.push(`${exam.id} ${q.id}: option ${id} marked ${right ? "right" : "wrong"} (key ${mc.correctOptionId})`);
      }
    }
  }
  assert.deepEqual(faults, []);
});

test("an all-correct sitting scores full marks; an all-wrong one scores zero", () => {
  for (const { exam, questions } of papers) {
    const qs = questions as Question[];
    const right = Object.fromEntries(qs.map((q) => [q.id, q.multipleChoiceConfig!.correctOptionId]));
    const wrong = Object.fromEntries(
      qs.map((q) => [q.id, q.multipleChoiceConfig!.options.find((o) => o.id !== q.multipleChoiceConfig!.correctOptionId)!.id])
    );
    const full = grade(exam, qs, right);
    const max = qs.reduce((s, q) => s + (q.marks || 1), 0);
    assert.equal(full.attempt.totalMarks, max, `${exam.id}: all correct should score ${max}`);
    assert.equal(full.report.correctAnswers, qs.length, `${exam.id}: all correct should count ${qs.length}`);
    const none = grade(exam, qs, wrong);
    assert.equal(none.attempt.totalMarks, 0, `${exam.id}: all wrong should score 0`);
    // The answer the report shows is the key's option, with its printed text.
    for (const item of full.report.questionResults) {
      const q = byId.get(item.questionId)!;
      const opt = q.multipleChoiceConfig!.options.find((o) => o.id === q.multipleChoiceConfig!.correctOptionId)!;
      assert.equal(item.correctAnswerFormatted, `Option ${opt.id}: ${opt.text}`, `${exam.id} ${q.id} report shows the wrong answer`);
    }
  }
});

test("a hint halves that question's marks, and costs nothing on a wrong answer", () => {
  const { exam, questions } = papers.find((p) => (p.questions as Question[]).some((q) => (q.marks || 1) >= 3))!;
  const qs = questions as Question[];
  const one = qs.find((q) => (q.marks || 1) === 1)!;
  const three = qs.find((q) => (q.marks || 1) >= 3)!;
  const max = qs.reduce((s, q) => s + (q.marks || 1), 0);
  const right = Object.fromEntries(qs.map((q) => [q.id, q.multipleChoiceConfig!.correctOptionId]));
  const run = (answers: Record<string, string>, hintsUsed: string[]) =>
    evaluateAndGenerateFullResult({ ...gradeInput(exam, qs, answers), hintsUsed }).attempt.totalMarks;

  assert.equal(run(right, [one.id, three.id]), max - 0.5 - 1.5);
  const wrongOne = { ...right, [one.id]: one.multipleChoiceConfig!.options.find((o) => o.id !== one.multipleChoiceConfig!.correctOptionId)!.id };
  assert.equal(run(wrongOne, [one.id]), max - 1, "a hinted wrong answer scores 0, with no further deduction");
});
