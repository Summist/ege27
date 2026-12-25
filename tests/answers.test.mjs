import test from "node:test";
import assert from "node:assert/strict";
import { checkAnswer, difficultyLabel, formatCorrectAnswer, normalizeAnswer, pickRandom, plural } from "../src/answers.js";

test("normalizeAnswer: регистр, юникодные пробелы, крайние и повторные пробелы", () => {
  assert.equal(normalizeAnswer("  264  7 \n"), "264 7");
  assert.equal(normalizeAnswer("  АБВ  "), "абв");
  assert.equal(normalizeAnswer("１２３"), "123");
  assert.equal(normalizeAnswer(null), "");
});

test("checkAnswer: короткий ответ", () => {
  const answer = { type: "text_match", correct: "42" };
  assert.equal(checkAnswer(answer, " 42 "), true);
  assert.equal(checkAnswer(answer, "41"), false);
  assert.equal(checkAnswer(answer, ""), false);
});

test("checkAnswer: два поля", () => {
  const answer = { type: "ege_two_inputs_match", correct: ["264", "7"] };
  assert.equal(checkAnswer(answer, ["264", "7"]), true);
  assert.equal(checkAnswer(answer, [" 264 ", "7\n"]), true);
  assert.equal(checkAnswer(answer, ["264", "8"]), false);
  assert.equal(checkAnswer(answer, ["264"]), false);
});

test("checkAnswer: таблица, пустые строки в конце не требуют заполнения", () => {
  const answer = { type: "table_match", correct: [["1913", "749"]] };
  assert.equal(checkAnswer(answer, [["1913", "749"], ["", ""]]), true);
  assert.equal(checkAnswer(answer, [["1913", "750"]]), false);
  assert.equal(checkAnswer(answer, [["1913", "749"], ["1", "2"]]), false);
});

test("formatCorrectAnswer: все три типа", () => {
  assert.deepEqual(formatCorrectAnswer({ type: "text_match", correct: "42" }), ["42"]);
  assert.deepEqual(formatCorrectAnswer({ type: "ege_two_inputs_match", correct: ["264", "7"] }), ["264 ; 7"]);
  assert.deepEqual(formatCorrectAnswer({ type: "table_match", correct: [["1913", "749"]] }), ["1) 1913 ; 749"]);
});

test("pickRandom и plural", () => {
  assert.equal(pickRandom([], () => 0.5), null);
  assert.equal(pickRandom(["a", "b", "c"], () => 0.99), "c");
  assert.equal(pickRandom(["a", "b"], () => 0), "a");
  assert.equal(plural(1, "вариант", "варианта", "вариантов"), "вариант");
  assert.equal(plural(3, "вариант", "варианта", "вариантов"), "варианта");
  assert.equal(plural(11, "вариант", "варианта", "вариантов"), "вариантов");
  assert.equal(plural(2039, "вариант", "варианта", "вариантов"), "вариантов");
});

test("difficultyLabel: исходные пять уровней", () => {
  assert.equal(difficultyLabel(1), "Проще ЕГЭ");
  assert.equal(difficultyLabel(3), "Средняя");
  assert.equal(difficultyLabel(5), "Сложнее ЕГЭ");
});
