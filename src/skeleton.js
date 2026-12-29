/** Временные макеты повторяют структуру страниц, не создавая ложных контролов. */
const labels = Object.freeze({
  builder: "Загружаем варианты заданий",
  task: "Открываем задание",
  report: "Собираем отчёт",
  guide: "Открываем конспекты",
  "guide-index": "Загружаем оглавление учебника",
  numbers: "Загружаем номера заданий",
  finish: "Собираем итоговый отчёт"
});

function block(width = "100%", height = "12px", extra = "") {
  return `<span class="sk-block ${extra}" style="--sk-w:${width};--sk-h:${height}"></span>`;
}

function lines(widths, height = "12px") {
  return `<div class="sk-lines">${widths.map((width) => block(width, height)).join("")}</div>`;
}

function repeat(count, factory) {
  return Array.from({ length: count }, (_, index) => factory(index)).join("");
}

function wrap(kind, html) {
  return `<span class="sr-only" role="status">${labels[kind]}</span><div class="sk-surface sk-surface--${kind}" data-skeleton="${kind}" aria-hidden="true">${html}</div>`;
}

function builder() {
  const cards = repeat(8, () => `<article class="variant-card sk-card">
    <div class="variant-card__media">${block("52%", "94px", "sk-media-shape")}</div>
    <div class="variant-card__body">
      <div class="variant-card__top">${block("36%", "24px")}${block("38%", "28px", "sk-pill")}</div>
      ${lines(["84%", "100%", "72%"])}
    </div>
    <div class="variant-card__action sk-card-action">${block("62%", "15px")}</div>
  </article>`);
  return `<div class="builder sk-builder">
    <header class="builder-intro"><div>${block("190px", "36px")}${block("min(100%, 440px)", "17px")}</div></header>
    <header class="builder__top">
      <div class="topic-field">${block("68px", "12px")}<div class="sk-control sk-topic">${block("77%", "15px")}</div></div>
      <div class="level-tabs sk-tabs">${repeat(3, () => `<div class="level-tab">${block("100%", "13px")}</div>`)}</div>

      <div class="filters-toggle sk-control sk-mobile-filter">${block("68%", "13px")}</div>
    </header>
    <section class="filters sk-filters">${repeat(4, () => `<div class="sk-control">${block("74%", "12px")}</div>`)}${block("56px", "12px")}</section>
    <div class="number-rail-heading">${block("118px", "15px")}${block("84px", "15px")}</div>
    <div class="number-rail sk-rail">${repeat(27, () => block("100%", "48px", "sk-number"))}</div>
    <div class="builder__results"><div class="builder-results-copy">${block("124px", "15px")}${block("180px", "14px", "sk-desktop-hint")}</div><div class="builder-random-actions"><div class="sk-control sk-random">${block("80%", "15px")}</div><div class="sk-control sk-generator">${block("90%", "15px")}</div></div></div>
    <div class="builder__scroll"><section class="shelf-grid">${cards}</section></div>
    <div class="route-tray"><div class="route-tray__info">${lines(["76px", "132px"])}</div><div class="route-tray__tokens">${repeat(3, () => block("70px", "34px", "sk-pill"))}</div><div class="route-tray__actions">${block("72px", "42px")}${block("124px", "42px")}</div></div>
  </div>`;
}

function task() {
  return `<div class="run sk-run">
    <header class="run-head"><div class="run-head__left">${block("136px", "40px")}${block("220px", "24px")}</div><div class="run-head__right">${block("86px", "14px")}${block("86px", "40px")}${block("86px", "40px")}</div></header>
    <div class="route-rail sk-rail">${repeat(5, () => block("106px", "48px", "sk-pill"))}</div>
    <article class="work-paper run-paper">
      <header class="work-paper__head"><div class="work-paper__title-wrap sk-title">${block("185px", "28px")}${block("145px", "12px")}</div><div class="work-paper__nav">${repeat(2, () => block("36px", "36px", "sk-pill"))}</div></header>
      <div class="work-paper__body">
        <div class="task-toolbar">${repeat(4, () => block("96px", "36px"))}</div>
        <div class="sk-task-text">${lines(["92%", "100%", "86%", "66%"], "15px")}${lines(["94%", "79%", "55%"], "15px")}</div>
      </div>
      <footer class="work-paper__foot"><div class="answer-form"><div class="answer-field answer-field--single">${block("76px", "12px")}${block("100%", "46px")}</div>${block("148px", "46px")}</div></footer>
    </article>
  </div>`;
}

function reportPaper() {
  return `<div class="report-doc sk-report-doc">
    <div class="report-doc__head">${block("146px", "25px")}${block("120px", "28px", "sk-pill")}</div>
    <div class="report-doc__title-row">${block("68%", "38px")}${block("56%", "14px")}</div>
    <div class="report-meta">${repeat(3, () => lines(["44%", "80%"]))}</div>
    <div class="report-summary">${repeat(4, () => `<div class="report-summary__card">${block("72%", "12px")}${block("38%", "30px")}${block("66%", "12px")}</div>`)}</div>
    <div class="report-steps"><section class="report-step">
      <div class="report-step__head">${block("58px", "28px", "sk-pill")}<div class="report-step__heading">${lines(["78%", "43%"], "16px")}</div>${block("124px", "26px", "sk-pill")}</div>
      <div class="report-step__block">${block("116px", "12px")}${lines(["100%", "92%", "78%", "56%"], "14px")}</div>
      <div class="report-work-grid sk-report-work"><div class="report-answer">${lines(["52%", "86%", "61%"])}</div><div class="report-solution">${lines(["48%", "100%", "74%"])}</div></div>
    </section></div>
  </div>`;
}

function report() {
  return `<div class="report-page sk-report">
    <div class="report-topbar">${block("196px", "40px")}<div class="report-topbar__actions">${block("136px", "44px")}${block("134px", "44px")}</div></div>
    <div class="report-controls"><div class="report-student-field">${block("145px", "12px")}${block("100%", "44px")}</div>${block("40%", "16px", "sk-report-hint")}</div>
    ${reportPaper()}
  </div>`;
}

function guide() {
  return '<div class="guide-page"><header class="guide-top">' + lines(["150px","280px"],"22px") +
    '</header><div class="guide-number-grid">' + repeat(27, () => block("100%","44px")) +
    '</div><div class="guide-paper"><div class="sk-lines">' + block("65%","28px") +
    lines(["100%","89%","64%"],"16px") + '</div><div class="guide-example">' +
    lines(["160px","92%","76%"],"15px") + '</div><div class="guide-methods">' +
    repeat(2, () => block("100%","50px")) + '</div>' +
    repeat(3, () => '<div class="guide-step">' + block("32px","32px") + lines(["48%","92%","80%"],"15px") + '</div>') +
    '</div></div>';
}

function guideIndex() {
  return '<div class="guide-page theory-index study-home"><header class="study-home__heading"><div class="sk-lines">'+block("420px","34px")+block("300px","15px")+'</div>'+block("90px","24px")+'</header>'+
    '<div class="study-hero"><div class="study-hero__content sk-lines">'+block("120px","13px")+block("60%","44px")+lines(["95%","75%"],"15px")+block("190px","48px")+'</div><div class="study-hero__visual">'+block("100%","185px")+'</div><div class="study-hero__progress">'+block("155px","13px")+'<div class="study-progress-strip">'+repeat(27,()=>block("100%","6px"))+'</div></div></div>'+
    '<div class="guide-paper theory-index__paper"><div class="study-catalog-head">'+lines(["150px","250px"],"18px")+block("60px","16px")+'</div><div class="study-catalog-tools"><div class="theory-index__search">'+block("100%","46px")+'</div>'+block("230px","46px")+'</div>'+
    repeat(3, () => '<section class="theory-index__group">' + block("180px","20px") +
    repeat(5, () => '<div class="theory-index__sk-row">' + block("34px","34px") + block("74%","16px") + '</div>') + '</section>') + '</div></div>';
}
function guidePilot() {
 return '<div class="guide-page study-reader"><header class="guide-top">'+lines(["130px","200px","280px"],"18px")+'</header><div class="study-reader__layout"><div class="study-chapters"><div class="study-chapter-disclosure">'+block("90%","44px")+'</div></div><div class="study-contents"><div class="chapter-progress">'+lines(["95%","60%"],"14px")+'</div><div class="study-toc-disclosure">'+block("90%","44px")+'</div></div><div class="guide-paper"><div class="sk-lines">'+block("100px","13px")+block("130px","33px")+lines(["94%","78%"],"16px")+'</div><div class="guide-example">'+block("100%","44px")+'</div><div class="sk-lines">'+block("65%","23px")+lines(["94%","100%","89%","65%"],"16px")+'</div><div class="guide-example">'+block("92%","20px")+block("90%","170px")+'</div></div></div></div>';
}

export function loadingHtml(kind = "builder") {
  if (kind === "guide-index") return wrap("guide-index", guideIndex());
  if (kind === "guide-pilot") return wrap("guide", guidePilot());
  if (kind === "guide") return wrap("guide", guide());
  if (kind === "task" || kind === "run") return wrap("task", task());
  if (kind === "report") return wrap("report", report());
  return wrap("builder", builder());
}

export function numberGridSkeleton() {
  return wrap("numbers", repeat(3, () => `<section class="number-group">${block("100px", "12px", "sk-group-label")}
    <div class="number-grid">${repeat(9, () => `<div class="number-tile sk-tile">${block("32px", "32px", "sk-tile-number")}${block("94%", "12px")}${block("70%", "12px")}</div>`)}</div></section>`));
}

export function finishSkeleton() {
  return wrap("finish", lines(["94%", "70%"]));
}

/** Индикатор загрузки изображения не зависит от того, успело ли оно попасть в кеш. */
export function markLoadingImage(image) {
  if (image.complete) return;
  image.setAttribute("data-image-loading", "");
  const clear = () => {
    image.removeAttribute("data-image-loading");
    image.removeEventListener("load", clear);
    image.removeEventListener("error", clear);
  };
  image.addEventListener("load", clear);
  image.addEventListener("error", clear);
  if (image.complete) clear();
}

export function printLoadingHtml() {
  return `<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Отчёт для преподавателя</title><style>
    *{box-sizing:border-box}body{margin:0;padding:24px 18px;background:#eef2f7;font-family:system-ui,sans-serif}
    .report-doc{max-width:940px;margin:auto;padding:clamp(20px,4vw,46px);border-radius:26px;background:#fff;display:flex;flex-direction:column;gap:22px}
    .sk-block{display:block;width:var(--sk-w);max-width:100%;height:var(--sk-h);border-radius:6px;background:#dfe6f0;animation:sk-pulse 1.6s ease-in-out infinite alternate}
    .sk-lines,.report-doc__title-row,.report-summary__card{display:flex;flex-direction:column;gap:9px}
    .report-doc__head,.report-step__head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
    .report-meta,.report-work-grid,.report-summary{border-top:1px solid #e1e8f0;padding-top:16px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
    .report-work-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.report-summary{grid-template-columns:repeat(4,minmax(0,1fr))}
    .report-step__heading{flex:1;min-width:120px}.report-step__block{display:flex;flex-direction:column;gap:12px;margin:18px 0}
    .sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap}
    @keyframes sk-pulse{to{opacity:.55}}@media(prefers-reduced-motion:reduce){.sk-block{animation:none}}@media(max-width:599px){.report-meta,.report-summary{grid-template-columns:repeat(2,minmax(0,1fr))}.report-work-grid{grid-template-columns:1fr}}
  </style></head><body aria-busy="true">${wrap("report", reportPaper())}</body></html>`;
}
