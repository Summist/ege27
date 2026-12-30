import { checkAnswer, difficultyLabel, formatCorrectAnswer, normalizeAnswer, pickRandom, plural } from "./answers.js";
import { mountMarkdown } from "./markdown.js";
import { REPORT_SCHEMA, answerShapeOf, formatStudentAnswer, makeReportStep, normalizeReportSnapshot, sanitizeStudentLabel, stepOutcome, summarizeReportSteps } from "./report.js";
import { parseRoute, routeHash, taskHash, guideHash } from "./router.js";
import { renderGuide } from "./guide.js";
import { paintContent, showSkeleton } from "./motion.js";
import {openRouteGenerator} from "./random-route.js";
import {animateTheme,settleThemeTransition,motionPreset} from "./motion-tokens.js";
import { initInteractions, captureInteractions } from "./interaction-motion.js";
import { createCoach } from "./coach.js";
import { bindBackToTop } from "./back-to-top.js";
import { updateRouteSignal } from "./route-signal.js";
import { mascotHtml, bitMarkHtml } from "./mascot.js";
import { loadingHtml, numberGridSkeleton, finishSkeleton, markLoadingImage, printLoadingHtml } from "./skeleton.js";

/* ───────────────────────── Константы и состояние ───────────────────────── */

const main = document.getElementById("main-content");
const coach = createCoach(main);
initInteractions(document);
const toastNode = document.getElementById("toast");

const KEYS = Object.freeze({
  route: "ege27:v2:route",
  progress: "ege27:v2:progress",
  builder: "ege27:v2:builder",
  theme: "ege27:v2:theme",
  lastReport: "ege27:v2:report:last",
  student: "ege27:v2:student",
  scratch: "ege27:v2:scratch:"
});

const LEVELS = ["easy", "medium", "hard"];
const LEVEL_TITLES = Object.freeze({ easy: "Лёгкий", medium: "Средний", hard: "Сложный" });
const LEVEL_SHORT = Object.freeze({ easy: "лёгкий", medium: "средний", hard: "сложный" });
const DIFFICULTY_ORDER = ["1", "2", "3", "4", "5"];

const state = {
  catalog: null,
  catalogLoading: true,
  byNumber: new Map(),
  byTask: new Map(),
  numbersData: new Map(),
  numberPromises: new Map(),
  progress: {},
  route: [],
  builder: { number: 1, level: "medium", filters: { query: "", category: "__all", difficulty: "all", source: "all" } },
  runUI: { scratchOpen: false, hintsOpen: false, videosOpen: false, markerOn: false },
  selectReturnFocus: null,
  mobileFiltersApplied: false,
  lastReport: null,
  studentLabel: "",
  reportView: "auto",
  reportModel: null,
  reportToken: 0,
  runTaskId: null,
  currentTask: null,
  pendingFocus: null,
  pendingSelection: null,
  scrollTutor: false,
  builderScroll: null,
  rendered: false
};

/* ───────────────────────── Иконки и утилиты ───────────────────────── */

const ICON_PATHS = {
  chevron: '<path d="m7 10 5 5 5-5"/>',
  arrowRight: '<path d="M4.5 12h14.5"/><path d="m13 5.5 6.5 6.5-6.5 6.5"/>',
  arrowLeft: '<path d="M19.5 12H5"/><path d="m11 5.5-6.5 6.5 6.5 6.5"/>',
  shuffle: '<path d="M3.5 7h3.2c4.8 0 5.6 10 10.4 10h3.4"/><path d="m17.5 14 3 3-3 3"/><path d="M3.5 17h3.2c1.6 0 2.8-1.1 3.8-2.5"/><path d="M13.8 8.8c1-1.1 2.1-1.8 3.3-1.8h3.4"/><path d="m17.5 4 3 3-3 3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="m5 12.5 4.3 4.3L19 7"/>',
  checkCircle: '<circle cx="12" cy="12" r="8.5"/><path d="m8.2 12.4 2.5 2.5 5-5.3"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  xCircle: '<circle cx="12" cy="12" r="8.5"/><path d="m9 9 6 6m0-6-6 6"/>',
  search: '<circle cx="10.7" cy="10.7" r="6.2"/><path d="m15.5 15.5 4.2 4.2"/>',
  edit: '<path d="m8 7-4 5 4 5M16 7l4 5-4 5M13.5 5l-3 14"/>',
  marker: '<path d="m14.5 4.5 5 5L8 21H3v-5L14.5 4.5Z"/><path d="m11.5 7.5 5 5"/>',
  bulb: '<path d="M9 18h6M10 21h4"/><path d="M8.2 15.2a6.5 6.5 0 1 1 7.6 0c-.6.5-.8 1.2-.8 2H9c0-.8-.2-1.5-.8-2Z"/>',
  play: '<path d="M8 5.5v13l11-6.5-11-6.5Z" fill="currentColor" stroke="none"/>',
  copy: '<rect x="8" y="8" width="11" height="11" rx="2.5"/><path d="M16 8V6.5A2.5 2.5 0 0 0 13.5 4h-7A2.5 2.5 0 0 0 4 6.5v7A2.5 2.5 0 0 0 6.5 16H8"/>',
  file: '<path d="M6 3.5h7l5 5v12H6z"/><path d="M13 3.5v5h5"/>',
  download: '<path d="M12 4v11m0 0-4-4m4 4 4-4M5 19h14"/>',
  external: '<path d="M13.5 5H19v5.5"/><path d="M19 5 10.5 13.5"/><path d="M18.5 14.5V18a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 18V6.5A1.5 1.5 0 0 1 6 5h3.5"/>',
  route: '<path d="M5 18c0-4 3-4 7-4s7 0 7-4-3-4-7-4H5"/><circle cx="5" cy="6" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="19" cy="10" r="2"/>',
  document: '<path d="M6 3.5h8l4 4v13H6z"/><path d="M14 3.5v4h4"/><path d="M9 12h6M9 16h6"/>'
  ,
  sliders: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'
};

function icon(name, size = 18) {
  return `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICON_PATHS[name] || ""}</svg>`;
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}

const pad2 = (value) => String(value).padStart(2, "0");
const levelTitle = (level) => LEVEL_TITLES[level] || "Средний";
const numberFile = (number) => `./data/numbers/${pad2(number)}.json`;
const isHttpUrl = (value) => /^https?:\/\//i.test(String(value ?? ""));

function formatBytes(bytes) {
  const value = Number(bytes);
  if (!Number.isFinite(value) || value <= 0) return "";
  if (value < 1024) return `${value} Б`;
  if (value < 1024 * 1024) return `${Math.round(value / 1024)} КБ`;
  return `${(value / (1024 * 1024)).toFixed(1).replace(".", ",")} МБ`;
}

/* ───────────────────────── Хранилище браузера ───────────────────────── */

function readStored(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw == null) return fallback;
    return JSON.parse(raw);
  } catch (error) {
    return fallback;
  }
}

function writeStored(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    return false;
  }
}

function validValues(task, values) {
  if (task.answer.type === "text_match") return typeof values === "string" ? values : "";
  if (task.answer.type === "ege_two_inputs_match") {
    return Array.isArray(values) ? [String(values[0] ?? ""), String(values[1] ?? "")] : ["", ""];
  }
  const rows = Math.max(1, Number(task.answer.options?.rows) || 1);
  const cols = Math.max(1, Number(task.answer.options?.columns) || 1);
  const source = Array.isArray(values) ? values : [];
  return Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => String(source[r]?.[c] ?? "")));
}

function getProgress(taskId) {
  return state.progress[taskId] || null;
}

function saveProgressRecord(taskId, values, status) {
  const previous = state.progress[taskId] || {};
  const now = new Date().toISOString();
  const attempts = Array.isArray(previous.attempts) ? previous.attempts.slice() : [];
  if (status === "correct" || status === "wrong") {
    const savedValues = Array.isArray(values) ? values.map((value) => (Array.isArray(value) ? value.slice() : String(value ?? ""))) : String(values ?? "");
    attempts.push({ values: savedValues, status, at: now });
  }
  state.progress[taskId] = {
    values,
    status: status || "",
    checkedAt: status ? now : previous.checkedAt || null,
    updatedAt: now,
    attempts: attempts.slice(-20)
  };
  writeStored(KEYS.progress, state.progress);
}

function loadScratch(taskId) {
  try {
    return localStorage.getItem(KEYS.scratch + taskId) || "";
  } catch (error) {
    return "";
  }
}

function saveScratch(taskId, text) {
  try {
    if (text) localStorage.setItem(KEYS.scratch + taskId, text);
    else localStorage.removeItem(KEYS.scratch + taskId);
  } catch (error) {
    /* хранилище недоступно — черновик останется только на экране */
  }
}

function saveRoute() {
  writeStored(KEYS.route, state.route);
}

function saveBuilder() {
  writeStored(KEYS.builder, state.builder);
}

function loadStoredState() {
  const rawProgress = readStored(KEYS.progress, {});
  state.progress = rawProgress && typeof rawProgress === "object" && !Array.isArray(rawProgress) ? rawProgress : {};
  state.lastReport = normalizeReportSnapshot(readStored(KEYS.lastReport, null));
  const storedStudent = readStored(KEYS.student, "");
  state.studentLabel = sanitizeStudentLabel(typeof storedStudent === "string" ? storedStudent : "");

  const rawRoute = readStored(KEYS.route, []);
  const seen = new Set();
  state.route = (Array.isArray(rawRoute) ? rawRoute : []).filter((id) => {
    if (typeof id !== "string" || seen.has(id) || !state.byTask.has(id)) return false;
    seen.add(id);
    return true;
  });

  const stored = readStored(KEYS.builder, null);
  const entry = state.byNumber.get(Number(stored?.number));
  if (entry) state.builder.number = entry.number;
  if (LEVELS.includes(stored?.level)) state.builder.level = stored.level;
  const filters = stored?.filters;
  if (filters && typeof filters === "object") {
    state.builder.filters = {
      query: typeof filters.query === "string" ? filters.query.slice(0, 120) : "",
      category: typeof filters.category === "string" ? filters.category : "__all",
      difficulty: typeof filters.difficulty === "string" ? filters.difficulty : "all",
      source: typeof filters.source === "string" ? filters.source : "all"
    };
  }
}

/* ───────────────────────── Загрузка данных ───────────────────────── */

async function loadCatalog() {
  const response = await fetch("./data/catalog.json", { cache: "no-store" });
  if (!response.ok) throw new Error(`Не удалось загрузить каталог: HTTP ${response.status}`);
  const catalog = await response.json();
  if (!catalog || !Array.isArray(catalog.numbers)) throw new Error("Каталог заданий повреждён.");
  state.catalog = catalog;
  for (const entry of catalog.numbers) {
    state.byNumber.set(entry.number, entry);
    entry.tasks.forEach((meta, index) => {
      const difficulty = Number(meta.d);
      state.byTask.set(meta.id, {
        ...meta,
        number: entry.number,
        title: entry.title,
        variantNo: index + 1,
        difficulty,
        source: meta.src || "",
        category: meta.cat || "",
        level: difficulty <= 2 ? "easy" : difficulty === 3 ? "medium" : "hard"
      });
    });
  }
}

function loadNumber(number) {
  if (state.numbersData.has(number)) return Promise.resolve(state.numbersData.get(number));
  if (state.numberPromises.has(number)) return state.numberPromises.get(number);
  const promise = fetch(numberFile(number), { cache: "no-store" })
    .then((response) => {
      if (!response.ok) throw new Error(`Не удалось загрузить задания номера ${number}: HTTP ${response.status}`);
      return response.json();
    })
    .then((bundle) => {
      if (!bundle || !Array.isArray(bundle.tasks)) throw new Error("Файл заданий повреждён.");
      state.numbersData.set(number, bundle.tasks);
      state.numberPromises.delete(number);
      return bundle.tasks;
    })
    .catch((error) => {
      state.numberPromises.delete(number);
      throw error;
    });
  state.numberPromises.set(number, promise);
  return promise;
}

/* ───────────────────────── Общие элементы интерфейса ───────────────────────── */

function showToast(text) {
  if (!toastNode) return;
  toastNode.textContent = text;
  toastNode.classList.add("is-visible");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toastNode.classList.remove("is-visible"), 2800);
}

function updateChrome() {
  const routeCount = document.getElementById("side-route-count");
  const doneCount = document.getElementById("side-done-count");
  if (routeCount) routeCount.textContent = String(state.route.length);
  const correctlySolved = state.route.filter(id => state.progress[id]?.status === "correct").length;
  if (doneCount) doneCount.textContent = String(correctlySolved);
  updateRouteSignal(document.getElementById("side-route-signal"), correctlySolved, state.route.length);
  const section = parseRoute(location.hash).name;
  const reportActive = section === "report";
  const guideActive = section === "guide";
  for (const [id, active] of [["nav-route", !reportActive && !guideActive], ["mobile-route", !reportActive && !guideActive], ["nav-report", reportActive], ["mobile-report", reportActive], ["nav-guide", guideActive], ["mobile-guide", guideActive]]) {
    const node = document.getElementById(id);
    if (!node) continue;
    node.classList.toggle("is-active", active);
    if (active) node.setAttribute("aria-current", "page");
    else node.removeAttribute("aria-current");
  }
}

/* ───────────────────────── Тема: ночной маршрут и светлый конспект ───────────────────────── */

function currentTheme() {
  return document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
}

function applyTheme(theme, persist = true, trigger = null) {
  if(persist)settleThemeTransition(document);
  const next = theme === "light" ? "light" : "dark";
  const commit = () => {
  document.documentElement.setAttribute("data-theme", next);
  document.documentElement.style.colorScheme = next;
  document.getElementById("theme-color-meta")?.setAttribute("content", next === "light" ? "#F5F3FA" : "#171622");
  document.querySelectorAll("[data-theme-choice]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.themeChoice === next));
  });
  const mobile = document.getElementById("theme-toggle-mobile");
  if (mobile) {
    const label = next === "light" ? "Включить тёмную тему" : "Включить светлую тему";
    mobile.setAttribute("aria-label", label);
    mobile.title = label;
  }
  if (persist) {
    try { localStorage.setItem(KEYS.theme, next); } catch (error) { /* тема останется на экране до перезагрузки */ }
  }
  };
  if(persist&&currentTheme()!==next)animateTheme(document.documentElement,trigger,commit);else commit();
}

function toggleTheme(event) {
  settleThemeTransition(document);
  applyTheme(currentTheme() === "dark" ? "light" : "dark",true,event?.currentTarget);
}

function showLoading(kind) {
  main.setAttribute("aria-busy", "true");
  if(main.querySelector(":scope > [data-skeleton]")?.dataset.skeleton !== kind) showSkeleton(main,loadingHtml(kind));
  updateChrome();
}

function clearLoading() {
  main.removeAttribute("aria-busy");
}

function setExportBusy(button, label) {
  if (!button) return () => {};
  const original = button.innerHTML;
  button.disabled = true;
  button.setAttribute("aria-busy", "true");
  button.setAttribute("aria-label", label);
  const caption = button.querySelector("span");
  if (caption) {
    const width = Math.ceil(caption.getBoundingClientRect().width);
    caption.className = "sk-action-label";
    caption.innerHTML = `<span class="sk-block" aria-hidden="true" style="--sk-w:${width}px;--sk-h:12px"></span><span class="sr-only">${escapeHtml(label)}</span>`;
  }
  return () => {
    button.disabled = false;
    button.removeAttribute("aria-busy");
    button.removeAttribute("aria-label");
    button.innerHTML = original;
  };
}

function renderFatal(message) {
  clearLoading();
  paintContent(main, `<div class="boot-screen"><div class="boot-card boot-card--error">${mascotHtml("repair")}<h1>Бит чинит соединение</h1><p>Не удалось открыть задания.</p><p>${escapeHtml(message)}</p><p>Проверь, что сайт запущен через локальный сервер и файлы данных лежат рядом с index.html.</p><button class="btn btn--primary" type="button" id="boot-retry">Попробовать снова</button></div></div>`);
  document.getElementById("boot-retry")?.addEventListener("click", () => boot());
}

function renderNotFound(message = "Такой страницы или задания нет.") {
  clearLoading();
  paintContent(main, `<div class="not-found"><div class="not-found__card bit-404"><div class="bit-404__scene"><span aria-hidden="true">4</span>${mascotHtml("lost")}<span aria-hidden="true">4</span></div><div class="bit-404__code">404</div><h1>Бит сбился с маршрута</h1><p>Даже у алгоритмов случаются тупики. ${escapeHtml(message)}</p><div class="bit-404__actions"><a class="btn btn--primary" href="#/guide">Вернуться к теории</a><a class="btn btn--ghost-dark" href="#/route">К маршруту</a></div></div></div>`);
  updateChrome();
}

function applyPendingFocus() {
  if (!state.pendingFocus) return;
  const selector = state.pendingFocus;
  state.pendingFocus = null;
  const node = main.querySelector(selector);
  if (!node || node.disabled) return;
  node.focus({ preventScroll: true });
  if (state.pendingSelection && typeof node.setSelectionRange === "function") {
    const [start, end] = state.pendingSelection;
    try { node.setSelectionRange(start, end); } catch (error) { /* search input may not support selection */ }
  }
  state.pendingSelection = null;
}

/* ───────────────────────── Оболочка: диалоги и тосты ───────────────────────── */

function numberTileHtml(entry, mode) {
  const solved = entry.tasks.filter((task) => state.progress[task.id]?.status === "correct").length;
  const unseen = entry.tasks.filter((task) => !state.route.includes(task.id)).length;
  const meta = mode === "add"
    ? unseen > 0 ? `${unseen} ${plural(unseen, "свободный вариант", "свободных варианта", "свободных вариантов")}` : "Все варианты уже в маршруте"
    : `${entry.count} ${plural(entry.count, "вариант", "варианта", "вариантов")}${solved ? ` · решено ${solved}` : ""}`;
  const disabled = mode === "add" && unseen === 0;
  return `<button class="number-tile${disabled ? " is-disabled" : ""}" type="button" data-number="${entry.number}" data-mode="${mode}" ${disabled ? "disabled" : ""}>
    <span class="number-tile__num">${entry.number}</span>
    <span class="number-tile__title">${escapeHtml(entry.title)}</span>
    <span class="number-tile__meta">${escapeHtml(meta)}</span>
  </button>`;
}

function renderNumberDialogs() {
  const numberGrid = document.getElementById("number-grid");
  const addGrid = document.getElementById("add-grid");
  if (!state.catalog) {
    for (const grid of [numberGrid, addGrid]) {
      if (!grid) continue;
      if (state.catalogLoading) {
        grid.setAttribute("aria-busy", "true");
        showSkeleton(grid,numberGridSkeleton());
      } else {
        grid.removeAttribute("aria-busy");
        grid.innerHTML = `<p role="status">Не удалось загрузить каталог. Закрой окно и попробуй снова на странице.</p>`;
      }
    }
    return;
  }
  for (const grid of [numberGrid, addGrid]) grid?.removeAttribute("aria-busy");
  const grouped = (mode) => [[1, 9], [10, 18], [19, 27]].map(([from, to]) => {
    const items = state.catalog.numbers.filter((entry) => entry.number >= from && entry.number <= to);
    return `<section class="number-group" aria-label="Задания ${from}–${to}">
      <h3 class="number-group__label">Задания ${from}–${to}</h3>
      <div class="number-grid">${items.map((entry) => numberTileHtml(entry, mode)).join("")}</div>
    </section>`;
  }).join("");
  if (numberGrid) paintContent(numberGrid, grouped("number"));
  if (addGrid) paintContent(addGrid, grouped("add"));
}

function openNumberDialog() {
  renderNumberDialogs();
  const dialog = document.getElementById("number-dialog");
  if (dialog && !dialog.open) dialog.showModal();
  coach.numbers(dialog);
}

function openAddDialog() {
  renderNumberDialogs();
  const dialog = document.getElementById("add-dialog");
  if (dialog && !dialog.open) dialog.showModal();
}

function openFinishDialog() {
  const dialog = document.getElementById("finish-dialog");
  if (!dialog) return;
  const total = state.route.length;
  const checked = state.route.filter((id) => ["correct", "wrong"].includes(state.progress[id]?.status)).length;
  const note = document.getElementById("finish-dialog-note");
  if (note) {
    const stepsWord = `${total} ${plural(total, "шаг", "шага", "шагов")}`;
    note.textContent = checked === total
      ? `Все ${stepsWord} проверены. После завершения отчёт для преподавателя сохранится в браузере — его можно будет скачать в HTML или сохранить в PDF.`
      : `Проверено ${checked} из ${total}. Непроверенные шаги попадут в отчёт честно: «Нет ответа» или «Ответ записан, проверка не проводилась». После завершения отчёт сохранится в браузере.`;
  }
  if (!dialog.open) dialog.showModal();
}

function closeDialog(id) {
  document.getElementById(id)?.close();
}

/* ───────────────────────── Тематизированные списки выбора ───────────────────────── */

const SELECT_TITLES = Object.freeze({
  topic: { title: "Выбери задание", lede: "27 номеров ЕГЭ по информатике. У каждого — своя полка вариантов." },
  category: { title: "Подкатегория", lede: "Уточни тип задачи внутри выбранного номера." },
  difficulty: { title: "Сложность в карточке", lede: "Исходная сложность варианта: от «Проще ЕГЭ» до «Сложнее ЕГЭ»." },
  source: { title: "Источник", lede: "Откуда взята карточка этого номера." }
});

function selectOptions(kind) {
  const entry = state.byNumber.get(state.builder.number);
  if (!entry) return [];
  if (kind === "topic") {
    return state.catalog.numbers.map((item) => ({
      value: String(item.number),
      label: `№${item.number} · ${item.title}`,
      meta: `${item.count} ${plural(item.count, "вариант", "варианта", "вариантов")}`,
      group: item.number <= 9 ? "Задания 1–9" : item.number <= 18 ? "Задания 10–18" : "Задания 19–27"
    }));
  }
  if (kind === "category") {
    return [{ value: "__all", label: "Все подкатегории", meta: "" }, ...(entry.categories || []).map((item) => ({ value: item.title, label: item.title, meta: `${item.count} ${plural(item.count, "вариант", "варианта", "вариантов")}` }))];
  }
  if (kind === "difficulty") {
    const counts = entry.difficulties || {};
    return [{ value: "all", label: "Любая сложность", meta: "" }, ...DIFFICULTY_ORDER.filter((value) => Number(counts[value] || 0) > 0).map((value) => ({ value, label: difficultyLabel(value), meta: `${counts[value]} ${plural(counts[value], "вариант", "варианта", "вариантов")}` }))];
  }
  if (kind === "source") {
    return [{ value: "all", label: "Все источники", meta: "" }, ...(entry.sources || []).map((item) => ({ value: item.name, label: item.name, meta: `${item.count} ${plural(item.count, "вариант", "варианта", "вариантов")}` }))];
  }
  return [];
}

function selectCurrentValue(kind) {
  if (kind === "topic") return String(state.builder.number);
  if (kind === "category") return state.builder.filters.category;
  if (kind === "difficulty") return state.builder.filters.difficulty;
  return state.builder.filters.source;
}

function renderSelectDialog(kind) {
  const dialog = document.getElementById("select-dialog");
  const list = document.getElementById("select-options");
  if (!dialog || !list) return;
  const info = SELECT_TITLES[kind] || SELECT_TITLES.topic;
  const options = selectOptions(kind);
  const current = selectCurrentValue(kind);
  dialog.dataset.kind = kind;
  document.getElementById("select-dialog-title").textContent = info.title;
  document.getElementById("select-dialog-lede").textContent = info.lede;
  const groups = [];
  for (const option of options) {
    const key = option.group || "";
    const last = groups[groups.length - 1];
    if (!last || last.key !== key) groups.push({ key, items: [option] });
    else last.items.push(option);
  }
  list.innerHTML = groups.map((group) => {
    const selectedInGroup = group.items.some((option) => option.value === current);
    return `<div class="picker-group" role="group"${group.key ? ` aria-label="${escapeHtml(group.key)}"` : ""}>
      ${group.key ? `<p class="picker-group__label">${escapeHtml(group.key)}${selectedInGroup ? `<span class="picker-group__hint">${escapeHtml(group.items.find((option) => option.value === current)?.label || "")}</span>` : ""}</p>` : ""}
      ${group.items.map((option) => {
        const selected = option.value === current;
        return `<button class="picker-option${selected ? " is-selected" : ""}" type="button" role="option" aria-selected="${selected}" data-option-value="${escapeHtml(option.value)}" data-option-kind="${kind}">
          <span class="picker-option__check" aria-hidden="true">${icon("check", 15)}</span>
          <span class="picker-option__body"><span class="picker-option__label">${escapeHtml(option.label)}</span>${option.meta ? `<span class="picker-option__meta">${escapeHtml(option.meta)}</span>` : ""}</span>
        </button>`;
      }).join("")}
    </div>`;
  }).join("");
}

function positionPicker(dialog, trigger, kind) {
  const rect = trigger.getBoundingClientRect();
  const viewportWidth = document.documentElement.clientWidth;
  const viewportHeight = window.innerHeight;
  const width = Math.min(viewportWidth - 24, rect.width);
  const left = Math.max(0, Math.min(rect.left, viewportWidth - width));
  const below = viewportHeight - rect.bottom - 20;
  const above = rect.top - 20;
  const preferred = Math.min(440, (dialog.querySelector(".picker-options")?.scrollHeight || 440) + 18);
  const opensUp = below < preferred && above > below;
  const maxHeight = Math.min(440, Math.max(80, opensUp ? above : below));
  dialog.classList.add("is-anchored");
  dialog.dataset.direction = opensUp ? "up" : "down";
  dialog.style.setProperty("--picker-left", `${Math.round(left)}px`);
  dialog.style.setProperty("--picker-width", `${Math.round(width)}px`);
  dialog.style.setProperty("--picker-max-height", `${Math.round(maxHeight)}px`);
  const height = Math.min(maxHeight, dialog.getBoundingClientRect().height || preferred);
  const top = opensUp ? rect.top - 8 - height : rect.bottom + 8;
  dialog.style.setProperty("--picker-top", `${Math.round(Math.max(8, Math.min(top, viewportHeight - height - 8)))}px`);
}

function dismissPicker(restoreFocus = false) {
  const dialog = document.getElementById("select-dialog");
  if (!dialog?.open) return;
  const trigger = state.selectReturnFocus ? main.querySelector(state.selectReturnFocus) : null;
  state.selectReturnFocus = null;
  trigger?.setAttribute("aria-expanded", "false");
  dialog.close();
  if (restoreFocus) trigger?.focus({ preventScroll: true });
}

function openSelect(kind, trigger) {
  const dialog = document.getElementById("select-dialog");
  if (!dialog) return;
  if (dialog.open && dialog.dataset.kind === kind) { dismissPicker(true); return; }
  state.selectReturnFocus = `[data-select="${kind}"]`;
  renderSelectDialog(kind);
  document.querySelectorAll("[data-select]").forEach((node) => node.setAttribute("aria-expanded", "false"));
  trigger.setAttribute("aria-expanded", "true");
  dialog.classList.add("is-anchored");
  if (!dialog.open) dialog.show();
  positionPicker(dialog, trigger, kind);
  requestAnimationFrame(() => {
    if (!dialog.open || dialog.dataset.kind !== kind) return;
    const list = document.getElementById("select-options");
    const selected = list?.querySelector(".picker-option.is-selected") || list?.querySelector(".picker-option");
    selected?.focus({ preventScroll: true });
    if (selected && list) list.scrollTop = Math.max(0, selected.offsetTop - list.clientHeight / 2);
  });
}

function chooseSelectOption(kind, value) {
  dismissPicker();
  if (kind === "topic") {
    applyBuilderNumber(Number(value), '[data-select="topic"]');
    return;
  }
  const key = kind === "category" ? "category" : kind === "difficulty" ? "difficulty" : kind === "source" ? "source" : null;
  if (!key) return;
  state.builder.filters[key] = value;
  saveBuilder();
  state.builderScroll = null;
  state.pendingFocus = `[data-select="${key}"]`;
  paintBuilder();
}

/* ───────────────────────── Мобильный лист фильтров ───────────────────────── */

function filterChipHtml(key, value, label, count, current) {
  const active = current === value;
  return `<button class="filter-chip${active ? " is-active" : ""}" type="button" data-filter-key="${key}" data-filter-value="${escapeHtml(value)}" aria-pressed="${active}">
    <span>${escapeHtml(label)}</span>${count !== "" && count != null ? `<span class="filter-chip__count">${escapeHtml(String(count))}</span>` : ""}
  </button>`;
}

function mobileVisibleCount() {
  const tasks = state.numbersData.get(state.builder.number);
  return tasks ? filteredBuilderTasks(tasks).length : 0;
}

function renderFiltersSheet() {
  const host = document.getElementById("filters-sheet");
  if (!host) return;
  const entry = state.byNumber.get(state.builder.number);
  const tasks = state.numbersData.get(state.builder.number) || [];
  if (!entry) return;
  const filters = state.builder.filters;
  const counts = entry.difficulties || {};
  const visible = mobileVisibleCount();
  const categoryChips = [filterChipHtml("category", "__all", "Все", "", filters.category), ...(entry.categories || []).map((item) => filterChipHtml("category", item.title, item.title, item.count, filters.category))].join("");
  const difficultyChips = [filterChipHtml("difficulty", "all", "Любая", "", filters.difficulty), ...DIFFICULTY_ORDER.filter((value) => Number(counts[value] || 0) > 0).map((value) => filterChipHtml("difficulty", value, difficultyLabel(value), counts[value], filters.difficulty))].join("");
  const sourceChips = [filterChipHtml("source", "all", "Все", "", filters.source), ...(entry.sources || []).map((item) => filterChipHtml("source", item.name, item.name, item.count, filters.source))].join("");
  captureInteractions(host);
  host.innerHTML = `<div class="sheet-search"><span class="sr-only">Поиск по вариантам</span>${icon("search", 18)}<input id="mobile-filter-search" type="search" placeholder="Поиск по условию…" autocomplete="off" value="${escapeHtml(filters.query)}"></div>
    <section class="filter-group" aria-label="Подкатегория"><h3 class="filter-group__label">Подкатегория</h3><div class="filter-chips">${categoryChips}</div></section>
    <section class="filter-group" aria-label="Сложность в карточке"><h3 class="filter-group__label">Сложность в карточке</h3><div class="filter-chips">${difficultyChips}</div></section>
    <section class="filter-group" aria-label="Источник"><h3 class="filter-group__label">Источник</h3><div class="filter-chips">${sourceChips}</div></section>
    <div class="filters-sheet__footer">
      <p class="filters-sheet__count" id="mobile-filter-count" role="status" aria-live="polite">Найдено <strong>${visible}</strong> из ${tasks.length}</p>
      <div class="filters-sheet__actions">
        <button class="btn btn--ghost-dark" type="button" data-action="mobile-filters-reset">Сбросить</button>
        <button class="btn btn--primary" type="button" data-action="mobile-filters-apply">Показать результаты</button>
      </div>
    </div>`;
}

function updateMobileFiltersCount() {
  const count = document.getElementById("mobile-filter-count");
  const tasks = state.numbersData.get(state.builder.number) || [];
  if (count) count.innerHTML = `Найдено <strong>${mobileVisibleCount()}</strong> из ${tasks.length}`;
}

function openFiltersSheet() {
  const dialog = document.getElementById("filters-dialog");
  if (!dialog) return;
  renderFiltersSheet();
  if (!dialog.open) dialog.showModal();
  requestAnimationFrame(() => {
    const search = document.getElementById("mobile-filter-search");
    search?.focus({ preventScroll: true });
    const cursor = search?.value.length ?? 0;
    try { search?.setSelectionRange(cursor, cursor); } catch (error) { /* type=search may not support selection */ }
  });
}

function applyMobileFilters() {
  const dialog = document.getElementById("filters-dialog");
  if (!dialog?.open) return;
  state.mobileFiltersApplied = true;
  dialog.close();
  state.builderScroll = null;
  state.pendingFocus = "[data-action=\"open-filters\"]";
  paintBuilder();
}

function handleFiltersSheetClick(event) {
  const chip = event.target.closest(".filter-chip");
  if (chip) {
    const key = chip.dataset.filterKey;
    const value = chip.dataset.filterValue;
    if (!["category", "difficulty", "source"].includes(key)) return;
    state.builder.filters[key] = value;
    saveBuilder();
    const group = chip.closest(".filter-group");
    group?.querySelectorAll(".filter-chip").forEach((node) => {
      const active = node === chip;
      node.classList.toggle("is-active", active);
      node.setAttribute("aria-pressed", String(active));
    });
    updateMobileFiltersCount();
    return;
  }
  const action = event.target.closest("[data-action]")?.dataset.action;
  if (action === "mobile-filters-reset") {
    resetFiltersState();
    state.builderScroll = null;
    saveBuilder();
    renderFiltersSheet();
    requestAnimationFrame(() => document.getElementById("mobile-filter-search")?.focus({ preventScroll: true }));
    return;
  }
  if (action === "mobile-filters-apply") applyMobileFilters();
}

/* ───────────────────────── Лист маршрута для телефона и планшета ───────────────────────── */

function renderRouteSheet() {
  const host = document.getElementById("route-sheet");
  const lede = document.getElementById("route-dialog-lede");
  if (!host) return;
  const count = state.route.length;
  const summary = routeSummary();
  if (lede) lede.textContent = count ? `${summary.text}. Убирай шаги, лишние можно вернуть на полке.` : "Пока в маршруте нет вариантов.";
  if (!count) {
    host.innerHTML = `<div class="route-sheet__empty"><p>Отмечай варианты на полке — здесь появится весь маршрут по порядку, с номерами и статусами.</p><button class="btn btn--primary" type="button" data-action="route-sheet-close">Понятно</button></div>`;
    return;
  }
  host.innerHTML = `<div class="route-sheet__scroll" tabindex="0" role="region" aria-label="Шаги маршрута"><ol class="route-sheet__list">${state.route.map((id, index) => {
    const meta = state.byTask.get(id);
    if (!meta) return "";
    const status = getProgress(id)?.status || "";
    return `<li class="route-sheet__item level-${meta.level}">
      <span class="route-sheet__num" aria-hidden="true">${index + 1}</span>
      <div class="route-sheet__body">
        <span class="route-sheet__label">№${meta.number}·${pad2(meta.variantNo)}</span>
        <span class="route-sheet__meta">Задание №${meta.number} · ${escapeHtml(meta.title)}</span>
        <span class="route-sheet__badges"><span class="level-badge">${levelTitle(meta.level)}</span><span class="route-sheet__status" data-tone="${status}">${status === "correct" ? "Совпало с эталоном" : status === "wrong" ? "Пока не совпало" : "Не проверялось"}</span></span>
      </div>
      <button class="route-sheet__remove" type="button" data-action="route-sheet-remove" data-id="${id}" aria-label="Убрать вариант №${meta.variantNo} задания №${meta.number} из маршрута">${icon("close", 16)}<span>Убрать</span></button>
    </li>`;
  }).join("")}</ol></div>
  <div class="route-sheet__foot">
    <button class="btn btn--ghost" type="button" data-action="route-sheet-clear">Очистить</button>
    <button class="btn btn--primary" type="button" data-action="route-sheet-start">${icon("arrowRight", 18)}<span>Начать маршрут</span></button>
  </div>`;
}

function openRouteSheet() {
  const dialog = document.getElementById("route-dialog");
  if (!dialog || !state.route.length) return;
  renderRouteSheet();
  if (!dialog.open) dialog.showModal();
  requestAnimationFrame(() => {
    (document.querySelector("#route-sheet .route-sheet__remove") || document.querySelector("#route-dialog .dialog__close"))?.focus({ preventScroll: true });
  });
}

function handleRouteSheetClick(event) {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const action = button.dataset.action;
  if (action === "route-sheet-close") {
    const targetSelector = state.route.length ? '[data-action="open-route-sheet"]' : ".route-tray";
    closeDialog("route-dialog");
    state.pendingFocus = null;
    requestAnimationFrame(() => main.querySelector(targetSelector)?.focus({ preventScroll: true }));
    return;
  }
  if (action === "route-sheet-remove") {
    const id = button.dataset.id;
    const index = state.route.indexOf(id);
    if (index < 0) return;
    captureBuilderScroll();
    state.route.splice(index, 1);
    saveRoute();
    state.pendingFocus = null;
    paintBuilder();
    renderRouteSheet();
    const removeButtons = [...document.querySelectorAll("#route-sheet .route-sheet__remove")];
    const target = removeButtons[Math.min(index, removeButtons.length - 1)] || document.querySelector("#route-sheet .btn--primary") || document.querySelector("#route-dialog .dialog__close");
    target?.focus({ preventScroll: true });
    return;
  }
  if (action === "route-sheet-clear") {
    captureBuilderScroll();
    state.route = [];
    saveRoute();
    state.pendingFocus = null;
    paintBuilder();
    renderRouteSheet();
    document.querySelector("#route-dialog .dialog__close")?.focus({ preventScroll: true });
    return;
  }
  if (action === "route-sheet-start") {
    closeDialog("route-dialog");
    startRoute();
  }
}

/* ───────────────────────── Отчёт для преподавателя ───────────────────────── */

const REPORT_EXPORT_CACHE = { css: null };

function reportDate(iso) {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(date);
}

function reportFileStamp(date = new Date()) {
  const part = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${part(date.getMonth() + 1)}-${part(date.getDate())}-${part(date.getHours())}${part(date.getMinutes())}`;
}

async function collectActiveReportSteps() {
  const steps = [];
  for (const id of [...state.route]) {
    const meta = state.byTask.get(id);
    if (!meta) continue;
    let tasks = state.numbersData.get(meta.number);
    if (!tasks) tasks = await loadNumber(meta.number);
    const task = tasks.find((item) => item.id === id);
    if (!task) continue;
    steps.push(makeReportStep(task, meta, state.progress[id] || null, loadScratch(id)));
  }
  return steps;
}

async function buildReportView(view) {
  if (view === "completed" && state.lastReport) {
    return {
      view: "completed",
      status: "completed",
      id: state.lastReport.id,
      generatedAt: new Date().toISOString(),
      completedAt: state.lastReport.completedAt,
      studentLabel: sanitizeStudentLabel(state.studentLabel),
      steps: state.lastReport.steps
    };
  }
  const steps = await collectActiveReportSteps();
  if (!steps.length) return null;
  return {
    view: "current",
    status: "draft",
    id: "draft",
    generatedAt: new Date().toISOString(),
    completedAt: null,
    studentLabel: sanitizeStudentLabel(state.studentLabel),
    steps
  };
}

function resolveReportView() {
  const hasActive = state.route.length > 0;
  const hasCompleted = Boolean(state.lastReport?.steps?.length);
  let mode = state.reportView;
  if (mode === "current" && !hasActive) mode = "auto";
  if (mode === "completed" && !hasCompleted) mode = "auto";
  if (mode === "auto") mode = hasActive ? "current" : hasCompleted ? "completed" : "empty";
  return mode;
}

function reportAttemptText(shape, values) {
  const answer = formatStudentAnswer(shape, values);
  if (answer.kind === "text") return answer.lines[0].trim() ? answer.lines[0].trim() : "—";
  if (answer.kind === "two") return answer.lines.map((line) => (line.trim() ? line.trim() : "—")).join(" ; ");
  if (answer.kind === "table") {
    const rows = answer.rows.map((row) => row.map((cell) => (cell.trim() ? cell.trim() : "—")).join(" ; "));
    return rows.some((row) => row.replace(/[—;\s]/g, "")) ? rows.join(" / ") : "—";
  }
  return "—";
}

function reportAnswerHtml(step) {
  const answer = formatStudentAnswer(step.answerShape, step.response.values);
  if (answer.empty) return `<p class="report-answer__empty">Ответ не введён.</p>`;
  if (answer.kind === "text") return `<div class="report-answer__value">${escapeHtml(answer.lines[0])}</div>`;
  if (answer.kind === "two") return `<div class="report-answer__pair">${answer.lines.map((line, index) => `<span class="report-answer__field"><small>Ответ ${index + 1}</small><strong>${line.trim() ? escapeHtml(line) : "—"}</strong></span>`).join("")}</div>`;
  if (answer.kind === "table") {
    const cols = Math.max(1, ...answer.rows.map((row) => row.length));
    const head = `<thead><tr><th scope="col">Строка</th>${Array.from({ length: cols }, (_, index) => `<th scope="col">${index + 1}</th>`).join("")}</tr></thead>`;
    const body = answer.rows.map((row, rowIndex) => `<tr><th scope="row">${rowIndex + 1}</th>${Array.from({ length: cols }, (_, index) => `<td>${String(row[index] ?? "").trim() ? escapeHtml(row[index]) : "—"}</td>`).join("")}</tr>`).join("");
    return `<div class="report-answer__table-wrap"><table class="report-answer__table">${head}<tbody>${body}</tbody></table></div>`;
  }
  return `<p class="report-answer__empty">Ответ не введён.</p>`;
}

function reportAttemptsHtml(step, outcome) {
  const attempts = Array.isArray(step.response.attempts) ? step.response.attempts : [];
  if (!attempts.length) {
    return `<p class="report-attempts-none">${outcome.tone === "pending" ? "Ответ записан, но проверка не запускалась." : "Проверка не запускалась: ответа нет."}</p>`;
  }
  return `<div class="report-attempts">
    <h4 class="report-attempts__title">Попытки проверки</h4>
    <ol class="report-attempts__list">${attempts.map((attempt, index) => `<li class="report-attempt">
      <span class="report-attempt__num">${index + 1}</span>
      <span class="report-attempt__answer">${escapeHtml(reportAttemptText(step.answerShape, attempt.values))}</span>
      <span class="report-attempt__tone report-attempt__tone--${attempt.status}">${attempt.status === "correct" ? "Совпало" : "Не совпало"}</span>
      <span class="report-attempt__time">${escapeHtml(reportDate(attempt.at))}</span>
    </li>`).join("")}</ol>
  </div>`;
}

function reportStepHtml(step, index) {
  const outcome = stepOutcome(step);
  const metaParts = [step.variantNo != null ? `Вариант ${pad2(step.variantNo)}` : "", levelTitle(step.level), step.source, step.category].filter(Boolean);
  const scratch = String(step.response.scratch || "").replace(/\r\n?/g, "\n");
  const resources = Array.isArray(step.resources) && step.resources.length
    ? `<p class="report-files"><span>Файлы к заданию:</span> ${step.resources.map((file) => `${escapeHtml(file.title)}${file.bytes ? ` (${escapeHtml(formatBytes(file.bytes))})` : ""}`).join(", ")}</p>`
    : "";
  const times = [];
  if (step.response.status && step.response.checkedAt) times.push(`Последняя проверка: ${reportDate(step.response.checkedAt)}`);
  if (step.response.updatedAt) times.push(`Последнее изменение ответа: ${reportDate(step.response.updatedAt)}`);
  return `<section class="report-step" aria-labelledby="report-step-${index + 1}-title">
    <header class="report-step__head">
      <span class="report-step__num">Шаг ${index + 1}</span>
      <div class="report-step__heading">
        <h2 id="report-step-${index + 1}-title">Задание №${step.number} · ${escapeHtml(step.topic)}</h2>
        <p class="report-step__meta">${escapeHtml(metaParts.join(" · "))}</p>
      </div>
      <span class="report-verdict report-verdict--${outcome.tone}">${escapeHtml(outcome.label)}</span>
    </header>
    <div class="report-step__block">
      <h3 class="report-step__label">Условие задания</h3>
      <div class="rich report-task__content" data-report-condition="${index}"></div>
      ${resources}
    </div>
    <div class="report-step__block report-step__work">
      <h3 class="report-step__label">Работа ученика</h3>
      <div class="report-work-grid">
        <section class="report-answer" aria-label="Ответ ученика">
          <h4 class="report-work__title">Ответ ученика</h4>
          ${reportAnswerHtml(step)}
        </section>
        <section class="report-solution" aria-label="Решение или черновик ученика">
          <h4 class="report-work__title">Решение / черновик ученика</h4>
          ${scratch.trim() ? `<div class="report-solution__text">${escapeHtml(scratch)}</div>` : `<p class="report-answer__empty">Ученик не заполнял черновик — отдельного решения в отчёте нет.</p>`}
        </section>
      </div>
      ${reportAttemptsHtml(step, outcome)}
      ${times.length ? `<p class="report-step__times">${times.map((item) => `<span>${escapeHtml(item)}</span>`).join("")}</p>` : ""}
    </div>
  </section>`;
}

function reportDocumentHtml(model) {
  const summary = summarizeReportSteps(model.steps);
  const completed = model.status === "completed";
  const generatedLabel = reportDate(model.generatedAt);
  const student = sanitizeStudentLabel(state.studentLabel) || "не указан";
  const statusLabel = completed ? "Маршрут завершён" : "Предварительный отчёт";
  return `<article class="report-doc" id="report-document" aria-labelledby="report-doc-title">
    <header class="report-doc__head">
      <div class="report-doc__brand"><span class="report-doc__logo">Жданов<span>ЕГЭ</span></span><span class="report-doc__kind">Отчёт для преподавателя</span></div>
      <span class="report-status report-status--${completed ? "completed" : "draft"}">${statusLabel}</span>
    </header>
    <div class="report-doc__title-row">
      <h1 class="report-doc__title" id="report-doc-title" tabindex="-1">Отчёт по маршруту</h1>
      <p class="report-doc__subtitle">ЕГЭ по информатике · ${model.steps.length} ${plural(model.steps.length, "шаг", "шага", "шагов")} в маршруте</p>
    </div>
    <dl class="report-meta">
      <div><dt>Ученик</dt><dd><span id="report-student-name">${escapeHtml(student)}</span></dd></div>
      <div><dt>${completed ? "Маршрут завершён" : "Отчёт сформирован"}</dt><dd>${escapeHtml(completed ? reportDate(model.completedAt) : generatedLabel)}</dd></div>
      ${completed ? `<div><dt>Файл сформирован</dt><dd>${escapeHtml(generatedLabel)}</dd></div>` : `<div><dt>Статус</dt><dd>Маршрут не завершён — отчёт предварительный</dd></div>`}
    </dl>
    <section class="report-summary" aria-label="Сводка по маршруту">
      <div class="report-summary__card"><span class="report-summary__label">Всего шагов</span><strong>${summary.total}</strong><span class="report-summary__note">весь маршрут по порядку</span></div>
      <div class="report-summary__card report-summary__card--correct"><span class="report-summary__label">Совпало с эталоном</span><strong>${summary.correct}</strong><span class="report-summary__note">итоговая проверка пройдена</span></div>
      <div class="report-summary__card report-summary__card--wrong"><span class="report-summary__label">Не совпало</span><strong>${summary.wrong}</strong><span class="report-summary__note">итоговая проверка не пройдена</span></div>
      <div class="report-summary__card report-summary__card--unchecked"><span class="report-summary__label">Без итоговой проверки</span><strong>${summary.pending + summary.empty}</strong><span class="report-summary__note">нет ответа: ${summary.empty} · ответ записан: ${summary.pending}</span></div>
    </section>
    ${completed ? "" : `<p class="report-doc__notice"><strong>Это предварительный отчёт.</strong> Маршрут ещё не завершён. После завершения сохранится итоговый снимок с ответами и решениями.</p>`}
    <div class="report-steps">${model.steps.map((step, index) => reportStepHtml(step, index)).join("")}</div>
    <footer class="report-doc__foot">
      <p>Отчёт сформирован локально в браузере. Эталонные ответы и разборы в отчёт не включаются: преподаватель видит условие, ответ и решение ученика, вердикт и время. Проверка по эталону локальной копии банка не является официальной оценкой.</p>
      <p>Жданов ЕГЭ · ${escapeHtml(generatedLabel)}</p>
    </footer>
  </article>`;
}

function reportPageHtml(model) {
  const hasActive = state.route.length > 0;
  const hasCompleted = Boolean(state.lastReport?.steps?.length);
  const switchHtml = hasActive && hasCompleted
    ? `<div class="report-views" role="group" aria-label="Какой отчёт показать">
        <button class="report-view-tab${model.view === "current" ? " is-active" : ""}" type="button" data-action="report-view-current" aria-pressed="${model.view === "current"}">Текущий маршрут <span>черновик</span></button>
        <button class="report-view-tab${model.view === "completed" ? " is-active" : ""}" type="button" data-action="report-view-completed" aria-pressed="${model.view === "completed"}">Последний завершённый <span>${escapeHtml(reportDate(state.lastReport.completedAt))}</span></button>
      </div>`
    : `<p class="report-views-note">${model.view === "completed" ? "Последний завершённый маршрут" : "Текущий маршрут · предварительный отчёт"}</p>`;
  return `<div class="report-page">
    <div class="report-topbar">
      ${switchHtml}
      <div class="report-topbar__actions">
        <button class="btn btn--primary report-action-btn" type="button" data-action="report-download-html">${icon("file", 18)}<span>Скачать HTML</span></button>
        <button class="btn btn--ghost report-action-btn" type="button" data-action="report-print-pdf">${icon("download", 18)}<span>PDF / Печать</span></button>
      </div>
    </div>
    <div class="report-controls">
      <label class="report-student-field" for="report-student-label">
        <span class="report-student-field__label">Имя или ник ученика <em>необязательно</em></span>
        <input id="report-student-label" type="text" maxlength="80" autocomplete="off" placeholder="Например, Алексей" value="${escapeHtml(sanitizeStudentLabel(state.studentLabel))}">
      </label>
      <p class="report-export-hint">${icon("info", 16)}<span>HTML скачивается одним файлом и открывается без интернета. Для PDF откроется печать — выбери «Сохранить в PDF».</span></p>
    </div>
    ${reportDocumentHtml(model)}
  </div>`;
}

function emptyReportHtml() {
  return `<div class="report-page report-page--empty"><div class="report-empty bit-report-empty">${mascotHtml("report")}<div><h1>Бит уже приготовил блокнот</h1><p>Пока записывать нечего. Собери маршрут или заверши его, и здесь появится отчёт с заданиями, ответами, решениями и вердиктами.</p><a class="btn btn--primary" href="#/route">${icon("route", 18)}<span>К маршруту</span></a></div></div></div>`;
}

function paintReport(model) {
  state.reportModel = model;
  clearLoading();
  paintContent(main, reportPageHtml(model));
  model.steps.forEach((step, index) => {
    mountMarkdown(main.querySelector(`[data-report-condition="${index}"]`), step.conditionMarkdown || "");
  });
  updateChrome();
  state.rendered = true;
  window.scrollTo(0, 0);
  applyPendingFocus();
}

async function renderReport() {
  if (!state.catalog) return;
  updateChrome();
  const token = ++state.reportToken;
  const mode = resolveReportView();
  if (mode === "empty") {
    state.reportModel = null;
    clearLoading();
    paintContent(main, emptyReportHtml());
    updateChrome();
    state.rendered = true;
    applyPendingFocus();
    return;
  }
  showLoading("report");
  let model;
  try {
    model = await buildReportView(mode);
  } catch (error) {
    console.error(error);
    if (token !== state.reportToken || parseRoute(location.hash).name !== "report") return;
    renderFatal(`Не удалось собрать отчёт: ${error.message || "неизвестная ошибка"}`);
    return;
  }
  if (token !== state.reportToken || parseRoute(location.hash).name !== "report") return;
  if (!model) {
    state.reportModel = null;
    clearLoading();
    paintContent(main, emptyReportHtml());
    updateChrome();
    return;
  }
  paintReport(model);
}

async function fetchExportText(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Не удалось прочитать ${url}: HTTP ${response.status}`);
  return response.text();
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(reader.error || new Error("Не удалось прочитать файл"));
    reader.readAsDataURL(blob);
  });
}

async function exportUrlToDataUrl(url, mimeOverride = "") {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Не удалось прочитать ${url}: HTTP ${response.status}`);
  const blob = await response.blob();
  return blobToDataUrl(mimeOverride ? new Blob([await blob.arrayBuffer()], { type: mimeOverride }) : blob);
}

async function inlineWoff2Fonts(css, baseUrl) {
  const refs = [...new Set([...css.matchAll(/url\((?:["']?)([^)"']+\.woff2)(?:["']?)\)/g)].map((match) => match[1]))];
  const entries = await Promise.all(refs.map(async (ref) => [ref, await exportUrlToDataUrl(new URL(ref, baseUrl).href, "font/woff2")]));
  let result = css;
  for (const [ref, data] of entries) result = result.split(ref).join(data);
  return result;
}

async function getReportExportCss() {
  if (REPORT_EXPORT_CACHE.css) return REPORT_EXPORT_CACHE.css;
  const base = new URL("./", window.location.href).href;
  const [appCss, reportCss, fontsCss, rawKatexCss] = await Promise.all([
    fetchExportText(new URL("./styles.css", base).href),
    fetchExportText(new URL("./report.css", base).href),
    fetchExportText(new URL("./fonts.generated.css", base).href),
    fetchExportText(new URL("./vendor/katex/katex.min.css", base).href)
  ]);
  const katexOnlyWoff2 = rawKatexCss.replace(/,url\([^)]+\.woff\) format\("woff"\),url\([^)]+\.ttf\) format\("truetype"\)/g, "");
  const [fontsInlined, katexInlined] = await Promise.all([
    inlineWoff2Fonts(fontsCss, base),
    inlineWoff2Fonts(katexOnlyWoff2, new URL("./vendor/katex/", base).href)
  ]);
  REPORT_EXPORT_CACHE.css = [appCss, reportCss, fontsInlined, katexInlined].join("\n");
  return REPORT_EXPORT_CACHE.css;
}

async function inlineReportImages(root) {
  const images = [...root.querySelectorAll("img")];
  for (const image of images) {
    image.removeAttribute("data-image-loading");
    const original = image.getAttribute("src");
    if (!original || original.startsWith("data:")) continue;
    try {
      const dataUrl = await exportUrlToDataUrl(new URL(original, window.location.href).href);
      image.setAttribute("src", dataUrl);
      image.removeAttribute("loading");
      image.setAttribute("decoding", "sync");
    } catch (error) {
      console.error("Не удалось встроить изображение отчёта", original, error);
      const fallback = document.createElement("span");
      fallback.className = "report-image-missing";
      fallback.textContent = "Изображение к заданию не загрузилось. Открой условие на сайте.";
      image.replaceWith(fallback);
    }
  }
}

async function buildStandaloneReportHtml() {
  const documentNode = document.getElementById("report-document");
  if (!documentNode) throw new Error("Отчёт ещё не сформирован на странице");
  const clone = documentNode.cloneNode(true);
  clone.classList.add("report-doc--export");
  await inlineReportImages(clone);
  const css = await getReportExportCss();
  return `<!DOCTYPE html>
<html lang="ru" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="generator" content="Жданов ЕГЭ">
<title>Отчёт по маршруту — Жданов ЕГЭ</title>
<style>${css}</style>
</head>
<body class="report-export">
${clone.outerHTML}
</body>
</html>`;
}

async function downloadReportHtml() {
  const button = main.querySelector('[data-action="report-download-html"]');
  if (button?.disabled) return;
  const restore = setExportBusy(button, "Собираем HTML-отчёт");
  try {
    const html = await buildStandaloneReportHtml();
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `zhdanov-ege-otchet-${reportFileStamp()}.html`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    showToast("HTML-отчёт сохранён. Файл открывается без интернета, его можно распечатать или сохранить в PDF.");
  } catch (error) {
    console.error(error);
    showToast("Не удалось собрать HTML-отчёт. Попробуй ещё раз.");
  } finally {
    restore();
  }
}

async function printReportPdf() {
  const button = main.querySelector('[data-action="report-print-pdf"]');
  if (button?.disabled) return;
  const printWindow = window.open("", "_blank");
  if (!printWindow) {
    showToast("Браузер заблокировал окно печати. Разреши всплывающие окна или скачай HTML и открой его для печати.");
    return;
  }
  const restore = setExportBusy(button, "Готовим отчёт к печати");
  try {
    try {
      printWindow.document.open();
      printWindow.document.write(printLoadingHtml());
      printWindow.document.close();
    } catch (error) { /* некоторые браузеры не дают писать в окно до загрузки — попробуем после сборки */ }
    const html = await buildStandaloneReportHtml();
    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
    try { await printWindow.document.fonts?.ready; } catch (error) { /* шрифты уже встроены в файл */ }
    const started = Date.now();
    while (Date.now() - started < 4000) {
      const images = printWindow.document?.images ? [...printWindow.document.images] : [];
      if (images.every((image) => image.complete)) break;
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    await new Promise((resolve) => setTimeout(resolve, 350));
    printWindow.focus();
    printWindow.print();
  } catch (error) {
    console.error(error);
    showToast("Не удалось открыть печать. Попробуй скачать HTML и распечатать его из браузера.");
    try { printWindow.close(); } catch (closeError) { /* окно уже закрыто */ }
  } finally {
    restore();
  }
}

function updateReportStudentLabel(value) {
  state.studentLabel = sanitizeStudentLabel(value);
  writeStored(KEYS.student, state.studentLabel);
  const display = document.getElementById("report-student-name");
  if (display) display.textContent = state.studentLabel || "не указан";
}

async function finishRoute() {
  const button = document.getElementById("finish-confirm");
  const note = document.getElementById("finish-dialog-note");
  if (button?.disabled) return;
  if (button) button.disabled = true;
  try {
    if (note) { note.setAttribute("aria-busy", "true"); note.innerHTML = finishSkeleton(); }
    const steps = await collectActiveReportSteps();
    if (!steps.length) {
      closeDialog("finish-dialog");
      return;
    }
    const completedAt = new Date().toISOString();
    const snapshot = normalizeReportSnapshot({ schema: REPORT_SCHEMA, id: `report-${completedAt}`, completedAt, steps });
    if (!snapshot) throw new Error("Снимок отчёта не прошёл проверку");
    state.lastReport = snapshot;
    const saved = writeStored(KEYS.lastReport, snapshot);
    closeDialog("finish-dialog");
    state.route = [];
    saveRoute();
    state.builderScroll = null;
    state.reportView = "completed";
    state.pendingFocus = "#report-doc-title";
    if (!saved) showToast("Маршрут завершён, но браузер не смог сохранить отчёт надолго. Скачай его сейчас.");
    else showToast("Маршрут завершён. Отчёт для преподавателя сохранён в этом браузере.");
    if (parseRoute(location.hash).name === "report") await renderReport();
    else location.hash = "#/report";
  } catch (error) {
    console.error(error);
    if (note) note.textContent = "Не удалось собрать отчёт. Маршрут не завершён — попробуй ещё раз.";
    showToast("Не удалось собрать отчёт. Маршрут не завершён.");
  } finally {
    if (button) button.disabled = false;
    note?.removeAttribute("aria-busy");
  }
}

function bindMobileMenu() {
  const toggle=document.getElementById("mobile-menu-toggle"),menu=document.getElementById("mobile-menu");
  if(!toggle||!menu)return;
  const mobileViewport=window.matchMedia("(max-width: 1179px)"),reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
  let isOpen=false,animation=null,ticket=0;
  const mobileBar=toggle.closest(".mobile-bar");
  function syncDrawerHeader(){
    if(mobileBar)document.body.style.setProperty("--drawer-bar-height",`${mobileBar.getBoundingClientRect().height}px`);
  }
  function lockDrawer(locked){
    if(locked){syncDrawerHeader();document.body.classList.add("mobile-drawer-open");}
    else{document.body.classList.remove("mobile-drawer-open");document.body.style.removeProperty("--drawer-bar-height");}
  }
  function settle(open,restoreFocus=false){
    ++ticket;animation?.cancel();animation=null;isOpen=open;menu.hidden=!open;menu.inert=!open;toggle.setAttribute("aria-expanded",String(open));toggle.setAttribute("aria-label",open?"Закрыть меню":"Открыть меню");lockDrawer(open);if(restoreFocus&&mobileViewport.matches)toggle.focus({preventScroll:true});
  }
  function setOpen(open,restoreFocus=false,instant=false){
    if(open===isOpen&&!instant)return;
    if(instant||reduced.matches||!mobileViewport.matches||typeof menu.animate!=="function"){settle(open&&mobileViewport.matches,restoreFocus);return;}
    const wasHidden=menu.hidden,style=getComputedStyle(menu),from=wasHidden?"translateX(100%)":style.transform==="none"?"translateX(0)":style.transform;
    const fromOpacity=wasHidden?0.85:Number(style.opacity);const intended=++ticket;animation?.cancel();isOpen=open;menu.hidden=false;menu.inert=!open;lockDrawer(true);toggle.setAttribute("aria-expanded",String(open));toggle.setAttribute("aria-label",open?"Закрыть меню":"Открыть меню");
    if(restoreFocus&&mobileViewport.matches)toggle.focus({preventScroll:true});
    const preset=motionPreset(open?"travel":"enter",document);animation=menu.animate([{transform:from,opacity:fromOpacity},{transform:open?"translateX(0)":"translateX(100%)",opacity:open?1:.85}],{...preset,fill:"both"});
    animation.onfinish=()=>{if(intended!==ticket)return;if(!open){menu.hidden=true;menu.inert=true;lockDrawer(false);}animation?.cancel();animation=null;};
  }
  function close(restoreFocus=false){if(isOpen)setOpen(false,restoreFocus);}
  toggle.addEventListener("click",()=>setOpen(!isOpen));
  menu.addEventListener("click",event=>{const item=event.target.closest("a, button");if(item)close(true);});
  document.addEventListener("click",event=>{if(!menu.contains(event.target)&&!toggle.contains(event.target))close(menu.contains(document.activeElement));});
  document.addEventListener("focusin",event=>{if(!menu.contains(event.target)&&!toggle.contains(event.target))close();});
  document.addEventListener("keydown",event=>{if(event.key==="Escape"&&isOpen){event.preventDefault();close(true);}});
  window.addEventListener("hashchange",()=>close(menu.contains(document.activeElement)));
  mobileViewport.addEventListener("change",()=>settle(false));
  window.addEventListener("resize",()=>{if(document.body.classList.contains("mobile-drawer-open"))syncDrawerHeader();},{passive:true});
  reduced.addEventListener?.("change",()=>{if(reduced.matches)settle(isOpen);});
}

function bindStaticEvents() {
  bindBackToTop(main);
  bindMobileMenu();
  document.querySelectorAll("[data-theme-choice]").forEach((button) => {
    button.addEventListener("click", () => applyTheme(button.dataset.themeChoice,true,button));
  });
  document.getElementById("theme-toggle-mobile")?.addEventListener("click", toggleTheme);

  document.addEventListener("click", (event) => {
    const closer = event.target.closest("[data-close-dialog]");
    if (closer) closeDialog(closer.dataset.closeDialog);
    const tile = event.target.closest(".number-tile");
    if (tile?.matches("button") && !tile.disabled && state.catalog) {
      const number = Number(tile.dataset.number);
      const mode = tile.dataset.mode;
      if (mode === "number") selectNumber(number);
      else if (mode === "add") addRandomFromNumber(number);
    }
  });

  for (const id of ["number-dialog", "add-dialog", "finish-dialog", "filters-dialog", "route-dialog"]) {
    const dialog = document.getElementById(id);
    dialog?.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });
  }

  document.getElementById("select-options")?.addEventListener("click", (event) => {
    const option = event.target.closest(".picker-option");
    if (!option) return;
    chooseSelectOption(option.dataset.optionKind, option.dataset.optionValue);
  });
  document.getElementById("select-options")?.addEventListener("keydown", (event) => {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    const options = [...document.querySelectorAll("#select-options .picker-option")];
    if (!options.length) return;
    event.preventDefault();
    const index = options.indexOf(document.activeElement);
    let next = index;
    if (event.key === "ArrowDown") next = Math.min(options.length - 1, index + 1);
    if (event.key === "ArrowUp") next = Math.max(0, index - 1);
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = options.length - 1;
    options[next]?.focus({ preventScroll: true });
    options[next]?.scrollIntoView({ block: "nearest" });
  });
  const picker = document.getElementById("select-dialog");
  document.addEventListener("pointerdown", (event) => {
    if (picker?.open && !picker.contains(event.target) && !event.target.closest("[data-select]")) dismissPicker();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && picker?.open) { event.preventDefault(); dismissPicker(true); }
    if (event.key === "Tab" && picker?.open) { dismissPicker(true); }
  });
  function keepPickerAligned(event) {
    if (!picker?.open || (event.target instanceof Node && picker.contains(event.target))) return;
    const trigger = state.selectReturnFocus ? main.querySelector(state.selectReturnFocus) : null;
    const rect = trigger?.getBoundingClientRect();
    if (!trigger || !rect || rect.bottom < 0 || rect.top > window.innerHeight) { dismissPicker(); return; }
    positionPicker(picker, trigger, picker.dataset.kind);
  }
  window.addEventListener("resize", keepPickerAligned);
  window.addEventListener("scroll", keepPickerAligned, { capture: true, passive: true });
  window.addEventListener("hashchange", () => dismissPicker());

  const filtersSheet = document.getElementById("filters-sheet");
  filtersSheet?.addEventListener("click", handleFiltersSheetClick);
  filtersSheet?.addEventListener("input", (event) => {
    if (event.target.id !== "mobile-filter-search") return;
    state.builder.filters.query = event.target.value;
    saveBuilder();
    updateMobileFiltersCount();
  });
  document.getElementById("filters-dialog")?.addEventListener("close", () => {
    if (state.mobileFiltersApplied) {
      state.mobileFiltersApplied = false;
      return;
    }
    if (parseRoute(location.hash).name !== "builder") return;
    state.builderScroll = null;
    state.pendingFocus = "[data-action=\"open-filters\"]";
    paintBuilder();
  });
  document.getElementById("route-sheet")?.addEventListener("click", handleRouteSheetClick);

  document.getElementById("finish-cancel")?.addEventListener("click", () => closeDialog("finish-dialog"));
  document.getElementById("finish-confirm")?.addEventListener("click", finishRoute);

  main.addEventListener("click", handleMainClick);
  main.addEventListener("input", handleMainInput);
  main.addEventListener("submit", handleMainSubmit);
  main.addEventListener("pointerup", handleMarkerSelection);

  window.addEventListener("hashchange", () => {
    coach.navigation();
    settleThemeTransition(document);
    state.pendingSelection = null;
    state.scrollTutor = false;
    if (parseRoute(location.hash).name !== "report") state.reportView = "auto";
    updateChrome();
    render();
  });

  document.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (document.querySelector("dialog[open]")) return;
    if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    const target = event.target;
    const tag = String(target?.tagName || "").toLowerCase();
    if (["input", "textarea", "select", "button", "a"].includes(tag) || target?.isContentEditable) return;
    if (!state.catalog || main.hasAttribute("aria-busy") || parseRoute(location.hash).name !== "task") return;
    event.preventDefault();
    goStep(event.key === "ArrowRight" ? 1 : -1, event.key === "ArrowRight" ? "run-next" : "run-prev");
  });
}

/* ───────────────────────── Выбор номера и добавление в маршрут ───────────────────────── */

function resetFiltersState() {
  state.builder.filters = { query: "", category: "__all", difficulty: "all", source: "all" };
}

function levelCounts(tasks) {
  const counts = { easy: 0, medium: 0, hard: 0 };
  for (const task of tasks) if (counts[task.level] != null) counts[task.level] += 1;
  return counts;
}

function applyBuilderNumber(number, focusSelector = '[data-select="topic"]') {
  const entry = state.byNumber.get(number);
  if (!entry) return;
  state.builder.number = number;
  resetFiltersState();
  state.builderScroll = null;
  if (!entry.tasks.some((task) => state.byTask.get(task.id)?.level === state.builder.level)) state.builder.level = "medium";
  saveBuilder();
  state.pendingFocus = focusSelector;
  if (parseRoute(location.hash).name === "builder") {
    renderBuilder();
  } else {
    location.hash = routeHash();
  }
}

function selectNumber(number) {
  closeDialog("number-dialog");
  applyBuilderNumber(number, '[data-select="topic"]');
}

function addRandomFromNumber(number) {
  const entry = state.byNumber.get(number);
  if (!entry) return;
  const pool = entry.tasks.filter((task) => !state.route.includes(task.id));
  if (!pool.length) {
    showToast(`Все варианты задания №${number} уже в маршруте.`);
    return;
  }
  const chosen = pickRandom(pool);
  const meta = state.byTask.get(chosen.id);
  if (!meta) return;
  closeDialog("add-dialog");
  state.route.push(chosen.id);
  saveRoute();
  state.pendingFocus = null;
  const hash = taskHash(meta.number, meta.id);
  if (location.hash === hash) render();
  else location.hash = hash;
  showToast(`В маршрут добавлен вариант №${pad2(meta.variantNo)} задания №${meta.number}.`);
}

/* ───────────────────────── Маршрут: полка и сборка ───────────────────────── */

function filteredBuilderTasks(tasks) {
  const { query, category, difficulty, source } = state.builder.filters;
  const level = state.builder.level;
  const needle = normalizeAnswer(query);
  return tasks.filter((task) => {
    if (task.level !== level) return false;
    if (category !== "__all" && task.category !== category) return false;
    if (difficulty !== "all" && String(task.difficulty) !== difficulty) return false;
    if (source !== "all" && task.source !== source) return false;
    if (needle) {
      const haystack = normalizeAnswer(`${task.preview} ${task.source} ${task.category} вариант ${task.variantNo} №${task.variantNo}`);
      if (!haystack.includes(needle)) return false;
    }
    return true;
  });
}

function firstImageUrl(task) {
  const content = String(task.content || "");
  const htmlMatch = content.match(/<img[^>]*\bsrc\s*=\s*["']([^"']+)["']/i);
  const markdownMatch = content.match(/!\[[^\]]*\]\(\s*([^)\s]+)(?:\s+["'][^)]*["'])?\s*\)/);
  const url = htmlMatch?.[1] || markdownMatch?.[1] || "";
  return /^(assets\/|\.\/assets\/)/.test(url) ? url.replace(/^\.\//, "") : "";
}

function statusMarkHtml(status, className = "status-mark") {
  if (!status) return "";
  return `<span class="${className}" data-tone="${status}" aria-label="${status === "correct" ? "Ответ совпал" : "Ответ не совпал"}">${icon(status === "correct" ? "check" : "close", 12)}</span>`;
}

function cardMediaHtml(task) {
  const image = firstImageUrl(task);
  if (image) return `<img src="${escapeHtml(image)}" alt="" loading="lazy" decoding="async">`;
  return `<span class="variant-card__placeholder" aria-hidden="true">${icon("document", 26)}<span>${escapeHtml(task.category || "Вариант")}</span></span>`;
}

function variantCardHtml(task) {
  const meta = state.byTask.get(task.id);
  const picked = state.route.includes(task.id);
  const status = getProgress(task.id)?.status || "";
  const files = task.resources?.length || 0;
  const label = `вариант ${task.variantNo} задания ${task.number}`;
  return `<article class="variant-card level-${task.level}${picked ? " is-picked" : ""}" data-id="${task.id}">
    <div class="variant-card__media">${cardMediaHtml(task)}</div>
    <div class="variant-card__body">
      <div class="variant-card__top">
        <span class="variant-card__num">№${pad2(task.variantNo)}</span>
        <span class="variant-card__level">${levelTitle(task.level)}</span>
      </div>
      <p class="variant-card__meta">${escapeHtml(task.source)}${task.category ? ` · ${escapeHtml(task.category)}` : ""}</p>
      <p class="variant-card__preview">${escapeHtml(task.preview || "Условие задания")}</p>
      ${files ? `<span class="variant-card__files">${icon("file", 14)} ${files} ${plural(files, "файл", "файла", "файлов")}</span>` : ""}
    </div>
    <button class="variant-card__action" type="button" data-action="toggle-route" data-id="${task.id}" aria-pressed="${picked}" aria-label="${picked ? "Убрать" : "Добавить"} ${label} ${picked ? "из маршрута" : "в маршрут"}">
      ${picked ? `${icon("check", 15)}<span>В маршруте</span>` : `${icon("plus", 15)}<span>Добавить в маршрут</span>`}
    </button>
    ${status ? `<span class="variant-card__status">${statusMarkHtml(status)}</span>` : ""}
  </article>`;
}

function routeSummary() {
  const n = state.route.length;
  if (!n) return { text: "Пора стартовать", detail: "Бит ждёт первое задание. Отмечай варианты на полке." };
  const metas = state.route.map((id) => state.byTask.get(id)).filter(Boolean);
  const levels = new Set(metas.map((meta) => meta.level));
  const levelText = levels.size === 1 ? `${LEVEL_SHORT[metas[0].level]} уровень` : "разные уровни";
  return { text: `${n} ${plural(n, "вариант", "варианта", "вариантов")} · ${levelText}`, detail: metas.map((meta) => `№${meta.number}·${pad2(meta.variantNo)}`).join(" → ") };
}

function routeTrayHtml() {
  const count = state.route.length;
  const summary = routeSummary();
  const tokens = count ? state.route.map((id, index) => {
    const meta = state.byTask.get(id);
    if (!meta) return "";
    const status = getProgress(id)?.status || "";
    return `<button class="route-token level-${meta.level}${status ? ` is-${status}` : ""}" type="button" data-action="route-remove" data-id="${id}" aria-label="Убрать шаг ${index + 1}, вариант ${meta.variantNo} задания ${meta.number}, из маршрута">
      <span class="route-token__index">${index + 1}</span>
      <span class="route-token__label">№${meta.number}·${pad2(meta.variantNo)}</span>
      ${statusMarkHtml(status, "route-token__mark")}
      <span class="route-token__x" aria-hidden="true">×</span>
    </button>`;
  }).join("") : `<p class="route-tray__empty bit-route-empty">${bitMarkHtml()}<span>${escapeHtml(summary.detail)}</span></p>`;

  const infoInner = `<span class="route-tray__kicker">Маршрут на сегодня</span>
      <strong class="route-tray__summary" id="route-summary">${escapeHtml(summary.text)}</strong>`;
  return `<footer class="route-tray" aria-label="Маршрут на сегодня" tabindex="-1">
    ${count ? `<button class="route-tray__info route-tray__info--action" type="button" data-action="open-route-sheet" aria-haspopup="dialog" aria-label="Открыть маршрут: ${escapeHtml(summary.text)}">${infoInner}<span class="route-tray__chevron" aria-hidden="true">${icon("chevron", 16)}</span></button>` : `<div class="route-tray__info">${infoInner}</div>`}
    <div class="route-tray__tokens${count ? "" : " is-empty"}" aria-label="Шаги маршрута">${tokens}</div>
    <div class="route-tray__actions">
      <button class="btn btn--ghost" type="button" data-action="route-clear" ${count ? "" : "disabled"}>Очистить</button>
      <button class="btn btn--primary route-start-btn" type="button" data-action="route-start" ${count ? "" : "disabled"}>${icon("arrowRight", 18)}<span class="route-start-btn__long">Начать маршрут</span><span class="route-start-btn__short">Начать</span></button>
    </div>
  </footer>`;
}

function builderHtml(tasks) {
  const entry = state.byNumber.get(state.builder.number);
  const level = state.builder.level;
  const counts = levelCounts(tasks);
  const filters = state.builder.filters;
  const visible = filteredBuilderTasks(tasks);
  const hasFilters = Boolean(filters.query.trim()) || filters.category !== "__all" || filters.difficulty !== "all" || filters.source !== "all";
  const activeFilterCount = [filters.query.trim(), filters.category !== "__all", filters.difficulty !== "all", filters.source !== "all"].filter(Boolean).length;
  const categories = entry.categories || [];
  const sources = entry.sources || [];
  const difficulties = entry.difficulties || {};

  const categoryLabel = filters.category === "__all" ? "Все подкатегории" : filters.category;
  const difficultyText = filters.difficulty === "all" ? "Любая сложность" : difficultyLabel(filters.difficulty);
  const sourceLabel = filters.source === "all" ? "Все источники" : filters.source;

  const levelTabs = LEVELS.map((value) => `<button class="level-tab level-${value}${value === level ? " is-active" : ""}" type="button" role="tab" aria-selected="${value === level}" data-action="builder-level" data-level="${value}">
    <span class="level-tab__dot" aria-hidden="true"></span>
    <span class="level-tab__name">${levelTitle(value)}</span>
    <span class="level-tab__count">${counts[value]}</span>
  </button>`).join("");

  const numberRail = state.catalog.numbers.map((item) => `<button class="number-rail__link${item.number === state.builder.number ? " is-current" : ""}" type="button" data-action="builder-number" data-number="${item.number}" title="${escapeHtml(item.title)}" aria-label="Задание ${item.number}: ${escapeHtml(item.title)}"${item.number === state.builder.number ? ' aria-current="true"' : ""}>${item.number}</button>`).join("");

  const cards = visible.length ? visible.map(variantCardHtml).join("") : `<div class="empty-shelf bit-shelf-empty">${mascotHtml("search")}<div><h2>Бит не нашёл ни одной задачи</h2><p>Даже лупа не помогла. Попробуй изменить запрос или сбросить фильтры — на полке есть другие варианты.</p><button class="btn btn--primary" type="button" data-action="builder-reset-filters">Сбросить фильтры</button></div></div>`;

  return `<div class="builder">
    <header class="builder-intro"><div><h1>Маршрут</h1><p>Выбери задания для тренировки и собери свою подборку.</p></div></header>
    <header class="builder__top">
      <div class="topic-field">
        <span class="eyebrow" id="builder-topic-label">Задание</span>
        <button class="select-trigger select-trigger--topic" id="builder-topic" type="button" role="combobox" aria-haspopup="listbox" aria-controls="select-options" aria-expanded="false" aria-labelledby="builder-topic-label builder-topic-value" data-action="open-select" data-select="topic" data-current-value="${entry.number}">
          <span class="select-trigger__value" id="builder-topic-value">№${entry.number} · ${escapeHtml(entry.title)}</span>
          ${icon("chevron", 18)}
        </button>
      </div>
      <div class="level-tabs" role="tablist" aria-label="Учебный уровень">${levelTabs}</div>
      <button class="filters-toggle" type="button" data-action="open-filters" aria-haspopup="dialog">
        ${icon("sliders", 18)}<span>Поиск и фильтры</span>
        ${activeFilterCount ? `<span class="filters-toggle__badge">${activeFilterCount}</span>` : ""}
      </button>
    </header>

    <section class="filters" id="builder-filters" aria-label="Поиск и фильтры вариантов">
      <label class="search-field">
        ${icon("search", 18)}
        <span class="sr-only">Поиск по вариантам</span>
        <input id="builder-search" type="search" placeholder="Поиск по условию, источнику, категории…" autocomplete="off" value="${escapeHtml(filters.query)}">
      </label>
      <button class="select-trigger select-trigger--filter" id="filter-category" type="button" role="combobox" aria-haspopup="listbox" aria-controls="select-options" aria-expanded="false" aria-label="Подкатегория: ${escapeHtml(categoryLabel)}" data-action="open-select" data-select="category" data-current-value="${escapeHtml(filters.category)}"><span class="select-trigger__value">${escapeHtml(categoryLabel)}</span>${icon("chevron", 16)}</button>
      <button class="select-trigger select-trigger--filter" id="filter-difficulty" type="button" role="combobox" aria-haspopup="listbox" aria-controls="select-options" aria-expanded="false" aria-label="Сложность в карточке: ${escapeHtml(difficultyText)}" data-action="open-select" data-select="difficulty" data-current-value="${escapeHtml(filters.difficulty)}"><span class="select-trigger__value">${escapeHtml(difficultyText)}</span>${icon("chevron", 16)}</button>
      <button class="select-trigger select-trigger--filter" id="filter-source" type="button" role="combobox" aria-haspopup="listbox" aria-controls="select-options" aria-expanded="false" aria-label="Источник: ${escapeHtml(sourceLabel)}" data-action="open-select" data-select="source" data-current-value="${escapeHtml(filters.source)}"><span class="select-trigger__value">${escapeHtml(sourceLabel)}</span>${icon("chevron", 16)}</button>
      <button class="filters__reset" type="button" data-action="builder-reset-filters" ${hasFilters ? "" : "disabled"}>Сбросить</button>
    </section>

    <div class="number-rail-heading"><span>Номера заданий</span><button class="number-picker-link" type="button" data-action="open-numbers" aria-haspopup="dialog">Все номера ${icon("chevron", 14)}</button></div><nav class="number-rail" aria-label="Перейти к другому номеру задания">${numberRail}</nav>

    <div class="builder__results"><div class="builder-results-copy"><p class="builder__count" id="bank-count" role="status" aria-live="polite">Показано <strong>${visible.length}</strong> из ${tasks.length} ${plural(tasks.length, "варианта", "вариантов", "вариантов")}</p><p class="builder__hint">Клик по карточке добавляет вариант в маршрут.</p></div><div class="builder-random-actions" aria-label="Случайный выбор"><button class="btn btn--ghost btn--random" type="button" data-action="builder-random" title="Добавить один вариант текущего номера и уровня" ${visible.length ? "" : "disabled"}>${icon("shuffle",17)}<span>Случайное задание</span></button><button class="btn btn--primary builder-generator" data-action="open-random-route" type="button" aria-haspopup="dialog">${icon("shuffle",19)}<span>Случайный маршрут</span></button></div></div>

    <div class="builder__scroll">
      <section class="shelf-grid" aria-label="Варианты задания №${entry.number}">${cards}</section>
    </div>

    ${routeTrayHtml()}
  </div>`;
}

function captureBuilderScroll() {
  const shelf = main.querySelector(".builder__scroll");
  state.builderScroll = { shelf: shelf ? shelf.scrollTop : 0, page: window.scrollY };
}

function restoreBuilderScroll() {
  if (!state.builderScroll) return;
  const { shelf, page } = state.builderScroll;
  const node = main.querySelector(".builder__scroll");
  if (node) node.scrollTop = shelf;
  if (window.scrollY !== page) window.scrollTo(0, page);
  state.builderScroll = null;
}

function paintBuilder() {
  const tasks = state.numbersData.get(state.builder.number);
  const entry = state.byNumber.get(state.builder.number);
  if (!tasks || !entry) return;
  clearLoading();
  paintContent(main, builderHtml(tasks));
  main.querySelectorAll(".variant-card__media img").forEach(markLoadingImage);
  restoreBuilderScroll();
  updateChrome();
  state.rendered = true;
  applyPendingFocus();
}

async function renderBuilder(options = {}) {
  if (!options.keepScroll) state.builderScroll = null;
  const number = state.builder.number;
  const tasks = state.numbersData.get(number);
  if (tasks) {
    paintBuilder();
    return;
  }
  showLoading("builder");
  const isCurrent = () => parseRoute(location.hash).name === "builder" && state.builder.number === number;
  try {
    await loadNumber(number);
    if (!isCurrent()) return;
    paintBuilder();
  } catch (error) {
    if (!isCurrent()) return;
    console.error(error);
    renderFatal(error.message);
  }
}

function toggleRouteId(id, focusAfter = true) {
  if (!state.byTask.has(id)) return;
  const index = state.route.indexOf(id);
  captureBuilderScroll();
  if (index >= 0) state.route.splice(index, 1);
  else state.route.push(id);
  saveRoute();
  if (focusAfter) state.pendingFocus = `[data-action="toggle-route"][data-id="${id}"]`;
  paintBuilder();
}

function removeRouteId(id) {
  const index = state.route.indexOf(id);
  if (index < 0) return;
  captureBuilderScroll();
  state.route.splice(index, 1);
  saveRoute();
  state.pendingFocus = main.querySelector(`[data-action="toggle-route"][data-id="${id}"]`) ? `[data-action="toggle-route"][data-id="${id}"]` : ".route-tray";
  paintBuilder();
}

function startRoute() {
  if (!state.route.length) return;
  const meta = state.byTask.get(state.route[0]);
  if (!meta) return;
  state.pendingFocus = null;
  state.builderScroll = null;
  location.hash = taskHash(meta.number, meta.id);
}

function randomIntoRoute() {
  const tasks = state.numbersData.get(state.builder.number) || [];
  const visible = filteredBuilderTasks(tasks);
  if (!visible.length) return;
  const unseen = visible.filter((task) => !state.route.includes(task.id));
  if (!unseen.length) {
    showToast("Все подходящие варианты уже в маршруте.");
    return;
  }
  const chosen = pickRandom(unseen);
  state.route.push(chosen.id);
  saveRoute();
  state.pendingFocus = `[data-action="toggle-route"][data-id="${chosen.id}"]`;
  const card = main.querySelector(`.variant-card[data-id="${chosen.id}"]`);
  const shelf = main.querySelector(".builder__scroll");
  if (card && shelf) {
    const cardRect = card.getBoundingClientRect();
    const shelfRect = shelf.getBoundingClientRect();
    if (cardRect.top < shelfRect.top || cardRect.bottom > shelfRect.bottom) shelf.scrollTop += cardRect.top - shelfRect.top - 12;
  } else if (card) {
    card.scrollIntoView({ block: "center" });
  }
  captureBuilderScroll();
  paintBuilder();
  showToast(`В маршрут добавлен вариант №${pad2(chosen.variantNo)}.`);
}

/* ───────────────────────── Маршрут: прохождение ───────────────────────── */

function valuesFromRecord(task, record) {
  return validValues(task, record?.values);
}

function feedbackModel(status, empty = false) {
  if (empty) return { tone: "empty", text: "Сначала введи ответ." };
  if (status === "correct") return { tone: "correct", text: "Есть контакт! Совпало с эталоном." };
  if (status === "wrong") return { tone: "wrong", text: "Бит верит в тебя. Пока не совпало — исправь и проверь снова." };
  return { tone: "idle", text: "" };
}

function feedbackHtml(status) {
  const model = feedbackModel(status);
  return feedbackInner(model);
}

function feedbackInner(model) {
  if (model.tone === "idle") return "";
  return `${bitMarkHtml(model.tone === "correct" ? "happy" : model.tone === "wrong" ? "focus" : "search")}<span>${escapeHtml(model.text)}</span>`;
}

function answerFieldsHtml(task, values) {
  const type = task.answer.type;
  if (type === "text_match") {
    return `<label class="answer-field answer-field--single"><span class="answer-field__label">Твой ответ</span><input class="answer-input" data-answer="text" type="text" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Введи ответ" value="${escapeHtml(values)}" aria-describedby="answer-feedback"></label>`;
  }
  if (type === "ege_two_inputs_match") {
    return [0, 1].map((index) => `<label class="answer-field"><span class="answer-field__label">Ответ ${index + 1}</span><input class="answer-input" data-answer-index="${index}" type="text" inputmode="numeric" autocomplete="off" placeholder="${index === 0 ? "Первое число" : "Второе число"}" value="${escapeHtml(values[index])}" aria-describedby="answer-feedback"></label>`).join("");
  }
  const options = task.answer.options || {};
  const rows = Math.max(1, Number(options.rows) || 1);
  const cols = Math.max(1, Number(options.columns) || 1);
  let grid = "";
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      grid += `<label class="answer-table-cell"><span class="sr-only">Строка ${r + 1}, столбец ${c + 1}</span><input class="answer-input" data-answer-row="${r}" data-answer-col="${c}" type="text" inputmode="numeric" autocomplete="off" placeholder="${rows > 1 || cols > 1 ? `${r + 1}·${c + 1}` : "Ответ"}" value="${escapeHtml(values[r][c])}" aria-describedby="answer-feedback"></label>`;
    }
  }
  return `<fieldset class="answer-table"><legend class="answer-field__label">Ответ · таблица ${rows}×${cols}</legend><div class="answer-table__grid" style="--cols:${cols}">${grid}</div></fieldset>`;
}

function answerFormHtml(task, values, status) {
  const correctLines = formatCorrectAnswer(task.answer);
  return `<form class="answer-form" data-answer-form novalidate>
    ${answerFieldsHtml(task, values)}
    <button class="check-btn" type="submit">${icon("arrowRight", 18)}<span>Проверить ответ</span></button>
    <div class="answer-feedback" id="answer-feedback" role="status" aria-live="polite" data-tone="${status === "correct" ? "correct" : status === "wrong" ? "wrong" : "idle"}">${feedbackHtml(status)}</div>
  </form>
  <div class="answer-meta">
    <button class="reveal-btn" type="button" data-action="reveal-answer" aria-expanded="false">Показать эталон</button>
    <p class="answer-note">Сверяем с эталоном локальной копии. Не оценка.</p>
  </div>
  <div class="correct-answer" hidden>
    <span class="correct-answer__label">Эталонный ответ</span>
    <div class="correct-answer__lines">${correctLines.length ? correctLines.map((line) => `<span>${escapeHtml(line)}</span>`).join("") : `<span>В карточке не указан эталон.</span>`}</div>
  </div>`;
}

function filesHtml(task) {
  const resources = Array.isArray(task.resources) ? task.resources : [];
  if (!resources.length) return "";
  return `<section class="task-files" id="task-files" tabindex="-1" aria-labelledby="task-files-title"><div class="task-files__heading"><h2 id="task-files-title">${icon("file", 20)} Файлы к заданию <span class="resource-count">${resources.length}</span></h2></div><p class="task-files__intro">Скачай исходные данные, которые понадобятся для решения.</p><div class="task-files__list">${resources.map((file) => {
    const size = formatBytes(file.bytes);
    return `<a class="file-link" href="${escapeHtml(file.path)}" download="${escapeHtml(file.title || "file")}" target="_blank" rel="noopener">${icon("file", 18)}<span class="file-link__name">${escapeHtml(file.title || "Файл")}</span>${size ? `<span class="file-link__size">${escapeHtml(size)}</span>` : ""}${icon("download", 16)}</a>`;
  }).join("")}</div><details class="resource-help"><summary>${bitMarkHtml("curious")}<span>Как работать с файлами?</span></summary><p>${resources.some(f=>[f.title,f.path].some(name=>/\.(xlsx?|ods|csv)$/i.test(name||"")))?"Таблицу можно открыть в Excel или другой программе для электронных таблиц.":"Открой скачанный файл подходящей программой или редактором."} Если решаешь на Python и читаешь файл через open(), положи его рядом со скриптом или укажи полный путь. Название в коде должно совпадать с именем файла.</p></details></section>`;
}

function tutorPanelHtml(task) {
  if (state.runUI.hintsOpen) {
    const hints = Array.isArray(task.hints) ? task.hints : [];
    return `<section class="tutor-panel" aria-label="Подсказки"><div class="tutor-panel__head"><h2>${bitMarkHtml("focus")} Подсказки</h2><button class="panel-close" type="button" data-action="toggle-hints" aria-label="Скрыть подсказки">${icon("close", 17)}</button></div>${hints.length ? hints.map((hint, index) => `<article class="hint-card"><h3>${escapeHtml(hint.title || "Подсказка")}</h3><div class="rich hint-card__body" data-hint="${index}"></div></article>`).join("") : `<p class="tutor-empty">К этой карточке нет текстовой подсказки. Попробуй сначала выписать данные и открыть нужный конспект в разделе «Теория».</p>`}</section>`;
  }
  if (state.runUI.videosOpen) {
    const videos = Array.isArray(task.videos) ? task.videos : [];
    return `<section class="tutor-panel" aria-label="Видеоразборы"><div class="tutor-panel__head"><h2>Видеоразборы</h2><button class="panel-close" type="button" data-action="toggle-videos" aria-label="Скрыть видеоразборы">${icon("close", 17)}</button></div>${videos.length ? videos.map((video) => {
      const url = isHttpUrl(video.url) ? video.url : "#";
      return `<a class="video-link" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${icon("play", 18)}<span>${escapeHtml(video.title || "Видеоразбор")}</span>${icon("external", 16)}</a>`;
    }).join("") : `<p class="tutor-empty">К этой карточке не приложен видеоразбор.</p>`}${videos.length ? `<p class="tutor-note">Видео открывается во внешнем браузере — для просмотра нужен интернет.</p>` : ""}</section>`;
  }
  return "";
}

function scratchpadHtml(taskId) {
  if (!state.runUI.scratchOpen) return "";
  return `<section class="scratchpad" aria-label="Черновик"><div class="scratchpad__head"><span class="scratchpad__title">${icon("edit", 17)} Черновик</span><span class="scratchpad__hint">Сохраняется только в этом браузере</span></div><textarea id="scratchpad" rows="5" placeholder="Здесь можно писать вычисления и заметки к заданию…" spellcheck="false">${escapeHtml(loadScratch(taskId))}</textarea></section>`;
}

function toolbarHtml(task) {
  const hints = task.hints?.length || 0;
  const videos = task.videos?.length || 0;
  return `<div class="task-toolbar" role="toolbar" aria-label="Инструменты задания">
    ${task.resources?.length?`<button class="tool-btn tool-btn--resource" type="button" data-action="jump-files">${icon("download",17)}<span>Файлы · ${task.resources.length}</span></button>`:""}
    <button class="tool-btn${state.runUI.scratchOpen ? " is-active" : ""}" type="button" data-action="toggle-scratch" aria-expanded="${state.runUI.scratchOpen}" aria-controls="scratchpad">${icon("edit", 17)}<span>Черновик</span></button>
    <button class="tool-btn${state.runUI.markerOn ? " is-active" : ""}" type="button" data-action="toggle-marker" aria-pressed="${state.runUI.markerOn}">${icon("marker", 17)}<span>Маркер</span></button>
    <button class="tool-btn${state.runUI.hintsOpen ? " is-active" : ""}" type="button" data-action="toggle-hints" aria-expanded="${state.runUI.hintsOpen}">${icon("bulb", 17)}<span>Подсказка${hints > 1 ? ` · ${hints}` : ""}</span></button>
    <button class="tool-btn${state.runUI.videosOpen ? " is-active" : ""}" type="button" data-action="toggle-videos" aria-expanded="${state.runUI.videosOpen}">${icon("play", 17)}<span>Видео${videos > 1 ? ` · ${videos}` : ""}</span></button>
    <a class="tool-btn tool-btn--theory" href="${guideHash(state.byTask.get(task.id)?.number||1)}">${icon("bulb",17)}<span>К теории</span></a>
    <button class="tool-btn" type="button" data-action="copy-link">${icon("copy", 17)}<span>Ссылка</span></button>
  </div>`;
}

function routeRailHtml(currentId) {
  return `<nav class="route-rail" aria-label="Шаги маршрута">${state.route.map((id, index) => {
    const meta = state.byTask.get(id);
    if (!meta) return "";
    const status = getProgress(id)?.status || "";
    return `<a class="route-step level-${meta.level}${id === currentId ? " is-current" : ""}${status ? ` is-${status}` : ""}" href="${taskHash(meta.number, id)}" data-action="run-step" data-step="${index}" data-id="${id}"${id === currentId ? ' aria-current="step"' : ""}>
      <span class="route-step__index">${index + 1}</span>
      <span class="route-step__body"><span class="route-step__label">№${meta.number}·${pad2(meta.variantNo)}</span><span class="route-step__level">${levelTitle(meta.level)}</span></span>
      ${status ? `<span class="route-step__mark status-mark" data-tone="${status}" aria-label="${status === "correct" ? "Ответ совпал" : "Ответ не совпал"}">${icon(status === "correct" ? "check" : "close", 12)}</span>` : ""}
    </a>`;
  }).join("")}</nav>`;
}

function runHtml(task) {
  const meta = state.byTask.get(task.id);
  const entry = state.byNumber.get(meta.number);
  const step = Math.max(0, state.route.indexOf(task.id));
  const record = getProgress(task.id);
  const status = record?.status || "";
  const values = valuesFromRecord(task, record);
  const countText = `${state.route.length} ${plural(state.route.length, "вариант", "варианта", "вариантов")} · шаг ${step + 1} из ${state.route.length}`;
  const total = entry?.count || entry?.tasks?.length || 0;
  return `<div class="run">
    <header class="run-head">
      <div class="run-head__left">
        <a class="back-btn" href="#/route">${icon("arrowLeft", 18)}<span>Изменить маршрут</span></a>
        <div class="run-head__title"><span class="eyebrow">Маршрут</span><strong>№${meta.number} ${escapeHtml(meta.title)}</strong></div>
      </div>
      <div class="run-head__right">
        <span class="run-count">${escapeHtml(countText)}</span>
        <button class="run-tool" type="button" data-action="open-add">${icon("plus", 17)}<span>Добавить</span></button>
        <button class="run-tool run-tool--finish" type="button" data-action="open-finish">Завершить</button>
      </div>
    </header>

    ${routeRailHtml(task.id)}

    <article class="work-paper run-paper" aria-labelledby="run-paper-title">
      <header class="work-paper__head">
        <div class="work-paper__title-wrap">
          <div class="work-paper__title-row">
            <h1 class="work-title" id="run-paper-title" tabindex="-1">Вариант ${pad2(meta.variantNo)}</h1>
            ${total ? `<span class="work-paper__of">/ ${total}</span>` : ""}
            <span class="level-badge level-${meta.level}"><i aria-hidden="true"></i>${levelTitle(meta.level)}</span>
          </div>
          <p class="work-paper__meta">${escapeHtml(task.source)}${task.category ? ` · ${escapeHtml(task.category)}` : ""}</p>
        </div>
        <div class="work-paper__nav">
          <button class="paper-arrow" type="button" data-action="run-prev" aria-label="Предыдущий шаг маршрута" ${step <= 0 ? "disabled" : ""}>${icon("arrowLeft", 20)}</button>
          <button class="paper-arrow" type="button" data-action="run-next" aria-label="Следующий шаг маршрута" ${step >= state.route.length - 1 ? "disabled" : ""}>${icon("arrowRight", 20)}</button>
        </div>
      </header>

      <div class="work-paper__body">
        ${toolbarHtml(task)}
        ${scratchpadHtml(task.id)}
        <div class="rich task-content${state.runUI.markerOn ? " is-marker-active" : ""}" data-rich></div>
        ${filesHtml(task)}
        ${tutorPanelHtml(task)}
      </div>

      <footer class="work-paper__foot">
        ${answerFormHtml(task, values, status)}
      </footer>
    </article>
  </div>`;
}

function mountRunContent(task) {
  mountMarkdown(main.querySelector(".task-content"), task.content || "");
  if (state.runUI.hintsOpen) {
    (task.hints || []).forEach((hint, index) => {
      mountMarkdown(main.querySelector(`[data-hint="${index}"]`), hint.markdown || "");
    });
  }
  const body = main.querySelector(".work-paper__body");
  if (body) body.scrollTop = 0;
  const rail = main.querySelector(".route-rail");
  const current = rail?.querySelector(".route-step.is-current");
  if (rail && current) {
    const railRect = rail.getBoundingClientRect();
    const currentRect = current.getBoundingClientRect();
    if (currentRect.left < railRect.left || currentRect.right > railRect.right) {
      rail.scrollLeft += currentRect.left - railRect.left - 16;
    }
  }
  if (state.scrollTutor) {
    state.scrollTutor = false;
    requestAnimationFrame(() => main.querySelector(".tutor-panel")?.scrollIntoView({ block: "start", behavior: "smooth" }));
  }
}

function paintRun(task, options = {}) {
  state.currentTask = task;
  state.runTaskId = task.id;
  clearLoading();
  paintContent(main, runHtml(task));
  mountRunContent(task);
  updateChrome();
  state.rendered = true;
  applyPendingFocus();
  if (options.focusTitle) {
    const title = main.querySelector(".work-title");
    title?.focus({ preventScroll: true });
  }
}

async function renderRun(route) {
  const meta = state.byTask.get(route.taskId);
  if (!meta || meta.number !== route.number) {
    renderNotFound("Такого варианта нет в банке заданий.");
    return;
  }
  if (!state.route.includes(route.taskId)) {
    state.route = [route.taskId];
    saveRoute();
  }
  if (!state.numbersData.has(route.number)) {
    showLoading("task");
    try {
      await loadNumber(route.number);
      if (parseRoute(location.hash).taskId !== route.taskId) return;
    } catch (error) {
      if (parseRoute(location.hash).taskId !== route.taskId) return;
      console.error(error);
      renderFatal(error.message);
      return;
    }
  }
  const task = (state.numbersData.get(route.number) || []).find((item) => item.id === route.taskId);
  if (!task) {
    renderNotFound("Этот вариант не найден в загруженном задании.");
    return;
  }
  if (state.runTaskId !== task.id) {
    state.runUI.hintsOpen = false;
    state.runUI.videosOpen = false;
    state.runUI.markerOn = false;
  }
  if (!state.pendingFocus) state.pendingFocus = ".work-title";
  paintRun(task);
}

function collectAnswer(task) {
  const type = task.answer.type;
  if (type === "text_match") return main.querySelector('.answer-input[data-answer="text"]')?.value ?? "";
  if (type === "ege_two_inputs_match") {
    return [0, 1].map((index) => main.querySelector(`.answer-input[data-answer-index="${index}"]`)?.value ?? "");
  }
  const rows = Math.max(1, Number(task.answer.options?.rows) || 1);
  const cols = Math.max(1, Number(task.answer.options?.columns) || 1);
  return Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => main.querySelector(`.answer-input[data-answer-row="${r}"][data-answer-col="${c}"]`)?.value ?? ""));
}

function answerIsEmpty(task, values) {
  if (task.answer.type === "text_match") return !String(values ?? "").trim();
  if (task.answer.type === "ege_two_inputs_match") return values.every((value) => !String(value ?? "").trim());
  return values.every((row) => row.every((value) => !String(value ?? "").trim()));
}

function setFeedback(model) {
  const node = document.getElementById("answer-feedback");
  if (!node) return;
  node.dataset.tone = model.tone;
  node.innerHTML = feedbackInner(model);
}

function syncStepMark(taskId, status) {
  const step = main.querySelector(`.route-step[data-id="${taskId}"]`);
  if (!step) return;
  step.classList.toggle("is-correct", status === "correct");
  step.classList.toggle("is-wrong", status === "wrong");
  let mark = step.querySelector(".route-step__mark");
  if (!status) {
    mark?.remove();
    return;
  }
  if (!mark) {
    mark = document.createElement("span");
    mark.className = "route-step__mark status-mark";
    step.append(mark);
  }
  mark.dataset.tone = status;
  mark.setAttribute("aria-label", status === "correct" ? "Ответ совпал" : "Ответ не совпал");
  mark.innerHTML = icon(status === "correct" ? "check" : "close", 12);
}

function handleAnswerInput() {
  const task = state.currentTask;
  if (!task) return;
  const values = collectAnswer(task);
  const previous = getProgress(task.id);
  const hadStatus = Boolean(previous?.status);
  saveProgressRecord(task.id, values, "");
  if (hadStatus) {
    setFeedback(feedbackModel("idle"));
    syncStepMark(task.id, "");
  }
  updateChrome();
}

function handleAnswerSubmit(event) {
  const form = event.target.closest("[data-answer-form]");
  if (!form) return;
  event.preventDefault();
  const task = state.currentTask;
  if (!task) return;
  const values = collectAnswer(task);
  if (answerIsEmpty(task, values)) {
    saveProgressRecord(task.id, values, "");
    setFeedback(feedbackModel("", true));
    syncStepMark(task.id, "");
    updateChrome();
    return;
  }
  const correct = checkAnswer(task.answer, values);
  const status = correct ? "correct" : "wrong";
  saveProgressRecord(task.id, values, status);
  setFeedback(feedbackModel(status));
  syncStepMark(task.id, status);
  updateChrome();
}

function goStep(delta, focusAction) {
  const currentIndex = state.route.indexOf(state.currentTask?.id);
  if (currentIndex < 0) return;
  const nextIndex = currentIndex + delta;
  if (nextIndex < 0 || nextIndex >= state.route.length) return;
  const nextMeta = state.byTask.get(state.route[nextIndex]);
  if (!nextMeta) return;
  const targetDisabled = (focusAction === "run-prev" && nextIndex === 0) || (focusAction === "run-next" && nextIndex === state.route.length - 1);
  state.pendingFocus = focusAction && !targetDisabled ? `[data-action="${focusAction}"]` : ".route-step.is-current";
  const hash = taskHash(nextMeta.number, nextMeta.id);
  if (location.hash === hash) render();
  else location.hash = hash;
}

function toggleReveal() {
  const button = main.querySelector('[data-action="reveal-answer"]');
  const box = main.querySelector(".correct-answer");
  if (!button || !box) return;
  const expanded = button.getAttribute("aria-expanded") === "true";
  button.setAttribute("aria-expanded", String(!expanded));
  button.textContent = expanded ? "Показать эталон" : "Скрыть эталон";
  box.hidden = expanded;
}

async function copyCurrentLink() {
  const text = location.href;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      throw new Error("clipboard unavailable");
    }
    showToast("Ссылка на задание скопирована.");
  } catch (error) {
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.append(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      showToast(ok ? "Ссылка на задание скопирована." : "Не удалось скопировать ссылку. Скопируй адрес из строки браузера.");
    } catch (fallbackError) {
      showToast("Не удалось скопировать ссылку. Скопируй адрес из строки браузера.");
    }
  }
}

function handleMarkerSelection(event) {
  if (!state.runUI.markerOn) return;
  const content = event.target.closest?.(".task-content");
  if (!content) return;
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return;
  const range = selection.getRangeAt(0);
  if (!content.contains(range.commonAncestorContainer) || !content.contains(range.startContainer) || !content.contains(range.endContainer)) return;
  if (!String(selection).trim()) return;
  try {
    const mark = document.createElement("mark");
    mark.className = "user-mark";
    range.surroundContents(mark);
    selection.removeAllRanges();
  } catch (error) {
    const fragment = range.extractContents();
    const mark = document.createElement("mark");
    mark.className = "user-mark";
    mark.append(fragment);
    range.insertNode(mark);
    selection.removeAllRanges();
  }
}

/* ───────────────────────── Обработчики main ───────────────────────── */

function handleMainClick(event) {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const action = button.dataset.action;
  if(action === "open-random-route") {
    if(!state.catalog)return;
    openRouteGenerator(document.getElementById("random-route-dialog"),{tasks:[...state.byTask.values()],topics:state.catalog.numbers,getRoute:()=>[...state.route],getProgress:()=>state.progress,apply:(ids,mode)=>{captureBuilderScroll();state.route=mode==="replace"?[...ids]:[...state.route,...ids];saveRoute();state.pendingFocus=".route-tray";paintBuilder();showToast("Случайный маршрут готов: "+ids.length+" заданий.");}});return;
  }
  if (action === "open-numbers") { openNumberDialog(); return; }
  if (action === "jump-files") { const files=main.querySelector("#task-files");if(files){files.scrollIntoView({block:"start",behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});files.focus({preventScroll:true});}return; }
  if (action === "builder-level") {
    const level = button.dataset.level;
    if (!LEVELS.includes(level) || state.builder.level === level) return;
    state.builder.level = level;
    state.builderScroll = null;
    saveBuilder();
    state.pendingFocus = `.level-tab[data-level="${level}"]`;
    paintBuilder();
    return;
  }
  if (action === "builder-number") {
    const number = Number(button.dataset.number);
    if (number && number !== state.builder.number) selectNumber(number);
    return;
  }
  if (action === "builder-random") {
    randomIntoRoute();
    return;
  }
  if (action === "open-select") {
    openSelect(button.dataset.select, button);
    return;
  }
  if (action === "open-filters") {
    openFiltersSheet();
    return;
  }
  if (action === "open-route-sheet") {
    openRouteSheet();
    return;
  }
  if (action === "builder-reset-filters") {
    resetFiltersState();
    state.builderScroll = null;
    saveBuilder();
    state.pendingFocus = "#builder-search";
    paintBuilder();
    return;
  }
  if (action === "toggle-route") {
    toggleRouteId(button.dataset.id);
    return;
  }
  if (action === "route-remove") {
    removeRouteId(button.dataset.id);
    return;
  }
  if (action === "route-clear") {
    captureBuilderScroll();
    state.route = [];
    saveRoute();
    state.pendingFocus = ".route-tray";
    paintBuilder();
    return;
  }
  if (action === "route-start") {
    startRoute();
    return;
  }
  if (action === "run-prev" || action === "run-next") {
    if (button.disabled) return;
    goStep(action === "run-next" ? 1 : -1, action);
    return;
  }
  if (action === "run-step") {
    state.pendingFocus = ".route-step.is-current";
    return;
  }
  if (action === "open-add") {
    openAddDialog();
    return;
  }
  if (action === "open-finish") {
    openFinishDialog();
    return;
  }
  if (action === "toggle-scratch") {
    state.runUI.scratchOpen = !state.runUI.scratchOpen;
    state.pendingFocus = state.runUI.scratchOpen ? "#scratchpad" : '[data-action="toggle-scratch"]';
    if (state.currentTask) paintRun(state.currentTask);
    return;
  }
  if (action === "toggle-marker") {
    state.runUI.markerOn = !state.runUI.markerOn;
    button.classList.toggle("is-active", state.runUI.markerOn);
    button.setAttribute("aria-pressed", String(state.runUI.markerOn));
    main.querySelector(".task-content")?.classList.toggle("is-marker-active", state.runUI.markerOn);
    return;
  }
  if (action === "toggle-hints") {
    state.runUI.hintsOpen = !state.runUI.hintsOpen;
    if (state.runUI.hintsOpen) state.runUI.videosOpen = false;
    state.pendingFocus = '[data-action="toggle-hints"]';
    state.scrollTutor = state.runUI.hintsOpen;
    if (state.currentTask) paintRun(state.currentTask);
    return;
  }
  if (action === "toggle-videos") {
    state.runUI.videosOpen = !state.runUI.videosOpen;
    if (state.runUI.videosOpen) state.runUI.hintsOpen = false;
    state.pendingFocus = '[data-action="toggle-videos"]';
    state.scrollTutor = state.runUI.videosOpen;
    if (state.currentTask) paintRun(state.currentTask);
    return;
  }
  if (action === "reveal-answer") {
    toggleReveal();
    return;
  }
  if (action === "copy-link") {
    copyCurrentLink();
    return;
  }
  if (action === "report-download-html") {
    downloadReportHtml();
    return;
  }
  if (action === "report-print-pdf") {
    printReportPdf();
    return;
  }
  if (action === "report-view-current" || action === "report-view-completed") {
    state.reportView = action === "report-view-current" ? "current" : "completed";
    state.pendingFocus = `[data-action="${action}"]`;
    renderReport();
  }
}

function handleMainInput(event) {
  const target = event.target;
  if (target.id === "builder-search") {
    state.builder.filters.query = target.value;
    saveBuilder();
    state.builderScroll = null;
    state.pendingFocus = "#builder-search";
    state.pendingSelection = [target.selectionStart ?? target.value.length, target.selectionEnd ?? target.value.length];
    paintBuilder();
    return;
  }
  if (target.id === "report-student-label") {
    updateReportStudentLabel(target.value);
    return;
  }
  if (target.id === "scratchpad") {
    if (state.currentTask) saveScratch(state.currentTask.id, target.value);
    return;
  }
  if (target.closest(".answer-form") && target.classList.contains("answer-input")) {
    handleAnswerInput();
  }
}

function handleMainSubmit(event) {
  if (event.target.closest("[data-answer-form]")) handleAnswerSubmit(event);
}

/* ───────────────────────── Роутер и запуск ───────────────────────── */

async function render() {
  const hash = location.hash;
  await renderPage();
  if (hash === location.hash && state.catalog) coach.page(parseRoute(hash));
}

async function renderPage() {
  const route = parseRoute(location.hash);
  if (!state.catalog) {
    if (state.catalogLoading) showLoading(route.name === "guide" && route.number === 0 ? "guide-index" : route.name === "guide" && route.number > 0 ? "guide-pilot" : route.name);
    return;
  }
  if (route.name === "builder") {
    await renderBuilder();
    return;
  }
  if (route.name === "task") {
    await renderRun(route);
    return;
  }
  if (route.name === "report") {
    await renderReport();
    return;
  }
  if (route.name === "guide") {
    await renderGuide({ route, main, numbers: state.catalog.numbers, showLoading, clearLoading, updateChrome, openPractice: applyBuilderNumber });
    return;
  }
  if (route.name === "run") {
    if (state.route.length) {
      const meta = state.byTask.get(state.route[0]);
      location.replace(taskHash(meta.number, meta.id));
    } else {
      location.replace(routeHash());
    }
    return;
  }
  renderNotFound();
}

let booted = false;

async function boot() {
  state.catalogLoading = true;
  if (!booted) {
    booted = true;
    bindStaticEvents();
  }
  const initialRoute = parseRoute(location.hash);
  showLoading(initialRoute.name === "guide" && initialRoute.number === 0 ? "guide-index" : initialRoute.name === "guide" && initialRoute.number > 0 ? "guide-pilot" : initialRoute.name);
  applyTheme(currentTheme(), false);
  renderNumberDialogs();
  try {
    await loadCatalog();
    loadStoredState();
    state.catalogLoading = false;
    renderNumberDialogs();
    await render();
  } catch (error) {
    state.catalogLoading = false;
    renderNumberDialogs();
    console.error(error);
    renderFatal(error.message || "Неизвестная ошибка");
  }
}

boot();
