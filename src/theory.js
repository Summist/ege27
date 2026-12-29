// Конспекты хранятся отдельно от банка практики и от разобранных примеров.
import { guideHash } from "./router.js";
import { codeBreakdownHtml } from "./code-breakdown.js";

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
function paragraphs(items) {
  return items.map(p => "<p>" + esc(p) + "</p>").join("");
}
function tableHtml(table, title) {
  if (!table) return "";
  return '<div class="gf-table-scroll" tabindex="0" role="region" aria-label="'+esc(title)+' — таблица"><table class="gf-table theory-table"><thead><tr>'+
    table.headers.map(h=>'<th scope="col">'+esc(h)+'</th>').join("")+'</tr></thead><tbody>'+
    table.rows.map(row=>'<tr>'+row.map((v,i)=>i===0?'<th scope="row">'+esc(v)+'</th>':'<td>'+esc(v)+'</td>').join("")+'</tr>').join("")+
    '</tbody></table></div>';
}
function graphBasics() {
  const points = {A:[56,47], B:[56,151], C:[230,99], D:[345,99]};
  const edges = [["A","B","2",40,99],["A","C","7",143,61],["B","C","3",143,143],["C","D","4",287,86]];
  const lines=edges.map(([a,b,w,tx,ty])=>'<line class="gf-line" x1="'+points[a][0]+'" y1="'+points[a][1]+'" x2="'+points[b][0]+'" y2="'+points[b][1]+'"/><text class="gf-label gf-weight" x="'+tx+'" y="'+ty+'">'+w+'</text>').join("");
  const nodes=Object.entries(points).map(([v,[x,y]])=>'<circle class="gf-dot'+(v==="C"?' gf-accent':'')+'" cx="'+x+'" cy="'+y+'" r="20"/><text class="gf-label" x="'+x+'" y="'+(y+5)+'">'+v+'</text>').join("");
  return '<figure class="guide-figure theory-figure"><figcaption>Четыре вершины и четыре взвешенных ребра</figcaption><svg class="gf-svg" viewBox="0 0 400 196" role="img" aria-label="A и B соединены ребром веса 2, A и C веса 7, B и C веса 3, C и D веса 4">'+lines+nodes+'</svg><p class="gf-note">C — развилка (три соседа); D — тупик (один сосед). Числа рядом с линиями — веса рёбер.</p></figure>';
}
const figures = {"graph-basics":graphBasics};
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

export function theoryTocHtml(theory) {
  return '<nav id="theory-toc" class="theory-toc" aria-label="Содержание главы" tabindex="-1"><h3>В этой главе</h3><ol>'+
    theory.sections.map((s,i)=>tocItem("theory-"+i,s.title)).join("")+
    tocItem("theory-methods","Способы решения на одном примере")+tocItem("theory-variants","Разборы разной сложности")+tocItem("theory-summary","Главное: памятка")+'</ol></nav>';
}
export function theorySectionsHtml(theory) {
  return '<div class="theory-chapter">'+theory.sections.map((s,i)=>'<section id="theory-'+i+'" class="theory-section" tabindex="-1"><h3>'+esc(s.title)+'</h3>'+
    paragraphs(s.paragraphs)+(s.figure && Object.hasOwn(figures,s.figure)?figures[s.figure]():"")+tableHtml(s.table,s.title)+
    codeBreakdownHtml(s)+
    (s.takeaway?'<p class="theory-takeaway"><strong>Запомни.</strong> '+esc(s.takeaway)+'</p>':"")+'</section>').join("")+'</div>';
}
export function theoryVariantsHtml(theory) {
  return '<section id="theory-variants" class="theory-section theory-variants" tabindex="-1"><h3>Разборы разной сложности</h3><p>Посмотри, как меняется ход решения, когда в условии появляются новые ограничения.</p>'+
    theory.variants.map((v,i)=>'<article class="theory-variant"><div class="theory-variant__level">'+esc(levels[v.level]||v.level)+'</div><h4>'+esc(v.title)+'</h4><p class="theory-variant__prompt">'+esc(v.prompt)+'</p><details class="theory-variant__solution"'+(i===0?' open':'')+'><summary>Пошаговое решение</summary><ol>'+v.explanation.map(e=>'<li>'+esc(e)+'</li>').join("")+'</ol><p class="theory-answer"><strong>Ответ: '+esc(v.answer)+'</strong></p></details></article>').join("")+'</section>';
}
export function theorySummaryHtml(theory) {
  return '<section id="theory-summary" class="theory-section theory-summary" tabindex="-1"><h3>Главное: памятка</h3><ul>'+theory.summary.map(s=>'<li>'+esc(s)+'</li>').join("")+'</ul></section>';
}
export function theoryIndexHtml(numbers) {
  const ranges = [[1,5,"Основы информатики"],[6,10,"Алгоритмы и данные"],[11,15,"Кодирование и логика"],[16,21,"Программирование и игры"],[22,27,"Алгоритмы обработки данных"]];
  return '<div class="guide-page theory-index"><header class="guide-top theory-index__head"><div><h1>Теория ЕГЭ по информатике</h1><p>Начни с понятных объяснений, изучи способы решения и разборы от простого к сложному. Выбери нужную главу — к практике можно перейти в конце.</p></div><span class="guide-count">27 глав</span></header>'+
    '<div class="guide-paper theory-index__paper"><div class="theory-index__search"><label for="theory-search">Найти главу по номеру или теме</label><input id="theory-search" type="search" placeholder="Например, граф или 13" autocomplete="off"></div><p class="theory-no-results" hidden>Ничего не найдено. Попробуй другое название или номер.</p>'+
    ranges.map(([a,b,title])=>'<section class="theory-index__group"><h2>'+esc(title)+'</h2><ol class="theory-index__list" start="'+a+'">'+numbers.filter(n=>n.number>=a&&n.number<=b).map(n=>'<li data-theory-item data-number="'+n.number+'" data-title="'+esc(n.title.toLocaleLowerCase("ru"))+'"><a href="'+guideHash(n.number)+'"><span class="theory-index__number">'+n.number+'</span><span class="theory-index__title">'+esc(n.title)+'</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></a></li>').join("")+'</ol></section>').join("")+
    '<footer class="theory-index__footer"><p>Уже разобрался с теорией? Собери собственный маршрут из практических заданий.</p><a class="btn btn--primary" href="#/route">К практике</a></footer></div></div>';
}
export function bindTheoryIndex(main) {
  main.querySelector("#theory-search")?.addEventListener("input", e=>{
    const term = e.target.value.trim().toLocaleLowerCase("ru");
    let count=0;
    for(const li of main.querySelectorAll("[data-theory-item]")) {
      const match = !term || (/^\d+$/.test(term)?Number(li.dataset.number)===Number(term):li.dataset.title.includes(term));
      li.hidden = !match; if(match) count++;
    }
    for(const group of main.querySelectorAll(".theory-index__group")) group.hidden = !group.querySelector("[data-theory-item]:not([hidden])");
    main.querySelector(".theory-no-results").hidden= count!==0;
  });
}
