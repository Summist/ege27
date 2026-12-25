/*
 * Собирает данные банка для статического сайта из локальной копии REA.
 * Запуск из корня рабочей папки: node scripts/build-bank.mjs
 * Скрипт не публикует материалы и не меняет REA.
 */
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const rea = path.join(root, "REA");
const out = path.join(root, "src", "data");
const numbersDir = path.join(out, "numbers");

const catalog = JSON.parse(fs.readFileSync(path.join(rea, "data", "catalog.json"), "utf8"));
fs.mkdirSync(numbersDir, { recursive: true });
fs.writeFileSync(path.join(out, "catalog.json"), JSON.stringify(catalog), "utf8");

const levelFor = (difficulty) => (Number(difficulty) <= 2 ? "easy" : Number(difficulty) === 3 ? "medium" : "hard");
let total = 0;
const report = [];

for (const entry of catalog.numbers) {
  const tasks = entry.tasks.map((meta, index) => {
    const source = JSON.parse(fs.readFileSync(path.join(rea, "data", "tasks", `${meta.id}.json`), "utf8"));
    return {
      ...source,
      number: entry.number,
      variantNo: index + 1,
      level: levelFor(source.difficulty ?? meta.d),
      source: source.source || meta.src || "",
      category: source.category || meta.cat || "",
      preview: String(source.preview || meta.preview || "").replace(/\s+/gu, " ").trim().slice(0, 180)
    };
  });
  const file = `${String(entry.number).padStart(2, "0")}.json`;
  fs.writeFileSync(path.join(numbersDir, file), JSON.stringify({ number: entry.number, title: entry.title, count: tasks.length, tasks }), "utf8");
  total += tasks.length;
  report.push(`${String(entry.number).padStart(2, "0")} ${entry.title}: ${tasks.length}`);
}

console.log(`Собрано ${total} заданий по ${catalog.numbers.length} номерам в src/data/numbers.`);
console.log(report.join("\n"));
