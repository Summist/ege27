import {motionPreset} from "./motion-tokens.js";
import { routeSignalHtml, updateRouteSignal, keyIdeaIcon } from "./route-signal.js";
import { mascotHtml, bitMarkHtml } from "./mascot.js";
import { paintContent } from "./motion.js";
import { readLearning, visitChapter, rememberSection, toggleSection } from "./learning.js";
import { loadConceptLab, bindConceptLab } from "./concept-lab.js";
import { bindGraphLab, bindTraceLab, bindGraphQuiz } from "./graph-lab.js";
import { guideHash, parseRoute } from "./router.js";
import { guideFigureHtml } from "./guide-figures.js";
import { codeBreakdownHtml } from "./code-breakdown.js";
import { loadTheory, theoryIndexHtml, bindTheoryIndex, theoryTocHtml, theoryPythonStartHtml, theorySectionsHtml, theoryVariantsHtml, theorySummaryHtml } from "./theory.js";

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
  const lesson = (await cache.get(file)).find(item => item.number === number);
  if (!lesson || (lesson.methods?.length ?? 0) < 2) throw new Error("Глава не найдена.");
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
export function lessonHtml(lesson, methodNumber, numberTitle, theory=null, studyLayout=false, lab=null) {
  const method = lesson.methods[methodNumber - 1];
  if (!method) throw new Error("Способ решения не найден.");
  return '<article class="guide-paper" aria-labelledby="guide-chapter-title"><header class="guide-chapter"><p class="guide-chapter-meta">Задание ' + lesson.number + ' из 27</p>' +
    '<h2 id="guide-chapter-title">' + esc(numberTitle || lesson.title) + '</h2><p class="guide-intro">' + (theory?'Изучи тему с нуля, затем сравни способы решения и разберись в усложнениях.':esc(lesson.intro)) + '</p></header>' +
    (theory?'<nav class="theory-reader-nav" aria-label="Быстрые переходы"><button type="button" data-guide-section="theory-toc">Содержание</button><button type="button" data-guide-section="theory-lab" aria-label="Интерактивная лаборатория">Лаб.</button><button type="button" data-guide-section="theory-methods">Способы</button><button type="button" data-guide-section="theory-summary">Памятка</button></nav>'+theoryPythonStartHtml()+(studyLayout?"":theoryTocHtml(theory,lab))+theorySectionsHtml(theory,lab):"")+
    '<section id="theory-methods" class="theory-section theory-method-section" tabindex="-1"><h3>Способы решения на одном примере</h3>' +
    '<div class="guide-example"><h4>Разберём пример</h4><p>' + esc(lesson.example.prompt) + '</p><small>Авторский учебный пример · '+lesson.methods.length+' способа решения</small></div>' +
    '<h4 class="guide-method-label">Выбери способ решения</h4><nav class="guide-methods" aria-label="Способы решения">' +
    lesson.methods.map((m, i) => '<a href="' + guideHash(lesson.number, i + 1) + '" class="guide-method' + (i + 1 === methodNumber ? ' is-current' : '') + '"' +
      (i + 1 === methodNumber ? ' aria-current="page"' : '') + '><span>Способ ' + (i + 1) + '</span><strong>' + esc(m.title) + '</strong></a>').join("") +
    '</nav><section class="guide-method-body" aria-label="Пошаговое решение"><h4>' + esc(method.title) + '</h4><p class="guide-when">' + esc(method.when) + '</p>' + guideFigureHtml(lesson.number) + '<ol class="guide-steps">' +
    method.steps.map((step, index) => '<li class="guide-step"><span class="guide-step-number" aria-hidden="true">' + (index + 1) + '</span><div class="guide-step-content"><h5>' + esc(step.title) + '</h5><p>' + esc(step.text) + '</p>' +
      codeBreakdownHtml(step) + diagramHtml(step.diagram) + '</div></li>').join("") +
    '</ol><div class="guide-result"><div><span>Результат</span><strong>' + esc(lesson.example.answer) + '</strong></div><p>' + esc(method.result) + '</p></div></section></section>' +
    (theory?theoryVariantsHtml(theory):"")+
    '<aside class="guide-pitfalls theory-section"><h3><span class="theory-warning-icon" aria-hidden="true">!</span>Типичные ошибки</h3><ul>' + lesson.pitfalls.map(p => '<li>' + esc(p) + '</li>').join("") +
    '</ul></aside>'+ (theory?theorySummaryHtml(theory):"")+
    '<footer class="guide-footer"><div><strong class="practice-invite">' + keyIdeaIcon + 'Теперь попробуй сам</strong><p>Открой варианты этого номера и примени выбранный способ.</p></div><button class="btn btn--primary" type="button" data-guide-practice>К заданиям №' + lesson.number + '</button></footer></article>';
}

const STUDY_TITLES=["Граф","Таблицы истинности","Базы данных","Кодирование","Алгоритмы чисел","Черепаха","Графика и звук","Комбинаторика","Таблицы","Поиск текста","Объём текста","Исполнители","IP-адреса","Системы счисления","Алгебра логики","Рекурсия","Числа из файла","Робот","Теория игр 1","Теория игр 2","Теория игр 3","Процессы","Пути в графе","Строки","Маски и делители","Сортировка","Анализ данных"];
function studyRail(numbers,current) {
 return '<aside class="study-chapters"><details class="study-chapter-disclosure" open><summary>Все 27 глав</summary><nav aria-label="Главы учебника" class="study-chapter-links">'+numbers.map(n=>'<a class="guide-number'+(n.number===current?' is-current':'')+'" href="'+guideHash(n.number)+'" title="'+esc(n.title)+'" aria-label="Задание '+n.number+': '+esc(n.title)+'"'+(n.number===current?' aria-current="page"':'')+'><span>'+String(n.number).padStart(2,"0")+'</span><span>'+esc(STUDY_TITLES[n.number-1]||n.title)+'</span></a>').join("")+'</nav></details></aside>';
}
function studyContents(theory,chapter,lab){
 return '<aside class="study-contents"><div class="chapter-progress"><div><strong>Твой прогресс</strong><span data-chapter-progress>'+chapter.done.length+' / '+chapter.total+'</span></div><div class="chapter-progress__track" role="progressbar" aria-label="Изученные разделы" aria-valuemin="0" aria-valuemax="'+chapter.total+'" aria-valuenow="'+chapter.done.length+'">'+routeSignalHtml(chapter.done.length,chapter.total)+'</div><p class="chapter-celebration" data-chapter-celebration role="status" hidden>'+bitMarkHtml('happy')+'<span>Глава пройдена!</span></p></div><details class="study-toc-disclosure" open><summary>Содержание главы</summary>'+theoryTocHtml(theory,lab)+'</details></aside>';
}
let sectionObserver;
let renderVersion = 0;
function bindStudy(main, route, theory, chapter, lab) {
 let wasComplete=chapter.total>0&&chapter.done.length===chapter.total;
 function update(current) {
   for(const button of main.querySelectorAll("[data-complete-section]")){
     const i=Number(button.dataset.completeSection),done=current.done.includes(i);
     button.setAttribute("aria-pressed",String(done));button.querySelector("span").textContent=done?"Изучено":"Отметить изученным";
     main.querySelectorAll('.theory-toc__link[data-guide-section="theory-'+i+'"]').forEach(link=>link.classList.toggle("is-done",done));
   }
   const label=main.querySelector("[data-chapter-progress]");if(label)label.textContent=current.done.length+" / "+current.total;
   const track=main.querySelector(".chapter-progress__track");if(track)updateRouteSignal(track,current.done.length,current.total);
   const complete=current.total>0&&current.done.length===current.total, badge=main.querySelector("[data-chapter-celebration]");
   if(badge){badge.hidden=!complete;if(complete&&!wasComplete){badge.classList.add("is-new");badge.addEventListener("animationend",()=>badge.classList.remove("is-new"),{once:true});}else if(!complete)badge.classList.remove("is-new");}wasComplete=complete;
 }
 function active(index){
   for(const b of main.querySelectorAll(".theory-toc__link"))b.classList.toggle("is-reading",b.dataset.guideSection==="theory-"+index);
   rememberSection(route.number,index);
 }
 main.querySelectorAll("[data-complete-section]").forEach(b=>b.addEventListener("click",()=>{const state=toggleSection(route.number,Number(b.dataset.completeSection));if(state.chapters[route.number])update(state.chapters[route.number]);}));
 update(chapter);
 bindGraphLab(main);bindTraceLab(main);bindGraphQuiz(main);bindConceptLab(main,lab);
 const rail=main.querySelector(".study-chapter-links"),current=rail?.querySelector(".is-current");
 if(rail&&current&&rail.clientHeight){rail.scrollTop+=current.getBoundingClientRect().top-rail.getBoundingClientRect().top-rail.clientHeight/2+current.clientHeight/2;}
 // No forced reading completion: only the explicit check button marks a section.
 if("IntersectionObserver" in window){
   sectionObserver=new IntersectionObserver(entries=>{
     if(parseRoute(location.hash).number!==route.number||parseRoute(location.hash).name!=="guide")return;
     const visible=entries.filter(e=>e.isIntersecting).sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top)[0];
     if(visible){const i=Number(visible.target.id.slice(7));if(Number.isInteger(i))active(i);}
   },{rootMargin:"-130px 0px -52% 0px",threshold:0});
   for(const section of main.querySelectorAll(".theory-chapter > section"))sectionObserver.observe(section);
 }
 const compact=window.matchMedia("(max-width: 1359px)").matches;
 if(compact){const left=main.querySelector(".study-chapter-disclosure");if(left)left.open=false;const right=main.querySelector(".study-toc-disclosure");if(right)right.open=false;}
 return active;
}
export async function renderGuide({route, main, numbers, showLoading, clearLoading, updateChrome, openPractice}) {
  const version = ++renderVersion;
  sectionObserver?.disconnect();
  if (route.number === 0) {
    paintContent(main, theoryIndexHtml(numbers, readLearning()));
    bindTheoryIndex(main);
    clearLoading();
    updateChrome();
    window.scrollTo({top:0, behavior:"instant"});
    return;
  }
  const previousChapter = main.querySelector("[data-chapter-number]");
  const sameChapter = Number(previousChapter?.dataset.chapterNumber) === route.number;
  const previousScroll = sameChapter ? window.scrollY : 0;
  const focused = document.activeElement?.classList;
  const clickedMethod = sameChapter && focused?.contains("guide-method");
  const restoreFocus = clickedMethod ? ".guide-method.is-current" : focused?.contains("guide-number") ? ".guide-number.is-current" : null;
  const isCurrent = () => {
    const current = parseRoute(location.hash);
    return renderVersion === version && current.name === "guide" && current.number === route.number && current.method === route.method;
  };
  if(!sameChapter)showLoading("guide-pilot");
  try {
    const [lesson,theory,lab] = await Promise.all([loadLesson(route.number),loadTheory(route.number),loadConceptLab(route.number)]);
    if (!isCurrent()) return;
    const numberTitle = numbers.find(n => n.number === route.number)?.title;
    const chapter = visitChapter(route.number,theory.sections.length).chapters[route.number];
    const top='<header class="guide-top"><div><a class="theory-back" href="#/guide">← Все главы</a><h1>Теория и решения</h1><p>Конспекты по информатике. Изучай тему в своём темпе.</p></div><span class="guide-count">27 глав</span></header>';
    const pagination='<nav class="guide-pagination" aria-label="Главы учебника">' +
      (route.number > 1 ? '<a href="' + guideHash(route.number-1) + '">← Задание ' + (route.number-1) + '</a>' : '<span></span>') +
      (route.number < 27 ? '<a href="' + guideHash(route.number+1) + '">Задание ' + (route.number+1) + ' →</a>' : '<span></span>') + '</nav>';
    const article=lessonHtml(lesson,route.method,numberTitle,theory,true,lab);
    paintContent(main,'<div class="guide-page study-reader" data-chapter-number="'+route.number+'">'+top+
      '<div class="study-reader__layout">'+studyRail(numbers,route.number)+studyContents(theory,chapter,lab)+article+'</div>'+pagination+'</div>');
    const setActive=bindStudy(main,route,theory,chapter,lab);
    main.querySelector("[data-guide-practice]").addEventListener("click", () => openPractice(route.number));
    for (const button of main.querySelectorAll("[data-guide-section]")) {
      button.addEventListener("click", ()=>{
        const target = document.getElementById(button.dataset.guideSection);
        if(button.dataset.guideSection==="theory-toc"){const details=target?.closest("details");if(details)details.open=true;}
        const index=Number(button.dataset.guideSection.replace("theory-",""));
        if(Number.isInteger(index))setActive(index);
        target?.focus({preventScroll:true});
        target?.scrollIntoView({block:"start",behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
      });
    }
    clearLoading();
    updateChrome();
    if (restoreFocus) main.querySelector(restoreFocus)?.focus({preventScroll:true});
    if (clickedMethod) {
      main.querySelector(".guide-methods")?.scrollIntoView({block:"start",behavior:"instant"});
      if(!window.matchMedia("(prefers-reduced-motion: reduce)").matches)
        main.querySelector(".guide-method-body")?.animate?.([{opacity:0.72,transform:"translateY(4px)"},{opacity:1,transform:"none"}],motionPreset("enter",main.ownerDocument));
    }
    else {
      const section=new URLSearchParams(location.hash.split("?")[1]||"").get("section");
      if(section && /^theory-(?:\d+|lab|methods|variants|summary)$/.test(section)) {
        const target=document.getElementById(section);
        if(target){target.scrollIntoView({block:"start",behavior:"instant"});target.focus({preventScroll:true});if(/^theory-\d+$/.test(section))setActive(Number(section.slice(7)));}
        else window.scrollTo({top:previousScroll,behavior:"instant"});
      } else window.scrollTo({top:previousScroll,behavior:"instant"});
    }
  } catch (error) {
    if (!isCurrent()) return;
    paintContent(main, '<div class="guide-page"><header class="guide-top"><h1>Теория и решения</h1><a class="theory-back" href="#/guide">← Все главы</a></header>' + numberNav(numbers, route.number) + '<section class="guide-paper bit-guide-error">'+mascotHtml("repair")+'<h2>Бит не смог открыть главу</h2><p>Проверь подключение или попробуй загрузить ещё раз.</p><button class="btn btn--primary" type="button" data-guide-retry>Повторить</button></section></div>');
    main.querySelector("[data-guide-retry]").addEventListener("click", () => renderGuide({route, main, numbers, showLoading, clearLoading, updateChrome, openPractice}));
    clearLoading();
    updateChrome();
  }
}
