// Конспекты хранятся отдельно от банка практики и от разобранных примеров.
import { keyIdeaIcon } from "./route-signal.js";
import { guideHash } from "./router.js";
import { codeBreakdownHtml } from "./code-breakdown.js";
import { emptyLearning, chapterStatus, completedCount } from "./learning.js";
import { mascotHtml, learningLoopHtml, reactBit } from "./mascot.js";
import { conceptLabHtml } from "./concept-lab.js";
import { graphLabHtml, traceLabHtml, graphQuizHtml } from "./graph-lab.js";

export const THEORY_FILES = Object.freeze(["01", "02-05", "06-10", "11-15", "16-20", "21-24", "25-27"]);
const groups = [[1,1],[2,5],[6,10],[11,15],[16,20],[21,24],[25,27]];
const cache = new Map();

export function theoryFile(number) {
  const idx = groups.findIndex(([a,b]) => Number.isInteger(number) && number >= a && number <= b);
  if (idx === -1) throw new RangeError("Номер задания должен быть от 1 до 27.");
  return "./data/theory/" + THEORY_FILES[idx] + ".json";
}
export async function loadTheory(number) {
  const url = theoryFile(number);
  if (!cache.has(url)) {
    const pending = fetch(url, {cache:"no-store"}).then(response => {
      if (!response.ok) throw new Error("Не удалось загрузить конспект.");
      return response.json();
    }).then(data => {
      if (!Array.isArray(data)) throw new Error("Данные конспекта повреждены.");
      return data;
    }).catch(error => {
      cache.delete(url);
      throw error;
    });
    cache.set(url, pending);
  }
  const theory = (await cache.get(url)).find(item => item.number === number);
  if (!theory || !Array.isArray(theory.sections) || !Array.isArray(theory.variants)) throw new Error("Конспект не найден.");
  return theory;
}
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
// Подсвечиваем только проверенные термины в определениях, не произвольное совпадение слова.
const definitionTerms = {
 "1": [
  "Граф",
  "Степень вершины",
  "Путь",
  "Длина пути в невзвешенном графе"
 ],
 "2": [
  "Логическое высказывание"
 ],
 "3": [
  "Первичный ключ",
  "Фильтр",
  "Среднее арифметическое"
 ],
 "4": [
  "Бит",
  "Префикс",
  "Дерево"
 ],
 "5": [
  "Число",
  "Основание"
 ],
 "6": [
  "Поднять перо",
  "Площадь",
  "Строго внутри"
 ],
 "7": [
  "Бит",
  "Палитра",
  "Звук"
 ],
 "8": [
  "Алфавит",
  "Слово",
  "Факториал"
 ],
 "9": [
  "Минимум",
  "Медиана",
  "Частота"
 ],
 "10": [
  "Вхождение",
  "Подстрока",
  "Граница слова",
  "Словоформа"
 ],
 "11": [
  "Бит",
  "Байт",
  "Алфавит"
 ],
 "12": [
  "Состояние",
  "Кортеж"
 ],
 "13": [
  "Маска обычной подсети",
  "Диапазон последнего октета"
 ],
 "14": [
  "Система счисления",
  "Основание p",
  "Разряд"
 ],
 "15": [
  "Высказывание",
  "Объединение P∪Q",
  "НОД двух чисел",
  "НОК"
 ],
 "16": [
  "Функция",
  "База рекурсии",
  "Рекурсивный переход",
  "Список в Python"
 ],
 "17": [
  "Последовательность"
 ],
 "18": [
  "Максимум",
  "Динамическое программирование"
 ],
 "19": [
  "Состояние игры (позиция)",
  "Выигрышная стратегия",
  "Кванторы"
 ],
 "20": [
  "Стратегия",
  "В1",
  "П1",
  "В2"
 ],
 "21": [
  "Состояние игры",
  "Ход",
  "Стратегия",
  "Дерево игры",
  "Корень дерева"
 ],
 "22": [
  "Длительность",
  "Граф",
  "Путь",
  "Критический путь"
 ],
 "23": [
  "Исполнитель",
  "Программа исполнителя",
  "Маршрут"
 ],
 "24": [
  "Строка",
  "Индекс",
  "Подстрока",
  "Окно"
 ],
 "25": [
  "Числовой диапазон",
  "Маска",
  "Делитель числа n",
  "Простое число"
 ],
 "26": [
  "Подпоследовательность",
  "Интервал",
  "Динамическое программирование"
 ],
 "27": [
  "Декартова система координат",
  "Кластер",
  "Связная компонента",
  "Среднее арифметическое нескольких чисел"
 ]
};
export function definitionHtml(text,number){
  const terms=new Set(definitionTerms[number]||[]);
  let out="",offset=0;
  const value=String(text??"");
  for(const match of value.matchAll(/(?:^|[.!?] )([А-ЯЁA-Z][^.!?—:;,]{1,39})(?= — )/g)){
    if(!terms.has(match[1]))continue;
    const start=match.index+match[0].length-match[1].length,end=start+match[1].length;
    out+=esc(value.slice(offset,start))+'<strong class="theory-definition">'+esc(match[1])+'</strong>';offset=end;
  }
  return out+esc(value.slice(offset));
}
function paragraphs(items,number) {
  return items.map(p => "<p>" + definitionHtml(p,number) + "</p>").join("");
}
function tableHtml(table, title) {
  if (!table) return "";
  return '<div class="gf-table-scroll" tabindex="0" role="region" aria-label="'+esc(title)+' — таблица"><table class="gf-table theory-table"><thead><tr>'+
    table.headers.map(h=>'<th scope="col">'+esc(h)+'</th>').join("")+'</tr></thead><tbody>'+
    table.rows.map(row=>'<tr>'+row.map((v,i)=>i===0?'<th scope="row">'+esc(v)+'</th>':'<td>'+esc(v)+'</td>').join("")+'</tr>').join("")+
    '</tbody></table></div>';
}
const figures = {"graph-basics":graphLabHtml};
const levels = {basic:"Простой",medium:"Средний",advanced:"Сложный"};
function tocItem(id,title) {
  return '<li><button type="button" class="theory-toc__link" data-guide-section="'+esc(id)+'">'+esc(title)+'</button></li>';
}
export function theoryPythonStartHtml() {
  return '<details class="python-start"><summary>Впервые видишь Python? Начни здесь</summary><div class="python-start__body">'+
    '<p>Python — язык команд для компьютера. Ты записываешь команды в текстовый файл, запускаешь их и смотришь результат. Вот минимальные правила, с которыми проще читать листинги в любой главе.</p>'+
    '<dl><dt>Как запустить пример</dt><dd>Если установлен Python, открой IDLE (редактор из комплекта Python), создай файл через File → New File, вставь код, сохрани с расширением <code>.py</code> и нажми F5. Или в терминале выполни <code>python имя_файла.py</code> (в Windows можно <code>py имя_файла.py</code>). Если в примере указан файл с данными, он должен лежать в доступной программе папке.</dd>'+
    '<dt>Переменные и вывод</dt><dd><code>x = 7</code> значит «запомни число 7 под именем x». <code>print(x + 12)</code> выводит 19. <code>=</code> присваивает значение, <code>==</code> проверяет, равны ли два значения. Кавычки обозначают текст, например <code>"7"</code> — это не число 7.</dd>'+
    '<dt>Условия, циклы и отступы</dt><dd><code>if</code> означает «если условие верно», <code>else</code> — «иначе». <code>for</code> повторяет команду для каждого элемента, <code>while</code> — пока выполняется условие. Двоеточие начинает группу команд, а отступ слева показывает, какие строки относятся к этой группе. Не убирай отступы при копировании.</dd>'+
    '<dt>Порядок и индексы</dt><dd>Команды обычно выполняются сверху вниз. Нумерация элементов списка и символов строки начинается с нуля: в <code>"ABC"</code> по индексу 0 находится A. <code>range(1, 4)</code> даёт 1, 2, 3 — правая граница 4 не включается.</dd>'+
    '<dt>Функции, комментарии и результат</dt><dd>Функция — команда с именем, которой можно передать данные в скобках. <code>len("ABC")</code> возвращает 3. После <code>#</code> начинается комментарий: его читает человек, а Python не выполняет. В листингах ниже отдельно указано, что именно делает каждая строка или группа строк. Если следующий фрагмент использует переменные из предыдущего, выполняй их подряд в одном файле. Самостоятельный фрагмент, где исходные данные уже записаны, можно запускать отдельно.</dd></dl>'+
    '</div></details>';
}

export function theoryTocHtml(theory, lab=null) {
  return '<nav id="theory-toc" class="theory-toc" aria-label="Содержание главы" tabindex="-1"><h3>В этой главе</h3><ol>'+
    theory.sections.map((s,i)=>tocItem("theory-"+i,s.title)+((lab&&i===1)||(theory.number===1&&i===0)?tocItem("theory-lab","Интерактивная лаборатория"):"")).join("")+
    tocItem("theory-methods","Способы решения на одном примере")+tocItem("theory-variants","Разборы разной сложности")+tocItem("theory-summary","Главное: памятка")+'</ol></nav>';
}
export function theorySectionsHtml(theory, lab=null) {
  return '<div class="theory-chapter">'+theory.sections.map((s,i)=>'<section id="theory-'+i+'" class="theory-section" tabindex="-1"><h3>'+esc(s.title)+'</h3>'+
    (s.figure && Object.hasOwn(figures,s.figure)?paragraphs(s.paragraphs.slice(0,1),theory.number)+figures[s.figure]()+paragraphs(s.paragraphs.slice(1),theory.number):paragraphs(s.paragraphs,theory.number))+tableHtml(s.table,s.title)+
    codeBreakdownHtml(s)+(theory.number===1&&s.id==="path"?traceLabHtml()+graphQuizHtml():"")+(lab&&i===1?conceptLabHtml(lab):"")+
    (s.takeaway?'<p class="theory-takeaway"><strong class="key-idea-label">'+keyIdeaIcon+'Запомни</strong><span>'+esc(s.takeaway)+'</span></p>':"")+
    '<div class="section-actions"><button type="button" class="section-complete" data-complete-section="'+i+'" aria-pressed="false"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 4 4 10-10"/></svg><span>Отметить изученным</span></button><button type="button" class="section-next" data-guide-section="'+(i<theory.sections.length-1?"theory-"+(i+1):"theory-methods")+'">'+(i<theory.sections.length-1?"Дальше":"К способам решения")+' <span aria-hidden="true">→</span></button></div></section>' ).join("")+'</div>';
}
export function theoryVariantsHtml(theory) {
  return '<section id="theory-variants" class="theory-section theory-variants" tabindex="-1"><h3>Разборы разной сложности</h3><p>Посмотри, как меняется ход решения, когда в условии появляются новые ограничения.</p>'+
    theory.variants.map((v,i)=>'<article class="theory-variant"><div class="theory-variant__level">'+esc(levels[v.level]||v.level)+'</div><h4>'+esc(v.title)+'</h4><p class="theory-variant__prompt">'+esc(v.prompt)+'</p><details class="theory-variant__solution"'+(i===0?' open':'')+'><summary>Пошаговое решение</summary><ol>'+v.explanation.map(e=>'<li>'+esc(e)+'</li>').join("")+'</ol><p class="theory-answer"><strong>Ответ: '+esc(v.answer)+'</strong></p></details></article>').join("")+'</section>';
}
export function theorySummaryHtml(theory) {
  return '<section id="theory-summary" class="theory-section theory-summary" tabindex="-1"><h3 class="key-idea-label">'+keyIdeaIcon+'Главное: памятка</h3><ul>'+theory.summary.map(s=>'<li>'+esc(s)+'</li>').join("")+'</ul></section>';
}
const ranges = [[1,5,"Основы информатики"],[6,10,"Алгоритмы и данные"],[11,15,"Кодирование и логика"],[16,21,"Программирование и игры"],[22,27,"Алгоритмы обработки данных"]];
const chevron='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
const statusText={new:"Не начато",started:"В процессе",complete:"Изучено"};
export function theoryIndexHtml(numbers, learning=emptyLearning()) {
 const count=completedCount(learning);
 const resume=numbers.find(n=>n.number===learning.last)||numbers[0];
 const chapter=learning.chapters[resume?.number];
 const dest=guideHash(resume?.number||1)+(chapter?'?section=theory-'+chapter.current:'');
 return '<div class="guide-page theory-index study-home"><header class="study-home__heading"><div><h1>Теория ЕГЭ по информатике</h1><p>27 глав. От первых понятий до уверенного решения задач.</p></div><a class="study-practice-link" href="#/route">К практике '+chevron+'</a></header>'+
 '<section class="study-hero"><div class="study-hero__content"><div class="study-hero__status"><span class="study-hero__dot"></span>'+ (chapter?"Твой следующий шаг":"Начни с основ")+'</div><h2>'+esc(resume?.title||"Графы")+'</h2><p>'+(chapter?'Вернись к последнему разделу и продолжай в своём темпе.':'Разберись в базовых понятиях, посмотри на примеры и попробуй сам.')+'</p><a class="study-hero__cta" href="'+dest+'">'+(chapter?"Продолжить изучение":"Начать изучение")+' <span aria-hidden="true">→</span></a></div><div class="study-hero__visual bit-hero">'+'<div class="study-hero__route-art">'+learningLoopHtml()+'</div>'+mascotHtml("guide")+'</div><div class="study-hero__progress"><div><strong>'+count+' из 27 глав изучено</strong><span>Теория</span></div><div class="study-progress-strip" role="progressbar" aria-label="Изученные главы" aria-valuemin="0" aria-valuemax="27" aria-valuenow="'+count+'">'+numbers.map(n=>'<i class="'+chapterStatus(learning.chapters[n.number])+'"></i>').join("")+'</div></div></section>'+
 '<div class="guide-paper theory-index__paper"><div class="study-catalog-head"><div><h2>Все главы</h2><p>Выбери тему или найди нужный номер.</p></div><span class="study-catalog-count">27 глав</span></div><div class="study-catalog-tools"><div class="theory-index__search"><label for="theory-search" class="sr-only">Найти главу по номеру или теме</label><input id="theory-search" type="search" placeholder="Например, граф или 13" autocomplete="off"></div><div class="study-filters" role="group" aria-label="Статус изучения"><button type="button" data-study-filter="all" aria-pressed="true">Все</button><button type="button" data-study-filter="started" aria-pressed="false">В процессе</button><button type="button" data-study-filter="complete" aria-pressed="false">Изучено</button></div></div><div class="theory-no-results bit-empty" hidden><div class="bit-empty__art">' + mascotHtml("search") + '</div><div class="bit-empty__copy"><div aria-live="polite"><h3 data-empty-title>Бит обыскал весь учебник...</h3><p data-empty-text>Но такой главы не нашёл. Попробуй другое название или номер.</p></div><button class="btn btn--primary" type="button" data-reset-theory>Показать все главы</button></div></div>'+
 ranges.map(([a,b,title],group)=>'<section class="theory-index__group"><h2><span class="study-group-index">'+String(group+1).padStart(2,"0")+'</span>'+esc(title)+'</h2><ol class="theory-index__list" start="'+a+'">'+numbers.filter(n=>n.number>=a&&n.number<=b).map(n=>{const c=learning.chapters[n.number],status=chapterStatus(c);return '<li data-theory-item data-number="'+n.number+'" data-title="'+esc(n.title.toLocaleLowerCase("ru"))+'" data-status="'+status+'"><a href="'+guideHash(n.number)+'"><span class="theory-index__number">'+n.number+'</span><span class="theory-index__title">'+esc(n.title)+'</span><span class="study-row-status '+status+'">'+(c?c.done.length+'/'+c.total:statusText[status])+'</span>'+chevron+'</a></li>';}).join("")+'</ol></section>').join("")+
 '<footer class="theory-index__footer"><p>Уже разобрался с теорией? Собери собственный маршрут из практических заданий.</p><a class="btn btn--primary" href="#/route">К практике</a></footer></div></div>';
}
export function bindTheoryIndex(main) {
 let filter="all";
 const search=main.querySelector("#theory-search");
 function update(){
  const term=search.value.trim().toLocaleLowerCase("ru");let count=0;
  for(const li of main.querySelectorAll("[data-theory-item]")) {
   const match=(!term||(/^\d+$/.test(term)?Number(li.dataset.number)===Number(term):li.dataset.title.includes(term)))&&(filter==="all"||li.dataset.status===filter);
   li.hidden=!match;if(match)count++;
  }
  for(const group of main.querySelectorAll(".theory-index__group")) group.hidden=!group.querySelector("[data-theory-item]:not([hidden])");
  const empty=main.querySelector(".theory-no-results");
  empty.hidden=count!==0;
  if(count===0)reactBit(empty.querySelector(".bit-mascot"),!term&&filter==="complete"?"happy":!term&&filter==="started"?"curious":"search");
  if(count===0) {
    const title=empty.querySelector("[data-empty-title]"),text=empty.querySelector("[data-empty-text]");
    if(!term&&filter==="complete"){title.textContent="Бит приготовил галочки!";text.textContent="Изученных глав пока нет. Отметь разделы первой главы — здесь появится твой результат.";}
    else if(!term&&filter==="started"){title.textContent="Ждём первое приключение";text.textContent="Пока нет глав в процессе. Выбери любую тему — Бит подскажет, с чего начать.";}
    else {title.textContent="Бит обыскал весь учебник…";text.textContent="Даже лупа не помогла. Попробуй другое название, номер или статус.";}
  }
  main.querySelector(".study-catalog-count").textContent=count+" из 27";
 }
 search?.addEventListener("input",update);
 main.querySelector("[data-reset-theory]")?.addEventListener("click",()=>{filter="all";search.value="";main.querySelectorAll("[data-study-filter]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.studyFilter==="all")));update();search.focus({preventScroll:true});});
 for(const button of main.querySelectorAll("[data-study-filter]"))button.addEventListener("click",()=>{filter=button.dataset.studyFilter;main.querySelectorAll("[data-study-filter]").forEach(b=>b.setAttribute("aria-pressed",String(b===button)));update();});
}
