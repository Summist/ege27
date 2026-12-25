/*
 * Проверяет собранный банк в src/data и локальные ассеты.
 * Запуск: node scripts/validate-bank.mjs
 */
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const src = path.join(root, "src");
const catalog = JSON.parse(fs.readFileSync(path.join(src, "data", "catalog.json"), "utf8"));
const errors = [];
const ids = new Set();
let total = 0;
let assets = 0;
const types = new Map();

function fail(message) { errors.push(message); }

if (catalog.numbers.length !== 27) fail(`Ожидалось 27 номеров, получено ${catalog.numbers.length}`);
for (const entry of catalog.numbers) {
  const file = path.join(src, "data", "numbers", `${String(entry.number).padStart(2, "0")}.json`);
  if (!fs.existsSync(file)) { fail(`Нет файла ${file}`); continue; }
  const bundle = JSON.parse(fs.readFileSync(file, "utf8"));
  if (bundle.number !== entry.number) fail(`Номер в файле ${file} не совпадает с каталогом`);
  if (bundle.tasks.length !== entry.count || bundle.tasks.length !== entry.tasks.length) fail(`Количество вариантов №${entry.number} не совпадает с каталогом`);
  for (const task of bundle.tasks) {
    total += 1;
    if (task.number !== entry.number) fail(`Задание ${task.id}: неверный номер`);
    if (ids.has(task.id)) fail(`Дублирующийся id ${task.id}`);
    ids.add(task.id);
    if (!task.content || typeof task.content !== "string") fail(`Задание ${task.id}: пустое условие`);
    if (!task.answer || typeof task.answer !== "object") { fail(`Задание ${task.id}: нет ответа`); continue; }
    types.set(task.answer.type, (types.get(task.answer.type) || 0) + 1);
    if (!["text_match", "ege_two_inputs_match", "table_match"].includes(task.answer.type)) fail(`Задание ${task.id}: неизвестный тип ответа ${task.answer.type}`);
    const refs = new Set();
    for (const match of task.content.matchAll(/!\[[^\]]*\]\(\s*([^)\s]+)/g)) refs.add(match[1]);
    for (const match of task.content.matchAll(/<img[^>]*\bsrc\s*=\s*["']([^"']+)["']/gi)) refs.add(match[1]);
    for (const resource of task.resources || []) if (resource.path) refs.add(resource.path);
    for (const ref of refs) {
      if (/^(https?:|data:)/i.test(ref)) continue;
      const target = path.join(src, ref.replace(/^\.\//, ""));
      if (!fs.existsSync(target)) fail(`Задание ${task.id}: не найден ассет ${ref}`);
      else { assets += 1; if (fs.statSync(target).size === 0) fail(`Задание ${task.id}: пустой ассет ${ref}`); }
    }
  }
}

if (total !== 2039) fail(`Ожидалось 2039 заданий, получено ${total}`);
console.log(JSON.stringify({ numbers: catalog.numbers.length, tasks: total, uniqueIds: ids.size, assetReferences: assets, answerTypes: Object.fromEntries(types) }, null, 2));
if (errors.length) {
  console.error(`Ошибок: ${errors.length}`);
  for (const error of errors.slice(0, 30)) console.error(" - " + error);
  process.exit(1);
}
console.log("Банк и локальные ассеты в порядке.");
