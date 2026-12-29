import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { loadingHtml, numberGridSkeleton, finishSkeleton, printLoadingHtml, markLoadingImage } from "../src/skeleton.js";

test("каждый асинхронный маршрут получает свой макет без ложных интерактивных элементов", () => {
  for (const [kind, layout] of [["builder", "shelf-grid"], ["task", "work-paper"], ["report", "report-doc"], ["guide-index", "theory-index__paper"]]) {
    const html = loadingHtml(kind);
    assert.match(html, new RegExp(`data-skeleton="${kind}"`));
    assert.match(html, new RegExp(layout));
    assert.match(html, /role="status"/);
    assert.match(html, /aria-hidden="true"/);
    assert.doesNotMatch(html, /<(button|input|a)\b|tabindex=/);
  }
  assert.equal(loadingHtml("run"), loadingHtml("task"));
});

test("начальный HTML сразу показывает скелетон оглавления, без старого спиннера", async () => {
  const html = await readFile(new URL("../src/index.html", import.meta.url), "utf8");
  assert.ok(html.includes(loadingHtml("guide-index")));
  assert.doesNotMatch(html, /class="loader"/);
});

test("диалог всех заданий, завершение и окно печати имеют скелетоны", () => {
  assert.equal((numberGridSkeleton().match(/class="number-tile sk-tile"/g) || []).length, 27);
  assert.match(finishSkeleton(), /data-skeleton="finish"/);
  const print = printLoadingHtml();
  assert.match(print, /data-skeleton="report"/);
  assert.match(print, /prefers-reduced-motion/);
});

test("индикатор изображения снимается и при загрузке, и при ошибке; кеш не мигает", () => {
  class ImageMock extends EventTarget {
    constructor(complete) { super(); this.complete = complete; this.attributes = new Map(); }
    setAttribute(name, value) { this.attributes.set(name, value); }
    removeAttribute(name) { this.attributes.delete(name); }
    hasAttribute(name) { return this.attributes.has(name); }
  }
  for (const event of ["load", "error"]) {
    const image = new ImageMock(false);
    markLoadingImage(image);
    assert.equal(image.hasAttribute("data-image-loading"), true);
    image.dispatchEvent(new Event(event));
    assert.equal(image.hasAttribute("data-image-loading"), false);
  }
  const cached = new ImageMock(true);
  markLoadingImage(cached);
  assert.equal(cached.hasAttribute("data-image-loading"), false);
});
