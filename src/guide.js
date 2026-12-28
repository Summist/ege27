import { guideHash, parseRoute } from "./router.js";
import { guideFigureHtml } from "./guide-figures.js";

export const GUIDE_FILES = Object.freeze(["01-05", "06-10", "11-15", "16-20", "21-24", "25-27"]);
const groups = [[1, 5], [6, 10], [11, 15], [16, 20], [21, 24], [25, 27]];
const cache = new Map();

export function guideFile(number) {
  const index = groups.findIndex(([first, last]) => number >= first && number <= last);
  if (index < 0 || !Number.isInteger(number)) throw new RangeError("Номер задания должен быть от 1 до 27.");
  return "./data/guide/" + GUIDE_FILES[index] + ".json";
}

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}

async function loadLesson(number) {
  const file = guideFile(number);
  if (!cache.has(file)) {
    const pending = fetch(file, {cache:"no-store"}).then(response => {
      if (!response.ok) throw new Error("Не удалось загрузить главу.");
      return response.json();
    }).then(data => {
      if (!Array.isArray(data)) throw new Error("Данные учебника повреждены.");
      return data;
    }).catch(error => {
      cache.delete(file);
      throw error;
    });
    cache.set(file, pending);
  }
  const lessons = await cache.get(file);
  const lesson = lessons.find(item => item.number === number);
  if (!lesson || lesson.methods?.length !== 2) throw new Error("Глава не найдена.");
  return lesson;
}

function numberNav(numbers, current) {
  return '<nav class="guide-number-grid" aria-label="Номера заданий">' + numbers.map(n =>
    '<a class="guide-number' + (n.number === current ? ' is-current' : '') + '" href="' + guideHash(n.number) + '" title="' + esc(n.title) + '" aria-label="Задание ' + n.number + ': ' + esc(n.title) + '"' +
    (n.number === current ? ' aria-current="page"' : '') + '>' + n.number + '</a>').join("") + '</nav>';
}

function diagramHtml(diagram) {
  if (!Array.isArray(diagram) || !diagram.length) return "";
  return '<figure class="guide-diagram"><figcaption>Схема шага</figcaption><ol>' +
    diagram.map(item => '<li>' + esc(item) + '</li>').join("") + '</ol></figure>';
}

export function lessonHtml(lesson, methodNumber, numberTitle) {
  const method = lesson.methods[methodNumber - 1];
  return '<article class="guide-paper" aria-labelledby="guide-chapter-title"><header class="guide-chapter"><p class="guide-chapter-meta">Задание ' + lesson.number + ' из 27</p>' +
    '<h2 id="guide-chapter-title">' + esc(numberTitle || lesson.title) + '</h2><p class="guide-intro">' + esc(lesson.intro) + '</p></header>' +
    '<section class="guide-example"><h3>Разберём пример</h3><p>' + esc(lesson.example.prompt) + '</p><small>Авторский учебный пример · два способа решения</small></section>' +
    '<h3 class="guide-method-label">Выбери способ решения</h3><nav class="guide-methods" aria-label="Способы решения">' +
    lesson.methods.map((m, i) => '<a href="' + guideHash(lesson.number, i + 1) + '" class="guide-method' + (i + 1 === methodNumber ? ' is-current' : '') + '"' +
      (i + 1 === methodNumber ? ' aria-current="page"' : '') + '><span>Способ ' + (i + 1) + '</span><strong>' + esc(m.title) + '</strong></a>').join("") +
    '</nav><section class="guide-method-body" aria-label="Пошаговое решение"><h3>' + esc(method.title) + '</h3><p class="guide-when">' + esc(method.when) + '</p>' + guideFigureHtml(lesson.number) + '<ol class="guide-steps">' +
    method.steps.map((step, index) => '<li class="guide-step"><span class="guide-step-number" aria-hidden="true">' + (index + 1) + '</span><div class="guide-step-content"><h4>' + esc(step.title) + '</h4><p>' + esc(step.text) + '</p>' +
      (step.code ? '<pre class="guide-code" tabindex="0"><code>' + esc(step.code) + '</code></pre>' : '') + diagramHtml(step.diagram) + '</div></li>').join("") +
    '</ol><div class="guide-result"><div><span>Результат</span><strong>' + esc(lesson.example.answer) + '</strong></div><p>' + esc(method.result) + '</p></div></section>' +
    '<aside class="guide-pitfalls"><h3>На что обратить внимание</h3><ul>' + lesson.pitfalls.map(p => '<li>' + esc(p) + '</li>').join("") +
    '</ul></aside><footer class="guide-footer"><div><strong>Теперь попробуй сам</strong><p>Открой варианты этого номера и примени выбранный способ.</p></div><button class="btn btn--primary" type="button" data-guide-practice>К заданиям №' + lesson.number + '</button></footer></article>';
}

let renderVersion = 0;
export async function renderGuide({route, main, numbers, showLoading, clearLoading, updateChrome, openPractice}) {
  const version = ++renderVersion;
  const previousChapter = main.querySelector(".guide-number.is-current");
  const sameChapter = Number(previousChapter?.textContent) === route.number;
  const previousScroll = sameChapter ? window.scrollY : 0;
  const focused = document.activeElement?.classList;
  const restoreFocus = focused?.contains("guide-method") ? ".guide-method.is-current" : focused?.contains("guide-number") ? ".guide-number.is-current" : null;
  const isCurrent = () => {
    const current = parseRoute(location.hash);
    return renderVersion === version && current.name === "guide" && current.number === route.number && current.method === route.method;
  };
  showLoading("guide");
  try {
    const lesson = await loadLesson(route.number);
    if (!isCurrent()) return;
    const numberTitle = numbers.find(n => n.number === route.number)?.title;
    main.innerHTML = '<div class="guide-page"><header class="guide-top"><div><h1>Решения заданий</h1><p>Учебник по информатике. Выбери номер и разберись, как решать такие задачи.</p></div><span class="guide-count">27 глав · 54 способа</span></header>' +
      numberNav(numbers, route.number) + lessonHtml(lesson, route.method, numberTitle) +
      '<nav class="guide-pagination" aria-label="Главы учебника">' +
      (route.number > 1 ? '<a href="' + guideHash(route.number-1) + '">← Задание ' + (route.number-1) + '</a>' : '<span></span>') +
      (route.number < 27 ? '<a href="' + guideHash(route.number+1) + '">Задание ' + (route.number+1) + ' →</a>' : '<span></span>') + '</nav></div>';
    main.querySelector("[data-guide-practice]").addEventListener("click", () => openPractice(route.number));
    clearLoading();
    updateChrome();
    if (restoreFocus) main.querySelector(restoreFocus)?.focus({preventScroll:true});
    window.scrollTo({top:previousScroll, behavior:"instant"});
  } catch (error) {
    if (!isCurrent()) return;
    main.innerHTML = '<div class="guide-page"><header class="guide-top"><h1>Решения заданий</h1></header>' + numberNav(numbers, route.number) + '<section class="guide-paper"><h2>Не удалось открыть главу</h2><p>Проверь подключение или попробуй загрузить ещё раз.</p><button class="btn btn--primary" type="button" data-guide-retry>Повторить</button></section></div>';
    main.querySelector("[data-guide-retry]").addEventListener("click", () => renderGuide({route, main, numbers, showLoading, clearLoading, updateChrome, openPractice}));
    clearLoading();
    updateChrome();
  }
}
