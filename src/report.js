/** Чистые функции отчёта для преподавателя: снимок шага, статусы, ответы и сводка. */

export const REPORT_SCHEMA = 1;

const str = (value) => (typeof value === "string" ? value : "");

/** Описание формы ответа без эталона: в отчёт и снимок не попадает правильный ответ. */
export function answerShapeOf(answer) {
  if (!answer || typeof answer !== "object") return { type: "unknown" };
  if (answer.type === "text_match") return { type: "text_match" };
  if (answer.type === "ege_two_inputs_match") return { type: "ege_two_inputs_match" };
  if (answer.type === "table_match") {
    const correct = Array.isArray(answer.correct) ? answer.correct : [];
    const rows = Math.max(1, Number(answer.options?.rows) || correct.length || 1);
    const cols = Math.max(1, Number(answer.options?.columns) || (Array.isArray(correct[0]) ? correct[0].length : 0) || 1);
    return { type: "table_match", options: { rows, columns: cols } };
  }
  return { type: str(answer.type) || "unknown" };
}

/** Приводит ответ ученика к стабильной форме выбранного типа. */
export function normalizeValues(shape, values) {
  const type = shape?.type;
  if (type === "text_match") return typeof values === "string" ? values : "";
  if (type === "ege_two_inputs_match") {
    return Array.isArray(values) ? [String(values[0] ?? ""), String(values[1] ?? "")] : ["", ""];
  }
  if (type === "table_match") {
    const rows = Math.max(1, Number(shape.options?.rows) || 1);
    const cols = Math.max(1, Number(shape.options?.columns) || 1);
    const source = Array.isArray(values) ? values : [];
    return Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => String(source[r]?.[c] ?? "")));
  }
  return "";
}

export function valuesAreEmpty(shape, values) {
  const normalized = normalizeValues(shape, values);
  if (shape?.type === "text_match") return !normalized.trim();
  if (shape?.type === "ege_two_inputs_match") return normalized.every((item) => !item.trim());
  if (shape?.type === "table_match") return normalized.every((row) => row.every((item) => !item.trim()));
  return true;
}

/** Разбор ответа ученика для показа в отчёте: текст, два поля или таблица. */
export function formatStudentAnswer(shape, values) {
  const normalized = normalizeValues(shape, values);
  if (shape?.type === "text_match") return { kind: "text", lines: [normalized], empty: !normalized.trim() };
  if (shape?.type === "ege_two_inputs_match") return { kind: "two", lines: normalized.slice(0, 2), empty: normalized.every((item) => !item.trim()) };
  if (shape?.type === "table_match") return { kind: "table", rows: normalized, empty: normalized.every((row) => row.every((item) => !item.trim())) };
  return { kind: "unknown", lines: [], empty: true };
}

export function sanitizeStudentLabel(value) {
  return String(value ?? "").trim().slice(0, 80);
}

/** Снимок одного шага маршрута. В нём сохраняется условие и работа ученика, но не эталон. */
export function makeReportStep(task, meta, record, scratch) {
  const shape = answerShapeOf(task.answer);
  const response = record && typeof record === "object" ? record : {};
  const values = normalizeValues(shape, response.values);
  const status = response.status === "correct" || response.status === "wrong" ? response.status : "";
  const attempts = (Array.isArray(response.attempts) ? response.attempts : []).filter((item) => item && (item.status === "correct" || item.status === "wrong")).map((item) => ({
    values: normalizeValues(shape, item.values),
    status: item.status,
    at: str(item.at) || null
  }));
  if (!attempts.length && status) {
    attempts.push({ values, status, at: str(response.checkedAt) || str(response.updatedAt) || null });
  }
  return {
    taskId: task.id,
    number: meta.number,
    topic: str(meta.title) || str(task.testedSkill) || "Задание",
    variantNo: task.variantNo ?? meta.variantNo ?? null,
    level: task.level || meta.level || "medium",
    source: str(task.source) || str(meta.source),
    category: str(task.category) || str(meta.category),
    testedSkill: str(task.testedSkill),
    difficulty: task.difficulty ?? meta.difficulty ?? null,
    conditionMarkdown: str(task.content),
    resources: (Array.isArray(task.resources) ? task.resources : []).map((file) => ({
      title: str(file.title),
      mime: str(file.mime),
      bytes: Math.max(0, Number(file.bytes) || 0)
    })),
    answerShape: shape,
    response: {
      values,
      status,
      checkedAt: str(response.checkedAt) || null,
      updatedAt: str(response.updatedAt) || null,
      scratch: str(scratch),
      attempts
    }
  };
}

export function stepOutcome(step) {
  const status = step?.response?.status;
  if (status === "correct") return { tone: "correct", label: "Совпало с эталоном" };
  if (status === "wrong") return { tone: "wrong", label: "Не совпало с эталоном" };
  if (valuesAreEmpty(step?.answerShape, step?.response?.values)) return { tone: "empty", label: "Нет ответа" };
  return { tone: "pending", label: "Ответ записан, проверка не проводилась" };
}

export function summarizeReportSteps(steps) {
  const list = Array.isArray(steps) ? steps : [];
  const counts = { correct: 0, wrong: 0, pending: 0, empty: 0 };
  for (const step of list) counts[stepOutcome(step).tone] += 1;
  return {
    total: list.length,
    correct: counts.correct,
    wrong: counts.wrong,
    pending: counts.pending,
    empty: counts.empty,
    checked: counts.correct + counts.wrong,
    answered: list.length - counts.empty
  };
}

/** Сохранённый завершённый отчёт: проверяет структуру и возвращает безопасную копию. */
export function normalizeReportSnapshot(raw) {
  if (!raw || typeof raw !== "object" || raw.schema !== REPORT_SCHEMA || !Array.isArray(raw.steps) || !raw.steps.length) return null;
  const completedAt = str(raw.completedAt);
  if (!completedAt) return null;
  const steps = [];
  for (const item of raw.steps) {
    if (!item || typeof item !== "object" || typeof item.taskId !== "string" || !item.taskId) return null;
    const number = Number(item.number);
    if (!Number.isInteger(number) || number < 1 || number > 27) return null;
    const shape = answerShapeOf(item.answerShape);
    if (shape.type === "unknown") return null;
    const response = item.response && typeof item.response === "object" ? item.response : {};
    const status = response.status === "correct" || response.status === "wrong" ? response.status : "";
    const attempts = (Array.isArray(response.attempts) ? response.attempts : []).filter((attempt) => attempt && (attempt.status === "correct" || attempt.status === "wrong")).map((attempt) => ({
      values: normalizeValues(shape, attempt.values),
      status: attempt.status,
      at: str(attempt.at) || null
    }));
    steps.push({
      taskId: item.taskId,
      number,
      topic: str(item.topic) || "Задание",
      variantNo: Number.isFinite(Number(item.variantNo)) ? Number(item.variantNo) : null,
      level: ["easy", "medium", "hard"].includes(item.level) ? item.level : "medium",
      source: str(item.source),
      category: str(item.category),
      testedSkill: str(item.testedSkill),
      difficulty: Number.isFinite(Number(item.difficulty)) ? Number(item.difficulty) : null,
      conditionMarkdown: str(item.conditionMarkdown),
      resources: (Array.isArray(item.resources) ? item.resources : []).map((file) => ({ title: str(file.title), mime: str(file.mime), bytes: Math.max(0, Number(file.bytes) || 0) })).filter((file) => file.title),
      answerShape: shape,
      response: {
        values: normalizeValues(shape, response.values),
        status,
        checkedAt: str(response.checkedAt) || null,
        updatedAt: str(response.updatedAt) || null,
        scratch: str(response.scratch),
        attempts
      }
    });
  }
  return {
    schema: REPORT_SCHEMA,
    id: str(raw.id) || `report-${completedAt}`,
    status: "completed",
    completedAt,
    steps
  };
}
