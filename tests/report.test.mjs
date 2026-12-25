import test from "node:test";
import assert from "node:assert/strict";
import {
  REPORT_SCHEMA,
  answerShapeOf,
  formatStudentAnswer,
  makeReportStep,
  normalizeReportSnapshot,
  normalizeValues,
  sanitizeStudentLabel,
  stepOutcome,
  summarizeReportSteps,
  valuesAreEmpty
} from "../src/report.js";

test("answerShapeOf: хранит только форму ответа и никогда не копирует эталон", () => {
  assert.deepEqual(answerShapeOf({ type: "text_match", correct: "60" }), { type: "text_match" });
  assert.deepEqual(answerShapeOf({ type: "ege_two_inputs_match", correct: ["264", "7"] }), { type: "ege_two_inputs_match" });
  const table = answerShapeOf({ type: "table_match", correct: [["1913", "749"], ["1", "2"]], options: { rows: 2, columns: 2 } });
  assert.deepEqual(table, { type: "table_match", options: { rows: 2, columns: 2 } });
  assert.equal(JSON.stringify(table).includes("1913"), false);
  assert.equal(answerShapeOf(null).type, "unknown");
});

test("normalizeValues и formatStudentAnswer: текст, два поля и таблица", () => {
  assert.equal(normalizeValues({ type: "text_match" }, " 60 "), " 60 ");
  assert.deepEqual(normalizeValues({ type: "ege_two_inputs_match" }, ["264", undefined]), ["264", ""]);
  assert.deepEqual(normalizeValues({ type: "table_match", options: { rows: 2, columns: 2 } }, [["1913", "749"], ["1"]]), [["1913", "749"], ["1", ""]]);

  assert.deepEqual(formatStudentAnswer({ type: "text_match" }, "60"), { kind: "text", lines: ["60"], empty: false });
  assert.deepEqual(formatStudentAnswer({ type: "ege_two_inputs_match" }, ["264", "7"]), { kind: "two", lines: ["264", "7"], empty: false });
  assert.deepEqual(formatStudentAnswer({ type: "table_match", options: { rows: 1, columns: 2 } }, [["1913", "749"]]), { kind: "table", rows: [["1913", "749"]], empty: false });
  assert.equal(valuesAreEmpty({ type: "text_match" }, "   "), true);
  assert.equal(valuesAreEmpty({ type: "ege_two_inputs_match" }, [" ", ""]), true);
  assert.equal(valuesAreEmpty({ type: "ege_two_inputs_match" }, ["264", ""]), false);
  assert.equal(valuesAreEmpty({ type: "table_match", options: { rows: 1, columns: 2 } }, [["", ""]]), true);
  assert.equal(formatStudentAnswer({ type: "table_match", options: { rows: 1, columns: 2 } }, [["", "749"]]).empty, false);
});

test("makeReportStep: сохраняет условие, ответ, решение-черновик и попытки, но не эталон, подсказки и видео", () => {
  const task = {
    id: "task-1",
    variantNo: 20,
    level: "medium",
    source: "ФИПИ",
    category: "Асимметричный граф",
    testedSkill: "Граф",
    difficulty: 3,
    content: "На рисунке схема дорог **N-ского района**.",
    answer: { type: "text_match", correct: "60" },
    resources: [{ title: "26.txt", mime: "text/plain", bytes: 13439, path: "assets/tasks/files/secret.txt" }],
    hints: [{ markdown: "Подсказка" }],
    solutions: { method1: "Разбор" },
    videos: [{ title: "Видео", url: "https://example.test" }]
  };
  const meta = { number: 1, title: "Граф", variantNo: 20, level: "medium", source: "ФИПИ", category: "Асимметричный граф", difficulty: 3 };
  const step = makeReportStep(task, meta, {
    values: "60",
    status: "correct",
    checkedAt: "2026-12-25T18:10:00.000Z",
    updatedAt: "2026-12-25T18:10:00.000Z",
    attempts: [
      { values: "59", status: "wrong", at: "2026-12-25T18:09:00.000Z" },
      { values: "60", status: "correct", at: "2026-12-25T18:10:00.000Z" }
    ]
  }, "x = 60\nпроверка черновика");
  assert.equal(step.taskId, "task-1");
  assert.equal(step.number, 1);
  assert.equal(step.topic, "Граф");
  assert.equal(step.conditionMarkdown, task.content);
  assert.equal(step.response.scratch, "x = 60\nпроверка черновика");
  assert.equal(step.response.values, "60");
  assert.equal(step.response.attempts.length, 2);
  assert.deepEqual(step.answerShape, { type: "text_match" });
  assert.deepEqual(step.resources, [{ title: "26.txt", mime: "text/plain", bytes: 13439 }]);
  const serialized = JSON.stringify(step);
  assert.equal(serialized.includes("correct"), true, "слово correct допустимо только как статус проверки");
  assert.equal(serialized.includes('"correct":"'), false);
  assert.equal(serialized.includes("Подсказка"), false);
  assert.equal(serialized.includes("Разбор"), false);
  assert.equal(serialized.includes("example.test"), false);
  assert.equal(serialized.includes("secret.txt"), false);
});

test("makeReportStep: синтезирует попытку для старых записей без истории", () => {
  const step = makeReportStep(
    { id: "task-2", variantNo: 7, level: "easy", source: "", category: "", testedSkill: "", content: "Условие", answer: { type: "ege_two_inputs_match", correct: ["264", "7"] }, resources: [] },
    { number: 26, title: "Разбор данных", variantNo: 7, level: "easy" },
    { values: ["264", "7"], status: "correct", checkedAt: "2026-12-25T18:20:00.000Z", updatedAt: "2026-12-25T18:20:00.000Z" },
    ""
  );
  assert.equal(step.response.attempts.length, 1);
  assert.deepEqual(step.response.attempts[0].values, ["264", "7"]);
  assert.equal(step.response.attempts[0].status, "correct");
});

test("stepOutcome и summarizeReportSteps: совпало, не совпало, записан без проверки, без ответа", () => {
  const steps = [
    { answerShape: { type: "text_match" }, response: { values: "60", status: "correct" } },
    { answerShape: { type: "text_match" }, response: { values: "59", status: "wrong" } },
    { answerShape: { type: "text_match" }, response: { values: "60", status: "" } },
    { answerShape: { type: "text_match" }, response: { values: "", status: "" } }
  ];
  assert.deepEqual(steps.map((step) => stepOutcome(step).tone), ["correct", "wrong", "pending", "empty"]);
  assert.deepEqual(summarizeReportSteps(steps), { total: 4, correct: 1, wrong: 1, pending: 1, empty: 1, checked: 2, answered: 3 });
  assert.equal(summarizeReportSteps([]).total, 0);
});

test("normalizeReportSnapshot: принимает завершённый снимок и очищает лишние поля", () => {
  const raw = {
    schema: REPORT_SCHEMA,
    id: "report-1",
    status: "completed",
    completedAt: "2026-12-25T18:30:00.000Z",
    extra: "не сохраняется",
    steps: [
      {
        taskId: "task-1",
        number: 1,
        topic: "Граф",
        variantNo: 20,
        level: "medium",
        source: "ФИПИ",
        category: "Асимметричный граф",
        conditionMarkdown: "Условие",
        answerShape: { type: "text_match", correct: "60" },
        resources: [{ title: "26.txt", mime: "text/plain", bytes: 13439 }],
        correct: "60",
        response: {
          values: "60",
          status: "correct",
          checkedAt: "2026-12-25T18:10:00.000Z",
          updatedAt: "2026-12-25T18:10:00.000Z",
          scratch: "Черновик",
          attempts: [{ values: "60", status: "correct", at: "2026-12-25T18:10:00.000Z" }, { values: "x", status: "unknown" }],
          correct: "60"
        }
      }
    ]
  };
  const normalized = normalizeReportSnapshot(raw);
  assert.ok(normalized);
  assert.equal(normalized.status, "completed");
  assert.equal(normalized.steps.length, 1);
  assert.deepEqual(normalized.steps[0].answerShape, { type: "text_match" });
  assert.equal(normalized.steps[0].response.attempts.length, 1);
  const serialized = JSON.stringify(normalized);
  assert.equal(serialized.includes('"correct":"60"'), false);
  assert.equal(serialized.includes("extra"), false);
  assert.equal(serialized.includes('"correct"'), true, "статус проверки correct остаётся строкой статуса");
});

test("normalizeReportSnapshot: отклоняет повреждённые и неполные снимки", () => {
  assert.equal(normalizeReportSnapshot(null), null);
  assert.equal(normalizeReportSnapshot({ schema: 2, completedAt: "2026-12-25T18:30:00.000Z", steps: [{}] }), null);
  assert.equal(normalizeReportSnapshot({ schema: REPORT_SCHEMA, completedAt: "", steps: [{}] }), null);
  assert.equal(normalizeReportSnapshot({ schema: REPORT_SCHEMA, completedAt: "2026-12-25T18:30:00.000Z", steps: [] }), null);
  assert.equal(normalizeReportSnapshot({ schema: REPORT_SCHEMA, completedAt: "2026-12-25T18:30:00.000Z", steps: [{ taskId: "x", number: 99, answerShape: { type: "text_match" } }] }), null);
});

test("sanitizeStudentLabel: обрезает пробелы и ограничивает длину 80 символами", () => {
  assert.equal(sanitizeStudentLabel("  Алексей  "), "Алексей");
  assert.equal(sanitizeStudentLabel("я".repeat(120)).length, 80);
  assert.equal(sanitizeStudentLabel(null), "");
});
