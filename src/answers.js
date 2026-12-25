/** Чистые функции проверки ответов. Не зависят от DOM и хранилища. */

export const DIFFICULTY_LABELS = Object.freeze({
  1: "Проще ЕГЭ",
  2: "Простая",
  3: "Средняя",
  4: "Сложная",
  5: "Сложнее ЕГЭ"
});

export function difficultyLabel(level) {
  return DIFFICULTY_LABELS[Number(level)] || `Уровень ${level}`;
}

export function plural(count, one, few, many) {
  const n = Math.abs(Number(count)) || 0;
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

/** Нормализация короткого ответа: Unicode, крайние пробелы, регистр, внутренние пробелы. */
export function normalizeAnswer(value) {
  return String(value ?? "")
    .normalize("NFKC")
    .trim()
    .replace(/\s+/gu, " ")
    .toLocaleLowerCase("ru");
}

/**
 * Проверяет ответ по типу разметки исходной карточки.
 * userAnswer: строка для text_match; массив строк для two/table.
 */
export function checkAnswer(answer, userAnswer) {
  if (!answer || typeof answer !== "object") return false;
  const expected = answer.correct;
  if (answer.type === "text_match") {
    return normalizeAnswer(userAnswer) === normalizeAnswer(expected);
  }
  if (answer.type === "ege_two_inputs_match") {
    if (!Array.isArray(userAnswer) || !Array.isArray(expected)) return false;
    return expected.every((value, index) => normalizeAnswer(userAnswer[index]) === normalizeAnswer(value));
  }
  if (answer.type === "table_match") {
    if (!Array.isArray(userAnswer) || !Array.isArray(expected)) return false;
    const expectedRows = expected
      .map((row) => (Array.isArray(row) ? row.map(normalizeAnswer) : [normalizeAnswer(row)]))
      .filter((row) => row.some((cell) => cell !== ""));
    const actualRows = userAnswer
      .map((row) => (Array.isArray(row) ? row.map(normalizeAnswer) : [normalizeAnswer(row)]))
      .filter((row) => row.some((cell) => cell !== ""));
    if (expectedRows.length !== actualRows.length) return false;
    return expectedRows.every((row, r) => row.length === actualRows[r].length && row.every((cell, c) => cell === actualRows[r][c]));
  }
  return false;
}

/** Строки эталонного ответа для кнопки «Показать эталон». */
export function formatCorrectAnswer(answer) {
  if (!answer || typeof answer !== "object") return [];
  if (answer.type === "text_match") return [String(answer.correct ?? "")];
  if (answer.type === "ege_two_inputs_match") return [answer.correct.join(" ; ")];
  if (answer.type === "table_match") {
    return answer.correct
      .filter((row) => Array.isArray(row) && row.some((cell) => String(cell).trim() !== ""))
      .map((row, index) => `${index + 1}) ${row.join(" ; ")}`);
  }
  return [];
}

/** Возвращает случайный элемент; random внедряется для тестируемости. */
export function pickRandom(items, random = Math.random) {
  if (!Array.isArray(items) || items.length === 0) return null;
  const index = Math.min(items.length - 1, Math.max(0, Math.floor(random() * items.length)));
  return items[index];
}
