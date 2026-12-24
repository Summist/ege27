/*
 * EGE27 · подготовка к ЕГЭ по информатике.
 * Один IIFE, без фреймворков и сетевых запросов.
 * Две темы: тёмная «Ночной маршрут» и светлая «Конспект».
 */
(function () {
  "use strict";

  var APP_DATA = window.EGE27_DATA;

  /* ---------------------------------------------------------------------
   * Константы и мелкие утилиты
   * ------------------------------------------------------------------- */
  var APP_VERSION = "1.0.0";
  var LEVELS = ["easy", "medium", "hard"];
  var DEFAULT_LEVEL_TITLES = { easy: "Лёгкий", medium: "Средний", hard: "Сложный" };
  var KIND_LABELS = { video: "Видео", document: "Документ", link: "Ссылка" };
  var SAVE_DELAY_MS = 300;

  var hasOwn = Object.prototype.hasOwnProperty;

  function isNonEmpty(value) {
    return typeof value === "string" && value.trim().length > 0;
  }

  function pad2(value) {
    return String(value).padStart(2, "0");
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      switch (ch) {
        case "&": return "&amp;";
        case "<": return "&lt;";
        case ">": return "&gt;";
        case '"': return "&quot;";
        case "'": return "&#39;";
        default: return ch;
      }
    });
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  var dateTimeFormatter = new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });

  function formatFullDate(date) {
    if (!(date instanceof Date) || isNaN(date.getTime())) return "время не указано";
    return dateTimeFormatter.format(date);
  }

  function localStamp(date) {
    return (
      date.getFullYear() + "-" + pad2(date.getMonth() + 1) + "-" + pad2(date.getDate()) +
      "_" + pad2(date.getHours()) + "-" + pad2(date.getMinutes())
    );
  }

  /* ---------------------------------------------------------------------
   * Иконки: собственные inline SVG в едином штрихе
   * ------------------------------------------------------------------- */
  var ICONS = {
    arrowRight: '<path d="M4.5 12h14.5"/><path d="m13 5.5 6.5 6.5-6.5 6.5"/>',
    arrowLeft: '<path d="M19.5 12H5"/><path d="M11 5.5 4.5 12 11 18.5"/>',
    download: '<path d="M12 4v11.2"/><path d="m7.5 10.7 4.5 4.5 4.5-4.5"/><path d="M5 19.5h14"/>',
    reset: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v4h4"/>',
    checkCircle: '<circle cx="12" cy="12" r="8.5"/><path d="m8.3 12.3 2.6 2.6 4.9-5.3"/>',
    alert: '<path d="M12 4.2 21 19.8H3L12 4.2Z"/><path d="M12 10v4.2"/><path d="M12 17.2h.01"/>',
    spinner: '<path d="M12 3.5a8.5 8.5 0 1 0 8.5 8.5"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 8.2v4.3l2.8 1.7"/>',
    external: '<path d="M13.5 5H19v5.5"/><path d="M19 5 10.5 13.5"/><path d="M18.5 14.5V18a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 18V6.5A1.5 1.5 0 0 1 6 5h3.5"/>',
    video: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="m10.2 9.2 4.6 2.8-4.6 2.8V9.2Z" fill="currentColor" stroke="none"/>',
    document: '<path d="M7 3.5h7l3.5 3.5v13.5H7V3.5Z"/><path d="M14 3.5V7h3.5"/><path d="M9.8 11.5h4.8"/><path d="M9.8 15h4.8"/>',
    link: '<path d="M10.2 13.8a3.4 3.4 0 0 0 4.8 0l2.6-2.6a3.4 3.4 0 0 0-4.8-4.8l-1 1"/><path d="M13.8 10.2a3.4 3.4 0 0 0-4.8 0l-2.6 2.6a3.4 3.4 0 0 0 4.8 4.8l1-1"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5"/><path d="M12 7.8h.01"/>'
  };

  function iconHtml(name, extraClass) {
    return '<span class="icon' + (extraClass ? " " + extraClass : "") + '" aria-hidden="true">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" focusable="false">' +
      (ICONS[name] || "") + "</svg></span>";
  }

  function piercesHtml(count) {
    var marks = "";
    for (var i = 0; i < 3; i += 1) {
      marks += '<span class="pierce' + (i < count ? " pierce--on" : "") + '"></span>';
    }
    return '<span class="pierces" aria-hidden="true">' + marks + "</span>";
  }

  /* ---------------------------------------------------------------------
   * DOM-ссылки оболочки
   * ------------------------------------------------------------------- */
  var main = document.getElementById("main-content");
  var els = {
    nav: document.getElementById("main-nav"),
    navTasks: document.getElementById("nav-tasks"),
    navReport: document.getElementById("nav-report"),
    gradePick: document.getElementById("grade-pick"),
    gradeSelect: document.getElementById("grade-select"),
    storageAlert: document.getElementById("storage-alert"),
    appNotice: document.getElementById("app-notice"),
    appNoticeText: document.getElementById("app-notice-text"),
    appNoticeClose: document.getElementById("app-notice-close"),
    resetDialog: document.getElementById("reset-dialog"),
    resetCancel: document.getElementById("reset-cancel"),
    resetConfirm: document.getElementById("reset-confirm"),
    skip: document.querySelector("[data-skip-link]")
  };

  /* ---------------------------------------------------------------------
   * Доступ к данным курса
   * ------------------------------------------------------------------- */
  function getGrades() {
      return Object.keys(APP_DATA.grades || {})
      .map(Number)
      .filter(function (g) { return Number.isInteger(g); })
      .sort(function (a, b) { return a - b; });
  }

  function gradeExists(grade) {
    return Number.isInteger(grade) && hasOwn.call(APP_DATA.grades || {}, String(grade));
  }

  function getGradeNumbers(grade) {
    var list = gradeExists(grade) && Array.isArray(APP_DATA.grades[String(grade)]) ? APP_DATA.grades[String(grade)] : [];
    var unique = [];
    list.forEach(function (n) {
      if (Number.isInteger(n) && n >= 1 && n <= 27 && unique.indexOf(n) === -1) unique.push(n);
    });
    return unique.sort(function (a, b) { return a - b; });
  }

  function getTopic(number) {
    return (APP_DATA.topics && APP_DATA.topics[String(number)]) || "";
  }

  function getTaskData(number) {
    var task = APP_DATA.tasks && APP_DATA.tasks[String(number)];
    if (!task || !task.levels || !Array.isArray(task.methods)) return null;
    return task;
  }

  function getLevelTitle(number, level) {
    var task = getTaskData(number);
    var title = task && task.levels[level] && task.levels[level].title;
    return typeof title === "string" && title ? title : DEFAULT_LEVEL_TITLES[level] || level;
  }

  /* Материалы фильтруются по номеру, уровню и способу (SPEC 5.4, 7.4). */
  function getMaterials(taskNumber, level, methodId) {
    var list = Array.isArray(APP_DATA.materials) ? APP_DATA.materials : [];
    var num = Number(taskNumber);
    var selected = [];
    list.forEach(function (material, index) {
      if (!material || typeof material !== "object") return;
      if (!Array.isArray(material.taskNumbers) || material.taskNumbers.indexOf(num) === -1) return;
      if (Array.isArray(material.levels) && material.levels.indexOf(level) === -1) return;
      var methodIds = Array.isArray(material.methodIds) ? material.methodIds : [];
      if (methodId == null) {
        if (methodIds.length !== 0) return;
      } else if (methodIds.indexOf(methodId) === -1) {
        return;
      }
      selected.push({ material: material, index: index });
    });
    selected.sort(function (a, b) {
      var ao = typeof a.material.order === "number" ? a.material.order : a.index;
      var bo = typeof b.material.order === "number" ? b.material.order : b.index;
      return (ao - bo) || (a.index - b.index);
    });
    return selected.map(function (item) { return item.material; });
  }

  function safeExternalUrl(url) {
    return typeof url === "string" && /^https?:\/\/[^\s]+$/i.test(url.trim()) ? url.trim() : "#";
  }

  /* ---------------------------------------------------------------------
   * Состояние и localStorage
   * ------------------------------------------------------------------- */
  var STATE_KEY = APP_DATA.storageKeys.prefix + ":state";
  var THEME_KEY = APP_DATA.storageKeys.prefix + ":theme";

  var state = createEmptyState();
  var persistent = true;
  var saveTimer = null;
  var savePending = false;
  var dirtyResponseKeys = new Set();
  var currentRoute = null;
  var resetOpener = null;
  var saveView = { status: "idle" };
  var themeButtons = document.querySelectorAll("[data-theme-choice]");

  /* ---------------------------------------------------------------------
   * Тема: «Ночной маршрут» (тёмная, по умолчанию) и «Конспект» (светлая).
   * Выбор оформления — отдельная настройка: очистка ответов её не сбрасывает.
   * ------------------------------------------------------------------- */
  function applyTheme(name, persist) {
    var next = name === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    themeButtons.forEach(function (button) {
      button.setAttribute("aria-pressed", String(button.getAttribute("data-theme-choice") === next));
    });
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", next === "dark" ? "#101B3D" : "#F6F7F2");
    if (persist) {
      try {
        window.localStorage.setItem(THEME_KEY, next);
      } catch (error) {
        /* если хранилище недоступно, тема просто действует до перезагрузки */
      }
    }
  }

  function initTheme() {
    var saved = null;
    try {
      saved = window.localStorage.getItem(THEME_KEY);
    } catch (error) {
      saved = null;
    }
    applyTheme(saved === "light" ? "light" : "dark", false);
  }

  function createEmptyState() {
    return { schemaVersion: 1, selectedGrade: null, studentLabel: "", responses: {} };
  }

  function responseHasContent(rec) {
    return Boolean(rec && (isNonEmpty(rec.answer) || isNonEmpty(rec.solution)));
  }

  function countFilledForLevel(number, level) {
    return responseHasContent(state.responses[number + ":" + level]) ? 1 : 0;
  }

  function countFilledForNumber(number) {
    var count = 0;
    LEVELS.forEach(function (level) {
      if (responseHasContent(state.responses[number + ":" + level])) count += 1;
    });
    return count;
  }

  function normalizeResponseMap(rawResponses) {
    var result = {};
    if (!rawResponses || typeof rawResponses !== "object") return result;
    Object.keys(rawResponses).forEach(function (key) {
      var match = /^(\d{1,2}):(easy|medium|hard)$/.exec(key);
      var rec = rawResponses[key];
      if (!match || !rec || typeof rec !== "object") return;
      var answer = typeof rec.answer === "string" ? rec.answer.slice(0, 500) : "";
      var solution = typeof rec.solution === "string" ? rec.solution.slice(0, 20000) : "";
      var cleanAnswer = isNonEmpty(answer) ? answer : "";
      var cleanSolution = isNonEmpty(solution) ? solution : "";
      if (!cleanAnswer && !cleanSolution) return;
      var parsed = new Date(typeof rec.updatedAt === "string" ? rec.updatedAt : NaN);
      if (isNaN(parsed.getTime())) parsed = new Date();
      result[Number(match[1]) + ":" + match[2]] = {
        answer: cleanAnswer,
        solution: cleanSolution,
        updatedAt: parsed.toISOString()
      };
    });
    return result;
  }

  function parseStoredState(raw) {
    var data;
    try {
      data = JSON.parse(raw);
    } catch (error) {
      return null;
    }
    if (!data || typeof data !== "object" || data.schemaVersion !== 1) return null;
    var selectedGrade = null;
    if (data.selectedGrade !== null && data.selectedGrade !== undefined) {
      selectedGrade = Number(data.selectedGrade);
      if (!gradeExists(selectedGrade)) return null;
    }
    return {
      schemaVersion: 1,
      selectedGrade: selectedGrade,
      studentLabel: typeof data.studentLabel === "string" ? data.studentLabel.slice(0, 80) : "",
      responses: normalizeResponseMap(data.responses)
    };
  }

  function showAppNotice(text) {
    if (!els.appNotice) return;
    els.appNoticeText.textContent = text;
    els.appNotice.hidden = false;
  }

  function syncStorageAlert() {
    if (!els.storageAlert) return;
    els.storageAlert.hidden = persistent;
  }

  function setPersistent(value) {
    var next = Boolean(value);
    var changed = persistent !== next;
    persistent = next;
    syncStorageAlert();
    if (!changed) return;
    if (!persistent) {
      saveView.status = "error";
    } else if (saveView.status === "error" && !savePending) {
      saveView.status = "saved";
    }
    updateSaveIndicator();
  }

  function writeState() {
    try {
      var storage = window.localStorage;
      storage.setItem(STATE_KEY, JSON.stringify(state));
      setPersistent(true);
      return true;
    } catch (error) {
      setPersistent(false);
      return false;
    }
  }

  function initState() {
    var raw = null;
    try {
      var storage = window.localStorage;
      raw = storage.getItem(STATE_KEY);
    } catch (error) {
      persistent = false;
      state = createEmptyState();
      return;
    }
    persistent = true;

    if (raw !== null) {
      var loaded = parseStoredState(raw);
      if (loaded) {
        state = loaded;
        return;
      }
      state = createEmptyState();
      showAppNotice("Сохранённые данные были повреждены, поэтому мы начали с чистого листа.");
      try {
        window.localStorage.setItem(STATE_KEY, JSON.stringify(state));
      } catch (error) {
        persistent = false;
      }
      return;
    }

    state = createEmptyState();
  }

  /* ---------------------------------------------------------------------
   * Автосохранение (300 мс + blur / pagehide / смена маршрута)
   * ------------------------------------------------------------------- */
  function updateSaveIndicator() {
    var node = document.getElementById("save-state");
    if (!node) return;
    var status = persistent ? saveView.status : "error";
    var text = "Автосохранение";
    var iconName = "clock";
    if (status === "saving") {
      text = "Сохранение…";
      iconName = "spinner";
    } else if (status === "saved") {
      text = "Сохранено";
      iconName = "checkCircle";
    } else if (status === "error") {
      text = "Не сохранено";
      iconName = "alert";
    }
    node.dataset.state = status;
    var iconBox = node.querySelector(".save-state__icon");
    if (iconBox) {
      iconBox.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
        ICONS[iconName] + "</svg>";
    }
    var textBox = node.querySelector(".save-state__text");
    if (textBox) textBox.textContent = text;
  }

  function scheduleSave(responseKey) {
    savePending = true;
    if (responseKey) dirtyResponseKeys.add(responseKey);
    if (saveTimer !== null) clearTimeout(saveTimer);
    saveTimer = window.setTimeout(flushSave, SAVE_DELAY_MS);
  }

  function flushSave() {
    if (saveTimer !== null) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }
    if (!savePending) return;
    savePending = false;

    var nowIso = new Date().toISOString();
    dirtyResponseKeys.forEach(function (key) {
      var rec = state.responses[key];
      if (!rec) return;
      var rawAnswer = typeof rec.answer === "string" ? rec.answer : "";
      var rawSolution = typeof rec.solution === "string" ? rec.solution : "";
      var answer = isNonEmpty(rawAnswer) ? rawAnswer : "";
      var solution = isNonEmpty(rawSolution) ? rawSolution : "";
      if (!answer && !solution) {
        delete state.responses[key];
      } else {
        state.responses[key] = { answer: answer, solution: solution, updatedAt: nowIso };
      }
    });
    dirtyResponseKeys.clear();

    var ok = writeState();
    if (document.getElementById("save-state")) {
      saveView.status = ok ? "saved" : "error";
      updateSaveIndicator();
    }
  }

  /* ---------------------------------------------------------------------
   * Маршрутизация (hash)
   * ------------------------------------------------------------------- */
  function parseHash(raw) {
    var hash = typeof raw === "string" ? raw : "";
    if (hash.charAt(0) === "#") hash = hash.slice(1);
    if (hash === "" || hash === "/") return { name: "home" };
    if (hash.length > 1 && hash.charAt(hash.length - 1) === "/") hash = hash.slice(0, -1);
    if (hash === "/report") return { name: "report" };

    var match = /^\/grade\/([1-9]\d?)$/.exec(hash);
    if (match) {
      var grade = Number(match[1]);
      return gradeExists(grade) ? { name: "catalog", grade: grade } : { name: "notFound" };
    }

    match = /^\/grade\/([1-9]\d?)\/task\/([1-9]\d?)(?:\/([^/]+))?$/.exec(hash);
    if (match) {
      var g = Number(match[1]);
      var number = Number(match[2]);
      var rawLevel = match[3];
      if (!gradeExists(g)) return { name: "notFound" };
      var level = rawLevel === undefined ? "easy" : rawLevel;
      if (LEVELS.indexOf(level) === -1) return { name: "notFound" };
      if (getGradeNumbers(g).indexOf(number) === -1) return { name: "notFound" };
      var route = { name: "task", grade: g, number: number, level: level };
      if (rawLevel === undefined) route.canonical = "#/grade/" + g + "/task/" + number + "/" + level;
      return route;
    }
    return { name: "notFound" };
  }

  function getTitle(route) {
    switch (route.name) {
      case "home":
        return "EGE27 — подготовка к ЕГЭ по информатике";
      case "catalog":
        return "Задания для " + route.grade + " класса — EGE27";
      case "task": {
        var task = getTaskData(route.number);
        var topic = task && task.title ? task.title : (getTopic(route.number) || "Задание");
        return "№ " + route.number + ". " + topic + " — EGE27";
      }
      case "report":
        return state.selectedGrade != null ? "Итог за " + state.selectedGrade + " класс — EGE27" : "Итог — EGE27";
      default:
        return "Такой страницы нет — EGE27";
    }
  }

  function handleRoute(options) {
    var opts = options || {};
    if (!opts.skipFlush) flushSave();

    var route = parseHash(window.location.hash);
    if (route.canonical && window.location.hash !== route.canonical) {
      try {
        window.history.replaceState(null, "", route.canonical);
      } catch (error) {
        /* адресная строка не критична для работы экрана */
      }
    }

    var prev = currentRoute;
    currentRoute = route;

    if ((route.name === "catalog" || route.name === "task") && state.selectedGrade !== route.grade) {
      state.selectedGrade = route.grade;
      writeState();
    }

    renderRoute(route, prev, { initial: Boolean(opts.initial), focus: opts.focus, focusHeading: Boolean(opts.focusHeading) });
  }

  function renderRoute(route, prev, options) {
    if (route.name === "home") renderHome();
    else if (route.name === "catalog") renderCatalog(route.grade);
    else if (route.name === "task") {
      var task = getTaskData(route.number);
      if (task && task.levels && task.levels[route.level]) renderTask(route.grade, route.number, route.level);
      else renderStub(route.grade, route.number);
    } else if (route.name === "report") renderReport();
    else renderNotFound();

    syncChrome(route);
    syncStorageAlert();
    main.dataset.view = route.name;
    document.title = getTitle(route);

    if (options.focus === false) return;
    var sameTask = prev && prev.name === "task" && route.name === "task" &&
      prev.grade === route.grade && prev.number === route.number && prev.level !== route.level;
    if (sameTask && !options.initial) {
      var tab = document.getElementById("tab-" + route.level);
      if (tab) {
        tab.focus({ preventScroll: true });
        return;
      }
    }
    if (options.initial) return;
    if (prev !== null || options.focusHeading) {
      var heading = main.querySelector("h1");
      if (heading) {
        if (!heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "-1");
        heading.focus({ preventScroll: true });
      }
    }
  }

  function syncChrome(route) {
    var grade = state.selectedGrade;
    var hasGrade = typeof grade === "number" && gradeExists(grade);
    if (els.gradePick) {
      els.gradePick.hidden = !hasGrade;
    }
    if (hasGrade) els.gradeSelect.value = String(grade);
    if (els.navTasks) {
      els.navTasks.setAttribute("href", hasGrade ? "#/grade/" + grade : "#/");
      if (route.name === "catalog" || route.name === "task" || route.name === "stub") els.navTasks.setAttribute("aria-current", "page");
      else els.navTasks.removeAttribute("aria-current");
    }
    if (els.navReport) {
      if (route.name === "report") els.navReport.setAttribute("aria-current", "page");
      else els.navReport.removeAttribute("aria-current");
    }
  }

  function onGradeSelectChange() {
    var grade = Number(els.gradeSelect.value);
    if (!gradeExists(grade)) return;
    flushSave();
    state.selectedGrade = grade;
    writeState();
    var route = currentRoute;
    if (!route) return;

    if (route.name === "home" || route.name === "report") {
      handleRoute({ focus: false });
      return;
    }
    if (route.name === "catalog") {
      window.location.hash = "#/grade/" + grade;
      return;
    }
    if (route.name === "task") {
      if (getGradeNumbers(grade).indexOf(route.number) !== -1) {
        window.location.hash = "#/grade/" + grade + "/task/" + route.number + "/" + (route.level || "easy");
      } else {
        window.location.hash = "#/grade/" + grade;
      }
      return;
    }
    window.location.hash = "#/grade/" + grade;
  }

  /* ---------------------------------------------------------------------
   * Очистка и диалог подтверждения
   * ------------------------------------------------------------------- */
  function openResetDialog(opener) {
    resetOpener = opener || (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    els.resetDialog.returnValue = "cancel";
    if (typeof els.resetDialog.showModal === "function") {
      els.resetDialog.showModal();
      els.resetCancel.focus();
    } else {
      var ok = window.confirm("Начать заново? Выбранный класс, ник и все ответы в этом браузере будут удалены. Скачанные файлы останутся у тебя.");
      if (ok) resetEverything();
    }
  }

  function onResetDialogClose() {
    var action = els.resetDialog.returnValue;
    var opener = resetOpener;
    resetOpener = null;
    if (action === "confirm") {
      resetEverything();
      return;
    }
    if (opener && opener.isConnected) opener.focus({ preventScroll: true });
  }

  function resetEverything() {
    if (saveTimer !== null) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }
    savePending = false;
    dirtyResponseKeys.clear();
    state = createEmptyState();
    saveView.status = "idle";

    var cleared = false;
    try {
      var storage = window.localStorage;
      storage.removeItem(STATE_KEY);
      cleared = true;
    } catch (error) {
      cleared = false;
    }
    setPersistent(cleared);

    if (window.location.hash === "#/" || window.location.hash === "#" || window.location.hash === "") {
      handleRoute({ focusHeading: true, skipFlush: true });
    } else {
      window.location.hash = "#/";
    }
  }

  /* ---------------------------------------------------------------------
   * ЭКРАН: Главная
   * ------------------------------------------------------------------- */
  function renderHome() {
    var grades = getGrades();
    var current = state.selectedGrade;
    var hasCurrent = typeof current === "number" && gradeExists(current);

    var cards = grades.map(function (g) {
      var total = getGradeNumbers(g).length;
      var isCurrent = hasCurrent && g === current;
      return '<li class="class-item">' +
        '<a class="grade-card' + (isCurrent ? " grade-card--current" : "") + '" href="#/grade/' + g + '"' + (isCurrent ? ' aria-current="true"' : "") + '>' +
        '<span class="grade-card__num">' + g + '</span><span class="visually-hidden"> класс</span>' +
        '<span class="grade-card__info">' +
        '<span class="grade-card__count">' + total + ' номеров</span>' +
        (isCurrent ? '<span class="grade-card__tag"><span class="grade-card__dot" aria-hidden="true"></span>выбран</span>' : "") +
        "</span>" +
        '<span class="grade-card__go" aria-hidden="true">' + iconHtml("arrowRight") + "</span>" +
        "</a></li>";
    }).join("");

    var resume = hasCurrent
      ? '<div class="home-cta"><a class="btn btn--primary btn--lg hero-cta" href="#/grade/' + current + '"><span>Продолжить · ' + current + ' класс</span>' + iconHtml("arrowRight") + "</a></div>"
      : '<p class="home-prompt">Сначала выбери класс.</p>';

    main.innerHTML =
      '<div class="wrap home-page">' +
        '<section class="home-hero" aria-labelledby="home-title">' +
          '<div class="home-hero__lead">' +
            '<h1 class="home-title route-heading" id="home-title" tabindex="-1">Готовься к ЕГЭ<br><span class="home-title__mark">по информатике</span></h1>' +
            '<p class="home-lede">Выбери класс, решай задания и сохраняй ответы.</p>' +
            resume +
            '<p class="hero-facts" aria-label="Что внутри"><span><strong>27</strong> номеров</span><span><strong>3</strong> уровня</span><span><strong>2</strong> способа решения</span></p>' +
          "</div>" +
          '<section class="class-picker" aria-labelledby="class-picker-title">' +
            '<h2 class="class-picker__title" id="class-picker-title">Выбери класс</h2>' +
            '<ul class="class-list">' + cards + "</ul>" +
          "</section>" +
        "</section>" +
      "</div>";
  }

  /* ---------------------------------------------------------------------
   * ЭКРАН: Каталог
   * ------------------------------------------------------------------- */
  function renderCatalog(grade) {
    var numbers = getGradeNumbers(grade);

    main.innerHTML =
      '<div class="wrap catalog-page">' +
        '<header class="catalog-head">' +
          '<div class="catalog-head__text">' +
            '<h1 class="page-title route-heading" tabindex="-1">Задания для ' + grade + ' класса</h1>' +
            '<p class="page-lede">Заполнено — значит, есть ответ или решение. Это не оценка правильности.</p>' +
          "</div>" +
          '<button type="button" class="btn btn--danger-ghost" id="reset-open">' + iconHtml("reset") + "<span>Начать заново</span></button>" +
        "</header>" +
        '<ul class="task-grid" aria-label="Список заданий для ' + grade + ' класса"></ul>' +
      "</div>";

    var list = main.querySelector(".task-grid");

    if (numbers.length === 0) {
      var empty = el("li", "catalog-empty");
      empty.textContent = "Для этого класса задания пока не опубликованы.";
      list.appendChild(empty);
    } else {
      numbers.forEach(function (number) {
        var filled = countFilledForNumber(number);
        var topic = getTopic(number) || "Тема не указана";
        var label = "№" + number + ". " + topic + ". Заполнено " + filled + " из 3. Открыть задание";
        var item = el("li");
        item.innerHTML =
          '<a class="task-card" href="#/grade/' + grade + "/task/" + number + '/easy" aria-label="' + escapeHtml(label) + '">' +
            '<span class="task-card__no" aria-hidden="true">' + pad2(number) + "</span>" +
            '<span class="task-card__main">' +
              '<span class="task-card__title">' + escapeHtml(topic) + "</span>" +
              '<span class="task-card__status">' + piercesHtml(filled) +
                '<span class="task-card__count">Заполнено <strong>' + filled + "</strong> из 3</span>" +
              "</span>" +
            "</span>" +
            '<span class="task-card__go" aria-hidden="true">' + iconHtml("arrowRight") + "</span>" +
          "</a>";
        list.appendChild(item);
      });
    }

    var resetButton = main.querySelector("#reset-open");
    resetButton.addEventListener("click", function () { openResetDialog(resetButton); });
  }

  /* ---------------------------------------------------------------------
   * ЭКРАН: Задача № 8 (или другого подробно свёрстанного номера)
   * ------------------------------------------------------------------- */
  function materialHtml(material) {
    var kind = material.kind === "video" || material.kind === "document" ? material.kind : "link";
    var kindLabel = KIND_LABELS[kind];
    var title = typeof material.title === "string" && material.title ? material.title : "Материал";
    var url = safeExternalUrl(material.url);
    var desc = typeof material.description === "string" && material.description
      ? '<span class="material__desc">' + escapeHtml(material.description) + "</span>"
      : "";
    return '<div class="material">' +
      '<span class="material__icon" aria-hidden="true">' + iconHtml(kind) + "</span>" +
      '<span class="material__text">' +
        '<span class="material__kind">' + kindLabel + "</span>" +
        '<span class="material__title">' + escapeHtml(title) + "</span>" +
        desc +
      "</span>" +
      '<a class="btn btn--outline material__action" href="' + escapeHtml(url) + '" target="_blank" rel="noopener noreferrer">' +
        "<span>Открыть</span>" + iconHtml("external") +
        '<span class="visually-hidden">: ' + escapeHtml(title) + " (откроется в новой вкладке)</span>" +
      "</a>" +
    "</div>";
  }

  function attachmentsHtml(attachments) {
    var items = attachments.map(function (file) {
      if (!file || typeof file !== "object") return "";
      var label = typeof file.label === "string" && file.label ? file.label : "Файл";
      var url = safeExternalUrl(file.url);
      var external = url !== "#";
      return '<li><a href="' + escapeHtml(url) + '"' + (external ? ' target="_blank" rel="noopener noreferrer"' : "") + ">" +
        iconHtml("document") + "<span>" + escapeHtml(label) + "</span></a></li>";
    }).join("");
    if (!items) return "";
    return '<div class="attachments"><h3 class="attachments__title">Файлы к условию</h3><ul class="attachments__list">' + items + "</ul></div>";
  }

  /* Доверенный авторский HTML из данных курса (conditionHtml, solutions) —
   * единственное место, где он попадает в DOM. Пользовательский ввод сюда не проходит. */
  function injectTrustedContent(node, html) {
    node.innerHTML = typeof html === "string" ? html : "";
  }

  function enhanceCodeBlocks(root) {
    root.querySelectorAll("pre").forEach(function (pre) {
      pre.tabIndex = 0;
      pre.setAttribute("role", "group");
      pre.setAttribute("aria-label", "Фрагмент кода");
    });
  }

  function renderTask(grade, number, level) {
    var task = getTaskData(number);
    var levelData = task.levels[level];
    var key = number + ":" + level;
    var saved = state.responses[key] || null;
    var hasSavedContent = responseHasContent(saved);
    var generalMaterials = getMaterials(number, level, null);

    var tabsHtml = LEVELS.map(function (lv) {
      var active = lv === level;
      var filled = countFilledForLevel(number, lv);
      return '<button type="button" class="tab" role="tab" id="tab-' + lv + '" aria-selected="' + active +
        '" aria-controls="panel-' + lv + '" tabindex="' + (active ? "0" : "-1") + '" data-level="' + lv + '">' +
        '<span class="tab__label">' + escapeHtml(getLevelTitle(number, lv)) + "</span>" +
        '<span class="pierce pierce--tab' + (filled ? " pierce--on" : "") + '" aria-hidden="true"></span>' +
        (filled ? '<span class="visually-hidden">, заполнено</span>' : "") +
      "</button>";
    }).join("");

    var panelsHtml = LEVELS.map(function (lv) {
      var active = lv === level;
      var data = task.levels[lv];
      var attachments = data && Array.isArray(data.attachments) ? data.attachments : [];
      return '<section class="sheet condition-sheet" id="panel-' + lv + '" role="tabpanel" aria-labelledby="tab-' + lv + '" tabindex="0"' +
        (active ? "" : " hidden") + ">" +
        '<h2 class="sheet-label">Условие</h2>' +
        '<div class="prose" data-condition="' + lv + '"></div>' +
        attachmentsHtml(attachments) +
      "</section>";
    }).join("");

    var analysesHtml = task.methods.map(function (method, index) {
      var id = escapeHtml(method.id);
      var title = "Способ " + (index + 1) + ". " + (method.title || "");
      var methodMaterials = getMaterials(number, level, method.id);
      var materialsBlock = methodMaterials.length
        ? '<div class="acc__materials">' + methodMaterials.map(materialHtml).join("") + "</div>"
        : "";
      return '<div class="acc">' +
        '<h3 class="acc__heading">' +
          '<button type="button" class="acc-trigger" id="acc-trigger-' + id + '" aria-expanded="false" aria-controls="acc-panel-' + id + '" data-method="' + id + '">' +
            '<span class="acc-trigger__title">' + escapeHtml(title) + "</span>" +
            '<span class="acc-icon" aria-hidden="true"></span>' +
          "</button>" +
        "</h3>" +
        '<div class="acc-panel" id="acc-panel-' + id + '" role="region" aria-labelledby="acc-trigger-' + id + '" hidden>' +
          '<div class="prose prose--solution" data-solution="' + id + '"></div>' +
          materialsBlock +
        "</div>" +
      "</div>";
    }).join("");

    var materialsSection = generalMaterials.length
      ? '<section class="materials" aria-labelledby="materials-title">' +
          '<h2 class="materials__title" id="materials-title">Материалы к номеру</h2>' +
          '<p class="materials__note">Полезные ссылки по теме открываются в новой вкладке.</p>' +
          '<ul class="materials__list">' + generalMaterials.map(function (material) { return "<li>" + materialHtml(material) + "</li>"; }).join("") + "</ul>" +
        "</section>"
      : "";

    main.innerHTML =
      '<div class="wrap task-page">' +
        '<a class="back-link" href="#/grade/' + grade + '">' + iconHtml("arrowLeft") + "<span>К заданиям " + grade + " класса</span></a>" +
        '<header class="task-head">' +
          '<h1 class="task-title route-heading" tabindex="-1"><span class="task-title__no">№ ' + number + '</span> <span class="task-title__name">' + escapeHtml(task.title || getTopic(number) || "") + "</span></h1>" +
        "</header>" +
        '<div class="task-layout">' +
          '<div class="level-tabs" role="tablist" aria-label="Уровень задания">' + tabsHtml + "</div>" +
          panelsHtml +
          '<aside class="notes" aria-labelledby="notes-title">' +
            '<div class="notes__head">' +
              '<h2 class="notes__title" id="notes-title">Твои записи</h2>' +
              '<p class="save-state" id="save-state" role="status" aria-live="polite" data-state="idle"><span class="save-state__icon" aria-hidden="true"></span><span class="save-state__text">Автосохранение</span></p>' +
            "</div>" +
            '<div class="field">' +
              '<label class="field__label" for="answer-input">Краткий ответ</label>' +
              '<input class="input" id="answer-input" name="answer" type="text" maxlength="500" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="answer-hint">' +
              '<p class="field__hint" id="answer-hint">Необязательно · до 500 символов. Число, слово или короткая запись.</p>' +
            "</div>" +
            '<div class="field">' +
              '<label class="field__label" for="solution-input">Твоё решение</label>' +
              '<textarea class="input textarea" id="solution-input" name="solution" maxlength="20000" rows="8" aria-describedby="solution-hint"></textarea>' +
              '<p class="field__hint" id="solution-hint">Необязательно · до 20 000 символов. Рассуждение, таблица или код.</p>' +
            "</div>" +
            '<p class="notes__foot">Заполнено — значит, есть ответ или решение. Это не оценка правильности. Проверка не выполняется: сверь свой ход с разбором, когда будешь готов.</p>' +
          "</aside>" +
          '<section class="sheet analyses" aria-labelledby="analyses-title">' +
            '<div class="analyses__head">' +
              '<h2 class="analyses__title" id="analyses-title">Разборы</h2>' +
              '<p class="analyses__sub">Два способа решить этот уровень. Открывай любой или оба сразу: они не связаны между собой.</p>' +
            "</div>" +
            analysesHtml +
          "</section>" +
          materialsSection +
        "</div>" +
      "</div>";

    /* Условия и разборы — доверенный авторский HTML */
    main.querySelectorAll("[data-condition]").forEach(function (node) {
      var lv = node.getAttribute("data-condition");
      injectTrustedContent(node, task.levels[lv] && task.levels[lv].conditionHtml);
    });
    task.methods.forEach(function (method) {
      var panel = document.getElementById("acc-panel-" + method.id);
      var target = panel ? panel.querySelector("[data-solution]") : null;
      if (target) {
        injectTrustedContent(target, levelData.solutions && levelData.solutions[method.id]);
        enhanceCodeBlocks(target);
      }
    });

    var answerInput = document.getElementById("answer-input");
    var solutionInput = document.getElementById("solution-input");
    var tabsEl = main.querySelector(".level-tabs");
    answerInput.value = saved && typeof saved.answer === "string" ? saved.answer : "";
    solutionInput.value = saved && typeof saved.solution === "string" ? saved.solution : "";

    saveView.status = !persistent ? "error" : (hasSavedContent ? "saved" : "idle");
    updateSaveIndicator();

    function refreshTabMarks() {
      LEVELS.forEach(function (lv) {
        var tab = document.getElementById("tab-" + lv);
        if (!tab) return;
        var filled = countFilledForLevel(number, lv);
        var pierce = tab.querySelector(".pierce");
        if (pierce) pierce.classList.toggle("pierce--on", Boolean(filled));
        var sr = tab.querySelector(".visually-hidden");
        if (filled && !sr) {
          tab.appendChild(el("span", "visually-hidden", ", заполнено"));
        } else if (!filled && sr) {
          sr.remove();
        }
      });
    }

    function onFieldInput() {
      var previous = state.responses[key];
      state.responses[key] = {
        answer: answerInput.value,
        solution: solutionInput.value,
        updatedAt: previous && typeof previous.updatedAt === "string" ? previous.updatedAt : new Date().toISOString()
      };
      refreshTabMarks();
      saveView.status = "saving";
      scheduleSave(key);
      updateSaveIndicator();
    }

    answerInput.addEventListener("input", onFieldInput);
    solutionInput.addEventListener("input", onFieldInput);
    answerInput.addEventListener("blur", flushSave);
    solutionInput.addEventListener("blur", flushSave);

    function activateLevel(nextLevel) {
      if (!nextLevel || nextLevel === level || LEVELS.indexOf(nextLevel) === -1) return;
      flushSave();
      window.location.hash = "#/grade/" + grade + "/task/" + number + "/" + nextLevel;
    }

    tabsEl.addEventListener("click", function (event) {
      var tab = event.target.closest('[role="tab"]');
      if (tab && tab.dataset.level) activateLevel(tab.dataset.level);
    });

    tabsEl.addEventListener("keydown", function (event) {
      var tab = event.target.closest('[role="tab"]');
      if (!tab) return;
      var index = LEVELS.indexOf(tab.dataset.level);
      var next = null;
      if (event.key === "ArrowRight") next = LEVELS[(index + 1) % LEVELS.length];
      else if (event.key === "ArrowLeft") next = LEVELS[(index - 1 + LEVELS.length) % LEVELS.length];
      else if (event.key === "Home") next = LEVELS[0];
      else if (event.key === "End") next = LEVELS[LEVELS.length - 1];
      if (next) {
        event.preventDefault();
        activateLevel(next);
      }
    });

    main.querySelectorAll(".acc-trigger").forEach(function (trigger) {
      trigger.addEventListener("click", function () {
        var panel = document.getElementById(trigger.getAttribute("aria-controls"));
        if (!panel) return;
        var expanded = trigger.getAttribute("aria-expanded") === "true";
        trigger.setAttribute("aria-expanded", String(!expanded));
        panel.hidden = expanded;
      });
    });
  }

  /* ---------------------------------------------------------------------
   * ЭКРАН: номер, подробный разбор которого ещё готовится
   * ------------------------------------------------------------------- */
  function renderStub(grade, number) {
    var topic = getTopic(number) || "Тема не указана";
    main.innerHTML =
      '<div class="wrap message-page">' +
        '<a class="back-link" href="#/grade/' + grade + '">' + iconHtml("arrowLeft") + "<span>К заданиям " + grade + " класса</span></a>" +
        '<section class="sheet message-sheet stub-sheet" aria-labelledby="stub-title">' +
          '<h1 class="task-title message-title route-heading" id="stub-title" tabindex="-1"><span class="task-title__no">№ ' + number + '</span> <span class="task-title__name">' + escapeHtml(topic) + "</span></h1>" +
          '<p class="message-text">Разбор номера ' + number + " «" + escapeHtml(topic) + "» скоро появится на сайте.</p>" +
          '<p class="message-text message-text--muted">А пока можно потренироваться на задании №8: там уже открыты три уровня сложности и два способа решения.</p>' +
          '<div class="message-actions">' +
            '<a class="btn btn--primary" href="#/grade/' + grade + '/task/8/easy"><span>Открыть задание №8</span>' + iconHtml("arrowRight") + "</a>" +
            '<a class="btn btn--outline" href="#/grade/' + grade + '">Вернуться в каталог</a>' +
          "</div>" +
        "</section>" +
      "</div>";
  }

  /* ---------------------------------------------------------------------
   * ЭКРАН: «Такой страницы нет»
   * ------------------------------------------------------------------- */
  function renderNotFound() {
    var grade = state.selectedGrade;
    var hasGrade = typeof grade === "number" && gradeExists(grade);
    main.innerHTML =
      '<div class="wrap message-page">' +
        '<section class="sheet message-sheet" aria-labelledby="nf-title">' +
          '<h1 class="message-title route-heading" id="nf-title" tabindex="-1">Такой страницы нет</h1>' +
          '<p class="message-text">Возможно, адрес устарел или в нём опечатка. Записи никуда не делись: они по-прежнему в сохранённых ответах этого браузера.</p>' +
          '<p class="message-text message-text--muted">Вернись на главную или открой задания своего класса.</p>' +
          '<div class="message-actions">' +
            '<a class="btn btn--primary" href="#/"><span>На главную</span>' + iconHtml("arrowRight") + "</a>" +
            (hasGrade ? '<a class="btn btn--outline" href="#/grade/' + grade + '">К заданиям ' + grade + " класса</a>" : "") +
          "</div>" +
        "</section>" +
      "</div>";
  }

  /* ---------------------------------------------------------------------
   * ЭКРАН: Итог
   * ------------------------------------------------------------------- */
  function getReportModel(grade, when) {
    var numbers = getGradeNumbers(grade);
    var entries = [];
    numbers.forEach(function (number) {
      LEVELS.forEach(function (level) {
        var rec = state.responses[number + ":" + level];
        if (!rec) return;
        var answer = isNonEmpty(rec.answer) ? rec.answer : "";
        var solution = isNonEmpty(rec.solution) ? rec.solution : "";
        if (!answer && !solution) return;
        entries.push({
          taskNumber: number,
          level: level,
          levelTitle: getLevelTitle(number, level),
          topic: getTopic(number) || "Тема не указана",
          answer: answer,
          solution: solution,
          updatedAt: rec.updatedAt
        });
      });
    });
    var statuses = numbers.map(function (number) {
      return { number: number, topic: getTopic(number) || "Тема не указана", filled: countFilledForNumber(number) };
    });
    return {
      grade: Number(grade),
      studentLabel: typeof state.studentLabel === "string" ? state.studentLabel.trim() : "",
      generatedAt: when.toISOString(),
      available: numbers.length,
      started: statuses.filter(function (item) { return item.filled > 0; }).length,
      filled: entries.length,
      entries: entries,
      statuses: statuses
    };
  }

  function emptyStateHtml(grade) {
    return '<div class="empty-state">' +
      '<svg class="empty-state__art" viewBox="0 0 108 84" aria-hidden="true" focusable="false">' +
        '<rect class="empty-state__paper" x="10" y="10" width="88" height="64" rx="10"/>' +
        '<rect class="empty-state__bar" x="24" y="23" width="34" height="5" rx="2.5"/>' +
        '<circle class="empty-state__ring" cx="33" cy="47" r="6"/>' +
        '<circle class="empty-state__ring empty-state__ring--muted" cx="54" cy="47" r="6"/>' +
        '<circle class="empty-state__ring empty-state__ring--muted" cx="75" cy="47" r="6"/>' +
        '<rect class="empty-state__bar empty-state__bar--muted" x="24" y="61" width="26" height="3" rx="1.5"/>' +
      "</svg>" +
      '<h3 class="empty-state__title">Пока нечего показать в отчёте</h3>' +
      '<p class="empty-state__text">Заполни хотя бы одно поле — краткий ответ или решение — в задании своего класса. После этого здесь появятся записи, а кнопки скачивания станут доступны.</p>' +
      '<a class="btn btn--outline" href="#/grade/' + grade + '"><span>Открыть задания ' + grade + " класса</span>" + iconHtml("arrowRight") + "</a>" +
    "</div>";
  }

  function buildEntryNode(entry) {
    var article = el("article", "entry");
    var header = el("header", "entry__head");
    var heading = el("h3", "entry__title");
    heading.appendChild(el("span", "entry__no", "№" + entry.taskNumber));
    heading.appendChild(el("span", "entry__topic", entry.topic));
    heading.appendChild(el("span", "entry__level", entry.levelTitle));
    var time = el("time", "entry__time");
    time.dateTime = entry.updatedAt;
    time.textContent = "Изменено " + formatFullDate(new Date(entry.updatedAt));
    header.appendChild(heading);
    header.appendChild(time);

    var fields = el("dl", "entry__fields");

    function addField(label, present, valueClass, valueText, emptyText) {
      var wrap = el("div", "entry__field");
      wrap.appendChild(el("dt", null, label));
      var dd = el("dd");
      if (present) dd.appendChild(el("span", valueClass, valueText));
      else dd.appendChild(el("span", "entry__empty", emptyText));
      wrap.appendChild(dd);
      fields.appendChild(wrap);
    }

    /* В отчёт попадают только непустые поля: пустые заглушки не раздувают лист. */
    var hasAnswer = isNonEmpty(entry.answer);
    var hasSolution = isNonEmpty(entry.solution);
    if (hasAnswer && hasSolution) fields.classList.add("entry__fields--split");
    if (hasAnswer) addField("Краткий ответ", true, "answer-value", entry.answer, "");
    if (hasSolution) addField("Твоё решение", true, "solution-text", entry.solution, "");

    article.appendChild(header);
    article.appendChild(fields);
    return article;
  }

  function setExportStatus(text, tone) {
    var status = document.getElementById("export-status");
    if (!status) return;
    status.textContent = text;
    status.dataset.tone = tone === "error" ? "error" : "ok";
  }

  function renderReportNoGrade() {
    main.innerHTML =
      '<div class="wrap report-page">' +
        '<section class="report-sheet report-sheet--alone" aria-labelledby="report-title">' +
          '<h1 class="report-title route-heading" id="report-title" tabindex="-1">Итог тренировки</h1>' +
          '<p class="report-intro">Здесь появится сводка по твоему классу: что заполнено и что можно скачать для репетитора. Но сначала выбери класс — от него зависит, какие номера попадут в отчёт.</p>' +
          '<div class="message-actions"><a class="btn btn--primary" href="#/"><span>Выбрать класс</span>' + iconHtml("arrowRight") + "</a></div>" +
        "</section>" +
      "</div>";
  }

  function renderReport() {
    var grade = state.selectedGrade;
    if (grade == null || !gradeExists(grade)) {
      renderReportNoGrade();
      return;
    }
    var openedAt = new Date();
    var model = getReportModel(grade, openedAt);
    var hasEntries = model.entries.length > 0;

    main.innerHTML =
      '<div class="wrap report-page">' +
        '<div class="report-layout">' +
          '<div class="report-primary">' +
            '<section class="report-sheet" aria-labelledby="report-title">' +
              '<header class="report-head">' +
                '<h1 class="report-title route-heading" id="report-title" tabindex="-1">Итог тренировки</h1>' +
                '<p class="report-sub"><span>' + grade + ' класс</span><span class="report-sub__dot" aria-hidden="true">·</span><time id="report-generated"></time></p>' +
              "</header>" +
              '<div class="field report-nick">' +
                '<label class="field__label" for="nick-input">Имя или ник для отчёта <span class="field__optional">необязательно · до 80 символов</span></label>' +
                '<input class="input" id="nick-input" name="nick" type="text" maxlength="80" autocomplete="off" spellcheck="false" aria-describedby="nick-hint">' +
                '<p class="field__hint" id="nick-hint">Настоящие ФИО указывать не нужно: хватит ника или имени.</p>' +
              "</div>" +
              '<p class="check-note" role="note">' + iconHtml("info") + "<span><strong>Проверка не выполнялась.</strong> Отчёт содержит ответы ученика в том виде, в котором они сохранены.</span></p>" +
              '<div class="summary" role="group" aria-label="Сводка по классу">' +
                '<div class="summary__item"><p class="summary__value" id="sum-available"></p><p class="summary__label">Доступно номеров</p></div>' +
                '<div class="summary__item"><p class="summary__value" id="sum-started"></p><p class="summary__label">Начато номеров</p></div>' +
                '<div class="summary__item"><p class="summary__value" id="sum-filled"></p><p class="summary__label">Заполнено задач</p></div>' +
              "</div>" +
              '<section class="report-records" aria-labelledby="entries-title">' +
                '<div class="section-head">' +
                  '<h2 class="section-title" id="entries-title">Что попадёт в отчёт</h2>' +
                  '<p class="section-note" id="report-count"></p>' +
                "</div>" +
                '<div id="entries" class="entries"></div>' +
              "</section>" +
            "</section>" +
          "</div>" +
          '<aside class="report-rail" aria-label="Экспорт и навигатор по заданиям">' +
            '<section class="export-card" aria-labelledby="export-title">' +
              '<h2 class="rail-title" id="export-title">Забрать с собой</h2>' +
              '<p class="rail-lede">Сохрани отчёт для себя или передай репетитору. Файл формируется прямо в браузере.</p>' +
              '<div class="export-actions">' +
                '<button type="button" class="btn btn--primary btn--block" id="download-html" aria-describedby="export-hint">' + iconHtml("download") + "<span>Скачать HTML-отчёт</span></button>" +
              "</div>" +
              '<p class="export-hint" id="export-hint"></p>' +
              '<p class="export-status" id="export-status" role="status" aria-live="polite"></p>' +
              '<div class="export-foot"><button type="button" class="btn btn--danger-text" id="reset-open">' + iconHtml("reset") + "<span>Начать заново</span></button></div>" +
            "</section>" +
            '<section class="route-card" aria-labelledby="route-title">' +
              '<div class="route-card__head">' +
                '<h2 class="rail-title" id="route-title">Номера маршрута</h2>' +
                '<p class="rail-lede">Сколько уровней заполнено в каждом номере. Нажми на номер, чтобы открыть задание.</p>' +
              "</div>" +
              '<div class="route-filter" role="group" aria-label="Показать номера">' +
                '<button type="button" class="filter-chip" data-route-filter="all" aria-pressed="true"><span>Все</span> <span class="filter-chip__count" data-filter-count="all"></span></button>' +
                '<button type="button" class="filter-chip" data-route-filter="started" aria-pressed="false"><span>С записями</span> <span class="filter-chip__count" data-filter-count="started"></span></button>' +
                '<button type="button" class="filter-chip" data-route-filter="empty" aria-pressed="false"><span>Пустые</span> <span class="filter-chip__count" data-filter-count="empty"></span></button>' +
              "</div>" +
              '<ul class="route-grid" id="route-grid" aria-label="Номера заданий ' + grade + ' класса"></ul>' +
              '<p class="route-empty" id="route-empty" hidden></p>' +
            "</section>" +
          "</aside>" +
        "</div>" +
      "</div>";

    var generated = main.querySelector("#report-generated");
    generated.dateTime = model.generatedAt;
    generated.textContent = formatFullDate(openedAt);

    var nickInput = main.querySelector("#nick-input");
    nickInput.value = state.studentLabel;

    main.querySelector("#sum-available").textContent = String(model.available);
    main.querySelector("#sum-started").textContent = String(model.started);
    main.querySelector("#sum-filled").textContent = String(model.filled);
    main.querySelector("#report-count").textContent = hasEntries
      ? "Записей: " + model.entries.length
      : "Записей пока нет";

    var btnHtml = main.querySelector("#download-html");
    btnHtml.disabled = !hasEntries;
    main.querySelector("#export-hint").textContent = hasEntries
      ? "Файл сохранится в папку загрузок браузера. Отправь его репетитору сам: сайт ничего не отправляет."
      : "Скачивание станет доступно, когда появится хотя бы одна запись: заполни краткий ответ или решение в любом задании класса.";

    var entriesBox = main.querySelector("#entries");
    if (hasEntries) {
      model.entries.forEach(function (entry) { entriesBox.appendChild(buildEntryNode(entry)); });
    } else {
      entriesBox.innerHTML = emptyStateHtml(grade);
    }

    var routeGrid = main.querySelector("#route-grid");
    var routeEmpty = main.querySelector("#route-empty");
    var filterButtons = Array.prototype.slice.call(main.querySelectorAll("[data-route-filter]"));
    var routeFilter = "all";
    var routeCounts = {
      all: model.statuses.length,
      started: model.statuses.filter(function (item) { return item.filled > 0; }).length,
      empty: model.statuses.filter(function (item) { return item.filled === 0; }).length
    };

    filterButtons.forEach(function (button) {
      var key = button.getAttribute("data-route-filter");
      var countBox = button.querySelector("[data-filter-count]");
      if (countBox) countBox.textContent = String(routeCounts[key]);
      button.addEventListener("click", function () {
        routeFilter = key;
        filterButtons.forEach(function (other) {
          other.setAttribute("aria-pressed", String(other === button));
        });
        drawRouteGrid();
      });
    });

    function drawRouteGrid() {
      routeGrid.innerHTML = "";
      var shown = model.statuses.filter(function (item) {
        if (routeFilter === "started") return item.filled > 0;
        if (routeFilter === "empty") return item.filled === 0;
        return true;
      });
      if (!shown.length) {
        routeEmpty.hidden = false;
        routeEmpty.textContent = routeFilter === "started"
          ? "Пока нет номеров с записями. Заполни ответ или решение в любом задании, и номер появится здесь."
          : "Пустых номеров нет: в каждом номере этого класса уже есть хотя бы одна запись.";
        return;
      }
      routeEmpty.hidden = true;
      shown.forEach(function (status) {
        var targetLevel = "easy";
        LEVELS.forEach(function (lv) {
          if (targetLevel === "easy" && countFilledForLevel(status.number, lv)) targetLevel = lv;
        });
        var li = el("li");
        var link = el("a", "route-chip" + (status.filled > 0 ? " route-chip--started" : ""));
        link.href = "#/grade/" + grade + "/task/" + status.number + "/" + targetLevel;
        link.setAttribute("aria-label", "№" + status.number + ". " + status.topic + ". Заполнено " + status.filled + " из 3. Открыть задание.");
        link.appendChild(el("span", "route-chip__no", String(status.number)));
        link.insertAdjacentHTML("beforeend", piercesHtml(status.filled));
        link.appendChild(el("span", "route-chip__count", status.filled + " из 3"));
        li.appendChild(link);
        routeGrid.appendChild(li);
      });
    }
    drawRouteGrid();

    btnHtml.addEventListener("click", function () { downloadReport(); });

    var resetButton = main.querySelector("#reset-open");
    resetButton.addEventListener("click", function () { openResetDialog(resetButton); });

    nickInput.addEventListener("input", function () {
      state.studentLabel = nickInput.value;
      scheduleSave();
    });
    nickInput.addEventListener("blur", flushSave);
  }

  /* ---------------------------------------------------------------------
   * Экспорт: автономный HTML
   * ------------------------------------------------------------------- */
  var REPORT_CSS = [
    "*{box-sizing:border-box}",
    "html{-webkit-text-size-adjust:100%;text-size-adjust:100%}",
    "body{margin:0;background:#EEF1F5;color:#162033;font-family:'Segoe UI',Tahoma,Verdana,sans-serif;font-size:16px;line-height:1.62}",
    ".sheet{width:100%;max-width:860px;margin:28px auto;padding:36px 42px 32px;background:#FFFFFF;border:1px solid #D8E0EA;border-radius:14px}",
    ".brand{margin:0 0 10px;font-size:13px;font-weight:700;letter-spacing:.11em;text-transform:uppercase;color:#1D53C8}",
    ".brand span{font-weight:500;color:#52627A}",
    "h1{margin:0 0 8px;font-family:Georgia,'Times New Roman',serif;font-size:34px;font-weight:700;line-height:1.12;letter-spacing:-.015em}",
    ".meta{margin:0 0 18px;font-family:Consolas,'Courier New',monospace;font-size:12px;line-height:1.65;color:#52627A}",
    ".pdf-hint{margin:0 0 16px;padding:10px 13px;border:1px dashed #B8C4D4;border-radius:7px;font-size:13px;line-height:1.55;color:#44536A;background:#F5F8FC}",
    ".notice{margin:0 0 8px;padding:12px 15px;background:#EEF3FF;border:1px solid #CFDDFF;border-radius:9px;font-weight:500;line-height:1.55}",
    ".notice strong{font-weight:700}",
    "h2{margin:26px 0 10px;padding-top:16px;border-top:1px solid #DCE4EE;font-size:20px;font-weight:700;line-height:1.25}",
    ".summary{display:flex;flex-wrap:wrap;gap:8px 36px;margin:0;padding:0;list-style:none}",
    ".summary li{min-width:130px}",
    ".summary b{display:block;font-size:28px;font-weight:700;line-height:1.1;font-variant-numeric:tabular-nums}",
    ".summary span{display:block;font-size:12px;line-height:1.5;letter-spacing:.04em;color:#52627A}",
    ".entry{padding:16px 0 18px;border-bottom:1px solid #DFE6EE;break-inside:avoid}",
    ".entry:first-child{padding-top:2px}",
    ".entry:last-child{border-bottom:0;padding-bottom:2px}",
    ".entry-head{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:4px 16px;margin-bottom:6px}",
    ".entry h3{margin:0;font-size:19px;font-weight:700;line-height:1.3}",
    ".entry h3 .level{display:inline-block;margin-left:5px;padding:2px 8px;border:1px solid #D4DDEA;border-radius:6px;background:#F2F5FA;color:#44536A;font-size:12px;font-weight:600;vertical-align:2px}",
    ".time{margin:0;font-family:Consolas,'Courier New',monospace;font-size:11.5px;line-height:1.6;color:#52627A}",
    ".label{margin:10px 0 4px;font-family:Consolas,'Courier New',monospace;font-size:10.5px;line-height:1.5;letter-spacing:.12em;text-transform:uppercase;color:#52627A}",
    ".answer{display:inline-block;max-width:100%;padding:4px 10px;background:#EEF3FF;border:1px solid #CFDDFF;border-radius:7px;font-family:Consolas,'Courier New',monospace;font-size:15px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere}",
    ".solution{padding:11px 14px;background:#F5F7FA;border:1px solid #DCE4EE;border-radius:9px;font-size:15.5px;line-height:1.66;white-space:pre-wrap;overflow-wrap:anywhere;tab-size:4}",
    ".muted{margin:0;color:#52627A;font-size:14px;line-height:1.5}",
    ".status-table{width:100%;border-collapse:collapse;font-size:14px;line-height:1.5}",
    ".status-table th,.status-table td{padding:6px 10px 6px 0;border-bottom:1px solid #DFE6EE;text-align:left;vertical-align:top}",
    ".status-table th{font-family:Consolas,'Courier New',monospace;font-size:10.5px;font-weight:400;letter-spacing:.1em;text-transform:uppercase;color:#52627A}",
    ".status-table .num{width:44px;font-weight:700;white-space:nowrap}",
    ".status-table .filled{white-space:nowrap}",
    ".foot{margin:26px 0 0;padding-top:12px;border-top:1px solid #DCE4EE;font-family:Consolas,'Courier New',monospace;font-size:11px;line-height:1.65;color:#52627A}",
    "@media (max-width:640px){.sheet{margin:0;padding:24px 18px;border-radius:0;border-left:0;border-right:0}h1{font-size:28px}}",
    "@page{size:A4;margin:15mm 14mm}",
    "@media print{html,body{background:#fff}body{font-size:11.5pt}.sheet{max-width:none;margin:0;padding:0;background:#fff;border:0;border-radius:0}.pdf-hint{display:none}.notice,.solution,.answer,.entry h3 .level{background:transparent}h2{break-after:avoid}.entry,.summary,tr{break-inside:avoid}}"
  ].join("\n");

  function buildHtmlReport(model) {
    var e = escapeHtml;
    var generatedDate = new Date(model.generatedAt);
    var generatedText = formatFullDate(generatedDate);
    var studentText = model.studentLabel ? e(model.studentLabel) : "не указан";

    var entriesHtml = model.entries.length
      ? model.entries.map(function (entry) {
          var answerHtml = entry.answer
            ? '<span class="answer">' + e(entry.answer) + "</span>"
            : '<p class="muted">не введён</p>';
          var solutionHtml = entry.solution
            ? '<div class="solution">' + e(entry.solution) + "</div>"
            : '<p class="muted">не заполнено</p>';
          return '<article class="entry">' +
            '<div class="entry-head"><h3>№ ' + entry.taskNumber + " · " + e(entry.topic) + ' <span class="level">' + e(entry.levelTitle) + "</span></h3>" +
            '<p class="time">Изменено ' + e(formatFullDate(new Date(entry.updatedAt))) + "</p></div>" +
            '<p class="label">Краткий ответ</p><div class="answer-row">' + answerHtml + "</div>" +
            '<p class="label">Твоё решение</p>' + solutionHtml +
          "</article>";
        }).join("\n")
      : '<p class="muted">Непустых ответов и решений по этому классу нет.</p>';

    var statusRows = model.statuses.map(function (status) {
      return '<tr><td class="num">№ ' + status.number + "</td><td>" + e(status.topic) + '</td><td class="filled">' + status.filled + " из 3</td></tr>";
    }).join("\n");

    return [
      "<!DOCTYPE html>",
      '<html lang="ru">',
      "<head>",
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      "<title>EGE27 · Отчёт ученика · " + model.grade + " класс</title>",
      "<style>",
      REPORT_CSS,
      "</style>",
      "</head>",
      "<body>",
      '<main class="sheet">',
      '<p class="brand">EGE27 <span>· отчёт ученика</span></p>',
      "<h1>Итог за " + model.grade + " класс</h1>",
      '<p class="meta">Сформировано: ' + e(generatedText) + " · Класс: " + model.grade + " · Имя или ник: " + studentText + "</p>",
      '<p class="pdf-hint">Чтобы сохранить отчёт в PDF, открой этот файл в браузере и выбери «Печать» → «Сохранить как PDF» (Ctrl+P, в macOS — ⌘+P).</p>',
      '<p class="notice"><strong>Проверка не выполнялась.</strong> Отчёт содержит ответы ученика в том виде, в котором они сохранены.</p>',
      "<h2>Сводка</h2>",
      '<ul class="summary">' +
        "<li><b>" + model.available + "</b><span>Доступно номеров</span></li>" +
        "<li><b>" + model.started + "</b><span>Начато номеров</span></li>" +
        "<li><b>" + model.filled + "</b><span>Заполнено задач</span></li>" +
      "</ul>",
      "<h2>Записи</h2>",
      entriesHtml,
      "<h2>Статус номеров класса</h2>",
      '<table class="status-table"><thead><tr><th scope="col">№</th><th scope="col">Тема</th><th scope="col">Заполнено</th></tr></thead><tbody>',
      statusRows,
      "</tbody></table>",
      '<p class="foot">EGE27 · подготовка к ЕГЭ по информатике · версия ' + e(APP_VERSION) + ". Документ автономный: стили встроены, JavaScript и внешние ресурсы отсутствуют.</p>",
      "</main>",
      "</body>",
      "</html>",
      ""
    ].join("\n");
  }

  function downloadReport() {
    var grade = state.selectedGrade;
    if (grade == null || !gradeExists(grade)) return;
    var now = new Date();
    var model = getReportModel(grade, now);
    if (!model.entries.length) return;
    var filename = "ege27-report-grade" + model.grade + "-" + localStamp(now) + ".html";
    try {
      var content = buildHtmlReport(model);
      var blob = new Blob([content], { type: "text/html;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var link = document.createElement("a");
      link.href = url;
      link.download = filename;
      link.rel = "noopener";
      link.style.display = "none";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(function () { URL.revokeObjectURL(url); }, 2500);
      setExportStatus("Файл " + filename + " сформирован и передан браузеру для скачивания.", "ok");
    } catch (error) {
      setExportStatus("Не удалось сформировать файл. Попробуй ещё раз или открой сайт в другом браузере.", "error");
    }
  }

  /* ---------------------------------------------------------------------
   * Глобальные обработчики и запуск
   * ------------------------------------------------------------------- */
  function bindGlobal() {
    window.addEventListener("hashchange", function () { handleRoute(); });
    window.addEventListener("pagehide", function () { flushSave(); });
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "hidden") flushSave();
    });
    els.gradeSelect.addEventListener("change", onGradeSelectChange);
    els.resetCancel.addEventListener("click", function () { els.resetDialog.close("cancel"); });
    els.resetConfirm.addEventListener("click", function () { els.resetDialog.close("confirm"); });
    els.resetDialog.addEventListener("close", onResetDialogClose);
    els.resetDialog.addEventListener("click", function (event) {
      if (event.target === els.resetDialog) els.resetDialog.close("cancel");
    });
    els.appNoticeClose.addEventListener("click", function () {
      els.appNotice.hidden = true;
    });
    themeButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        applyTheme(button.getAttribute("data-theme-choice"), true);
      });
    });
    if (els.skip) {
      els.skip.addEventListener("click", function (event) {
        event.preventDefault();
        main.focus();
        main.scrollIntoView({ block: "start" });
      });
    }
  }

  function start() {
    if (!APP_DATA || !APP_DATA.grades || !APP_DATA.topics || !APP_DATA.storageKeys || !APP_DATA.storageKeys.prefix) {
      main.innerHTML = '<div class="wrap noscript"><p>Не удалось загрузить данные сайта. Обнови страницу.</p></div>';
      return;
    }
    initTheme();
    initState();
    bindGlobal();
    syncStorageAlert();
    handleRoute({ initial: true });
  }

  start();
})();
