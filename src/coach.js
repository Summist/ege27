import { bitMarkHtml } from "./mascot.js";
import { routeSignalHtml } from "./route-signal.js";

export const COACH_KEY = "ege27:v2:coach";
const step = (title, text, targets, pose = "idle") => Object.freeze({ title, text, targets, pose });
// One short tour per kind of screen, not per individual task or chapter.
export const COACH_TOURS = Object.freeze({
  home: [
    step("Привет! Я Бит.", "Я покажу, где начать. Здесь можно открыть первую тему, а потом вернуться к тому месту, на котором ты остановился.", [".study-hero__cta"], "happy"),
    step("Всего 27 глав", "Знаешь номер задания или название темы? Введи его сюда, и я помогу найти нужный конспект.", ["#theory-search"]),
    step("Следи за прогрессом", "Вкладки показывают все главы, уже начатые и полностью изученные. Ты сам отмечаешь пройденные разделы.", [".study-filters"]),
    step("Готов к практике?", "В разделе «Маршрут» можно собрать собственную подборку задач. Начать можно в любой момент.", [".study-practice-link", "#nav-route", "#mobile-menu-toggle"], "happy")
  ],
  chapter: [
    step("Разберём тему с нуля", "Сначала конспект. Цветом отмечены определения и ключевые мысли. Не обязательно учить всё наизусть: главное понять смысл.", [".guide-chapter h2"]),
    step("Прыгай к нужному разделу", "Оглавление ведёт к любой части главы. Список глав позволяет быстро сменить тему.", [".study-toc-disclosure summary", ".theory-reader-nav"], "curious"),
    step("Теперь твоя очередь", "В лаборатории можно менять условия, смотреть, что получается, и проверять себя. Ошибаться здесь совершенно нормально!", ["#theory-lab h3", "#theory-lab h4", "#theory-lab"], "happy"),
    step("Один шаг за раз", "Когда всё понятно, отметь раздел изученным. Я сохраню прогресс в этом браузере. Если захочешь повторить, отметку можно снять.", ["[data-complete-section]"]),
    step("От теории к задачам", "Сравни способы решения, разборы и памятку. Внизу главы есть кнопка к практическим вариантам этого номера.", ["#theory-methods > h3", ".guide-methods"], "happy")
  ],
  builder: [
    step("Соберём маршрут", "Выбери номер задания. Не нужно решать все 27 подряд: можно собрать подборку на одну тему или смешать разные.", ["#builder-topic", ".number-rail"]),
    step("Подбери уровень", "Выбирай лёгкие, средние или сложные варианты. Поиск и фильтры помогут сузить список.", [".level-tabs", "#builder-filters"]),
    step("Добавь интересные варианты", "Нажатие на карточку или кнопку добавляет задачу в маршрут. Повторное нажатие убирает её.", [".variant-card__action", ".variant-card", ".empty-shelf"]),
    step("Вперёд!", "Внизу видно, что уже выбрано. Открой маршрут, чтобы изменить порядок, либо нажми кнопку запуска и решай по шагам.", [".route-tray__actions", ".route-tray"], "happy")
  ],
  task: [
    step("Решаем одну задачу", "Перед тобой условие. Можно читать его в своём темпе и переходить между шагами маршрута, не потеряв введённые ответы.", [".work-paper__head", ".route-rail"]),
    step("Есть инструменты", "Черновик пригодится для расчётов, маркер для важных слов. Если нужны файлы, кнопка «Файлы» приведёт к скачиванию; там я объясню, как их открыть.", ["[data-action=jump-files]", "[data-action=toggle-scratch]", ".work-paper__body"], "curious"),
    step("Проверим ответ?", "Введи ответ в нужном формате и нажми «Проверить ответ». Если не совпало, попробуй ещё раз: это тренировка.", [".check-btn", ".answer-input"], "happy"),
    step("Переходи дальше", "Стрелки и лента маршрута переключают задачи. Завершив маршрут, получишь отчёт с ответами и черновиками.", [".work-paper__nav", ".route-rail"])
  ],
  "report-empty": [
    step("Здесь будет твой отчёт", "Пока маршрут пуст. Добавь задачи в практику, решай их, и здесь появится документ, который можно показать репетитору.", [".bit-report-empty"], "happy")
  ],
  report: [
    step("Вот твоя работа", "Отчёт показывает задания, ответы, попытки и черновики. Можно указать имя ученика, чтобы преподаватель не перепутал отчёты.", [".report-student-field", ".report-topbar"]),
    step("Передай преподавателю", "Скачай HTML или открой печать, чтобы сохранить PDF. Данные не отправляются автоматически.", [".report-topbar__actions"], "happy")
  ],
  numbers: [
    step("Быстрый переход к практике", "Выбери любой из 27 номеров. Я открою полку вариантов по этой теме; ты сам решишь, какие добавить в маршрут.", ["#number-grid"], "happy")
  ],
  "not-found": [step("Похоже, мы свернули не туда", "Вернись к теории или маршруту. Твои сохранённые результаты никуда не делись.", [".bit-404__actions"], "puzzled")]
});
export function normalizeCoachState(raw) {
  const seen = {};
  if(raw && typeof raw === "object" && raw.seen && typeof raw.seen === "object") {
    for (const key of Object.keys(COACH_TOURS)) if(raw.seen[key] === true) seen[key] = true;
  }
  return { auto: raw?.auto !== false, seen };
}
export function coachKind(route, root) {
  if (route?.name === "guide") return route.number ? (root.querySelector(".study-reader") ? "chapter" : null) : root.querySelector(".study-home") ? "home" : null;
  if (route?.name === "builder") return root.querySelector(".builder") ? "builder" : null;
  if (route?.name === "task") return root.querySelector(".work-paper") ? "task" : null;
  if (route?.name === "report") return root.querySelector(".bit-report-empty") ? "report-empty" : root.querySelector(".report-doc") ? "report" : null;
  if (route?.name === "not-found" && root.querySelector(".bit-404")) return "not-found";
  return null;
}
function readState(storage) { try { return normalizeCoachState(JSON.parse(storage?.getItem(COACH_KEY) || "null")); } catch { return normalizeCoachState(null); } }
const visible = el => el && el.isConnected && !el.closest("[hidden]") && el.getBoundingClientRect().width > 0 && el.getBoundingClientRect().height > 0;
const clamp = (v, min, max) => Math.min(Math.max(v,min),Math.max(min,max));
function intersection(a,b){return Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left))*Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top));}
export function coachPlacement(rect,width,height,vw,vh,topSafe=12) {
  const margin=12,gap=15;
  const t=rect||{left:margin,right:margin,top:topSafe,bottom:topSafe};
  const xMax=vw-width-margin,yMax=vh-height-margin;
  const raw=rect?[[t.right+gap,t.top],[t.left-width-gap,t.top],[t.left,t.bottom+gap],[t.left,t.top-height-gap],[xMax,yMax],[xMax,topSafe],[margin,yMax],[margin,topSafe]]:[[xMax,yMax]];
  const options=raw.map(([x,y],i)=>{const left=clamp(x,margin,xMax),top=clamp(y,topSafe,yMax);const box={left,top,right:left+width,bottom:top+height};return {left,top,cost:(rect?intersection(box,t):0)*100+i};});
  options.sort((a,b)=>a.cost-b.cost);return {left:options[0].left,top:options[0].top};
}
export function createCoach(root, storage) {
  const doc=root.ownerDocument;
  if(storage===undefined){try{storage=doc.defaultView.localStorage}catch{storage=null;}}
  const store=readState(storage);
  const host=doc.createElement("div");host.className="bit-coach-host";host.hidden=true;
  const spotlight=doc.createElement("div");spotlight.className="bit-coach-spotlight";spotlight.hidden=true;spotlight.setAttribute("aria-hidden","true");
  const panel=doc.createElement("section");panel.className="bit-coach";panel.setAttribute("role","dialog");panel.setAttribute("aria-modal","false");panel.setAttribute("aria-labelledby","bit-coach-title");panel.setAttribute("aria-describedby","bit-coach-copy");panel.tabIndex=-1;
  host.append(spotlight,panel);doc.body.append(host);
  let current=null, kind=null, index=0, opener=null, numberDialog=null, frame=0, ticket=0;
  const persist=()=>{try{storage?.setItem(COACH_KEY,JSON.stringify(store))}catch{}};
  function getTarget(){if(!kind)return null;return COACH_TOURS[kind][index].targets.map(s=>doc.querySelector(s)).find(visible)||null;}
  function updateLauncher(){for(const b of doc.querySelectorAll("[data-bit-help]")){b.setAttribute("aria-expanded",String(!host.hidden&&kind!=="numbers"));b.disabled=!current;}}
  function position(){frame=0;if(!kind||host.hidden)return;if(numberDialog){spotlight.hidden=true;return;}
    if(doc.querySelector("dialog[open]")){spotlight.hidden=true;return;}
    const el=getTarget(),r=el?.getBoundingClientRect(),vw=doc.documentElement.clientWidth,vh=window.innerHeight;
    const mobile=doc.querySelector(".mobile-bar"),topSafe=visible(mobile)?Math.max(12,mobile.getBoundingClientRect().bottom+8):12;
    const t=r&&r.bottom>topSafe&&r.top<vh&&r.right>0&&r.left<vw?{left:Math.max(5,r.left-5),right:Math.min(vw-5,r.right+5),top:Math.max(topSafe,r.top-5),bottom:Math.min(vh-5,r.bottom+5)}:null;
    spotlight.hidden=!t;
    if(t){Object.assign(spotlight.style,{left:t.left+"px",top:t.top+"px",width:(t.right-t.left)+"px",height:(t.bottom-t.top)+"px"});}
    const {left,top}=coachPlacement(t,panel.offsetWidth,panel.offsetHeight,vw,vh,topSafe);
    Object.assign(panel.style,{left:left+"px",top:top+"px"});
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(position);}
  function close(restore=true){
    ++ticket;const hadFocus=panel.contains(doc.activeElement);host.hidden=true;spotlight.hidden=true;kind=null;numberDialog=null;panel.classList.remove("bit-coach--inline");doc.body.append(host);host.classList.remove("bit-coach-host--inline");
    if(restore&&hadFocus&&visible(opener))opener.focus({preventScroll:true});opener=null;updateLauncher();
  }
  function draw(scroll=false,focus=false){
    const steps=COACH_TOURS[kind],s=steps[index],last=index===steps.length-1;
    panel.innerHTML=`<div class="bit-coach__header"><span class="bit-coach__avatar">${bitMarkHtml(s.pose)}</span><div class="bit-coach__name"><strong>Бит</strong><span>Твой проводник · ${index+1} из ${steps.length}</span></div><button type="button" class="bit-coach__close" data-coach-action="skip" aria-label="Закрыть подсказку"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div><div class="bit-coach__message" aria-live="polite"><h2 id="bit-coach-title">${s.title}</h2><p id="bit-coach-copy">${s.text}</p></div><div class="bit-coach__progress" aria-hidden="true">${routeSignalHtml(index+1,steps.length)}</div><div class="bit-coach__controls"><button type="button" class="bit-coach__skip" data-coach-action="skip">Пропустить</button>${index>0?'<button type="button" class="btn btn--ghost" data-coach-action="back" aria-label="Предыдущий шаг">←</button>':''}<button type="button" class="btn btn--primary" data-coach-action="next">${last?'Понятно':'Дальше →'}</button></div><button type="button" class="bit-coach__auto" data-coach-action="auto">${store.auto?'Не показывать автоматически':'Включить автоподсказки'}</button>`;
    host.hidden=false;updateLauncher();
    if(scroll&&!numberDialog){const target=getTarget();const rect=target?.getBoundingClientRect();if(rect&&(rect.top<80||rect.bottom>window.innerHeight-30))target.scrollIntoView({block:"center",inline:"nearest",behavior:"instant"});}
    position();schedule();if(focus)panel.querySelector('[data-coach-action="next"]')?.focus({preventScroll:true});
  }
  function show(next,manual=false,dialog=null){
    if(!next||(!manual&&(!store.auto||store.seen[next]||next==="not-found")))return;
    close(false);kind=next;index=0;numberDialog=dialog;opener=doc.activeElement;
    // Recording when offered avoids a barrage of repeated tours on navigation or reload.
    store.seen[next]=true;persist();
    if(dialog){host.classList.add("bit-coach-host--inline");panel.classList.add("bit-coach--inline");dialog.querySelector(".dialog__head")?.after(host);}
    draw(false,manual);
  }
  function page(route){
    const next=coachKind(route,root);if(next===current){schedule();return;}
    close(false);current=next;updateLauncher();if(!next)return;
    const intended=++ticket;requestAnimationFrame(()=>requestAnimationFrame(()=>{if(intended===ticket&&current===next&&!doc.querySelector("dialog[open]"))show(next);}));
  }
  function navigation(){++ticket;if(kind!=="numbers")close(false);}
  function numbers(dialog){
    if(!dialog?.open)return;
    if(kind&&kind!=="numbers")close(false);
    if(!dialog.querySelector("[data-bit-numbers-help]")){const b=doc.createElement("button");b.type="button";b.className="bit-coach__numbers-help btn btn--ghost";b.dataset.bitNumbersHelp="";b.textContent="? Как выбрать задание";b.addEventListener("click",()=>show("numbers",true,dialog));dialog.querySelector(".dialog__head").after(b);}
    dialog.addEventListener("close",()=>{if(kind==="numbers")close(false);},{once:true});show("numbers",false,dialog);
  }
  panel.addEventListener("click",event=>{const action=event.target.closest("[data-coach-action]")?.dataset.coachAction;if(!action||!kind)return;if(action==="skip")close();else if(action==="auto"){store.auto=!store.auto;persist();if(!store.auto)close();else draw(false,true);}else if(action==="back"){index=Math.max(0,index-1);draw(true,true);}else if(action==="next"){if(index+1===COACH_TOURS[kind].length)close();else{index++;draw(true,true);}}});
  doc.addEventListener("click",event=>{const b=event.target.closest("[data-bit-help]");if(b&&!b.disabled){++ticket;if(kind&&kind!=="numbers")close();else show(current,true);}});
  doc.addEventListener("keydown",event=>{if(event.key==="Escape"&&kind&&!doc.querySelector("dialog[open], #mobile-menu:not([hidden])")){event.preventDefault();close();}});
  window.addEventListener("resize",schedule);window.addEventListener("scroll",schedule,true);new MutationObserver(schedule).observe(root,{childList:true,subtree:true});
  updateLauncher();return { page,navigation,numbers };
}
