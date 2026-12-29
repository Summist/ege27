import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { parseRoute, guideHash } from "../src/router.js";
import { guideFile, GUIDE_FILES, lessonHtml } from "../src/guide.js";
import { guideFigureHtml } from "../src/guide-figures.js";
import { loadingHtml } from "../src/skeleton.js";

const read = async path => JSON.parse((await readFile(new URL(path, import.meta.url), "utf8")).replace(/^\uFEFF/, ""));
const catalog = await read("../src/data/catalog.json");
const lessons = (await Promise.all(GUIDE_FILES.map(file => read("../src/data/guide/" + file + ".json")))).flat();

test("учебник содержит 27 номеров и не менее двух методов на каждый", () => {
  assert.deepEqual(lessons.map(l => l.number), Array.from({length:27}, (_,i) => i+1));
  assert.deepEqual(lessons.map(l => l.title), catalog.numbers.map(n => n.title));
  for (const l of lessons) {
    for (const value of [l.intro, l.example.prompt, l.example.answer]) assert.ok(typeof value === "string" && value.trim(), "Глава " + l.number);
    assert.equal(l.methods.length, l.number === 1 ? 3 : 2);
    assert.notEqual(l.methods[0].title, l.methods[1].title);
    assert.ok(l.pitfalls.length >= 2 && l.pitfalls.every(p => typeof p === "string" && p.trim()));
    for (const m of l.methods) {
      assert.ok(m.title && m.when && m.result);
      assert.ok(m.steps.length >= 3);
      for (const s of m.steps) {
        assert.ok(s.title && s.text);
        if (s.code) assert.equal(typeof s.code,"string");
        if (s.diagram) assert.ok(Array.isArray(s.diagram) && s.diagram.every(v => typeof v === "string"));
      }
    }
  }
});

test("для каждого номера и метода есть прямой URL, неверный номер отклоняется", () => {
  assert.deepEqual(parseRoute("#/guide"), {name:"guide", number:0, method:1});
  for (let number=1;number<=27;number++) for (let method=1;method<=(number===1?3:2);method++) {
    assert.deepEqual(parseRoute(guideHash(number,method)), {name:"guide",number,method});
    assert.ok(GUIDE_FILES.some(file => guideFile(number).endsWith(file+".json")));
  }
  for(const hash of ["#/guide/0", "#/guide/28", "#/guide/2/3"]) assert.equal(parseRoute(hash).name,"not-found");
  assert.throws(() => guideFile(28), RangeError);
});

test("каждый метод выводит свои шаги, результат и ссылку на второй способ", () => {
  for (const l of lessons) for (const method of l.methods.map((_,i)=>i+1)) {
    const html = lessonHtml(l,method);
    assert.equal((html.match(/class="guide-step"/g)||[]).length, l.methods[method-1].steps.length);
    assert.ok(html.includes('href="'+guideHash(l.number,method)+'" class="guide-method is-current" aria-current="page"'));
    assert.ok(html.includes("guide-result") && html.includes("data-guide-practice"));
  }
});

test("учебник экранирует пользовательский текст и код, скелетон не содержит ложных контролов", () => {
  const l = structuredClone(lessons[0]);
  l.methods[0].steps[0].code = '<script>alert(1)</script>';
  l.example.prompt = "<img onerror=alert(1)>";
  const html = lessonHtml(l,1);
  assert.ok(html.includes("&lt;script&gt;") && html.includes("&lt;img"));
  assert.ok(!html.includes("<script>") && !html.includes("<img "));
  const skeleton = loadingHtml("guide");
  assert.ok(skeleton.includes('data-skeleton="guide"') && skeleton.includes('aria-hidden="true"'));
  assert.ok(!/<(?:button|a|input|select)\b/i.test(skeleton));
});

test("каждый номер имеет собственную локальную иллюстрацию", () => {
  for (const lesson of lessons) {
    const html = guideFigureHtml(lesson.number);
    assert.ok(html.includes('data-guide-figure="' + lesson.number + '"'));
    assert.ok(html.includes("<figcaption>") && html.includes("gf-note"));
    assert.ok(!/<img\b|<script\b|https?:\/\/(?!www\.w3\.org\/2000\/svg)/i.test(html));
    assert.ok(lessonHtml(lesson, 1).includes(html));
  }
  assert.equal(guideFigureHtml(0), "");
});