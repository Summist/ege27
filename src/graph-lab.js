import { bitMarkHtml } from "./mascot.js";
// Авторская модель из первого конспекта. Все представления используют один набор рёбер.
export const GRAPH = Object.freeze({A:[45,46],B:[45,166],C:[192,106],D:[330,106]});
export const EDGES = Object.freeze([["A","B",2],["A","C",7],["B","C",3],["C","D",4]]);
const vertices=Object.keys(GRAPH);
const pair=(a,b)=>[a,b].sort().join("");
export function edgeWeight(a,b) {return EDGES.find(([x,y])=>pair(x,y)===pair(a,b))?.[2]??0;}
export function pathWeight(path) {
  let total=0;
  for(let i=1;i<path.length;i++){const weight=edgeWeight(path[i-1],path[i]);if(!weight)return null;total+=weight;}
  return total;
}
const arrow='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>';
function graphSvg(interactive=true) {
  const edges=EDGES.map(([a,b,w],i)=>{
    const [x1,y1]=GRAPH[a],[x2,y2]=GRAPH[b],mx=(x1+x2)/2,my=(y1+y2)/2;
    return '<g class="lab-edge" data-edge="'+pair(a,b)+'"'+(interactive?' role="button" tabindex="0" aria-label="Ребро '+a+' — '+b+', вес '+w+'" aria-pressed="false"':'')+'><line class="lab-edge__hit" x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'"/><line class="lab-edge__line" x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'"/><circle class="lab-edge__badge" cx="'+mx+'" cy="'+my+'" r="13"/><text class="lab-edge__weight" x="'+mx+'" y="'+(my+4)+'">'+w+'</text></g>';
  }).join("");
  const nodes=vertices.map(v=>{const [x,y]=GRAPH[v];return '<g class="lab-node" data-node="'+v+'"><circle cx="'+x+'" cy="'+y+'" r="20"/><text x="'+x+'" y="'+(y+5)+'">'+v+'</text></g>';}).join("");
  return '<svg class="lab-svg" viewBox="0 0 375 212" '+(interactive?'role="group" aria-label="Интерактивная схема дорог"':'aria-hidden="true"')+'>'+edges+nodes+'</svg>';
}
export function graphLabHtml() {
  return '<figure class="guide-figure graph-lab" id="theory-lab" tabindex="-1" data-graph-lab><figcaption><div><h4>Схема превращается в таблицу</h4><p>Нажми на ребро или клетку. Посмотри, как связаны два представления одного графа.</p></div><div class="lab-segment" role="group" aria-label="Вид таблицы"><button type="button" data-lab-mode="binary" aria-pressed="true">0 / 1</button><button type="button" data-lab-mode="weight" aria-pressed="false">Веса</button></div></figcaption><div class="lab-layout"><div class="lab-field">'+graphSvg()+'<div class="lab-caption">Кружки — вершины, линии — рёбра, числа — длины дорог.</div></div><div class="lab-matrix"><table aria-label="Матрица смежности"><thead><tr><th scope="col">Из / в</th>'+vertices.map(v=>'<th scope="col">'+v+'</th>').join("")+'</tr></thead><tbody>'+vertices.map(a=>'<tr><th scope="row">'+a+'</th>'+vertices.map(b=>'<td><button type="button" data-cell="'+a+b+'" aria-pressed="false" aria-label="'+a+' — '+b+': '+(edgeWeight(a,b)?'есть ребро':'нет ребра')+'">'+(edgeWeight(a,b)?1:0)+'</button></td>').join("")+'</tr>').join("")+'</tbody></table><p>0 означает: прямой дороги нет.</p></div></div><div class="lab-result" role="status" aria-live="polite">Выбери любую связь, чтобы увидеть её в таблице.</div><div class="lab-routes"><span>Сравни пути до D</span><button type="button" data-lab-path="ACD" aria-pressed="false">A → C → D</button><button type="button" data-lab-path="ABCD" aria-pressed="false">A → B → C → D</button><button type="button" data-lab-reset>Сбросить</button></div></figure>';
}
export function bindGraphLab(root) {
  for(const lab of root.querySelectorAll("[data-graph-lab]")) {
    let mode="binary", activePairs=[], activeNodes=[], selectedCell="", path="";
    const result=lab.querySelector(".lab-result");
    const render=()=>{
      for(const e of lab.querySelectorAll("[data-edge]")) {const active=activePairs.includes(e.dataset.edge);e.classList.toggle("is-selected",active);e.setAttribute("aria-pressed",String(active));}
      for(const e of lab.querySelectorAll("[data-node]")) e.classList.toggle("is-selected",activeNodes.includes(e.dataset.node));
      for(const b of lab.querySelectorAll("[data-cell]")) {
        const [a,c]=b.dataset.cell,weight=edgeWeight(a,c),p=pair(a,c);
        b.textContent=mode==="binary"?String(Number(!!weight)):weight?String(weight):"—";
        b.setAttribute("aria-label",a+" — "+c+": "+(weight?(mode==="binary"?"есть ребро":weight+" км"):"нет ребра"));
        b.setAttribute("aria-pressed",String(activePairs.includes(p)||selectedCell===p));
      }
      for(const b of lab.querySelectorAll("[data-lab-mode]")) b.setAttribute("aria-pressed",String(b.dataset.labMode===mode));
      for(const b of lab.querySelectorAll("[data-lab-path]")) b.setAttribute("aria-pressed",String(b.dataset.labPath===path));
      lab.querySelector("table").setAttribute("aria-label",mode==="binary"?"Матрица смежности":"Таблица расстояний");
      lab.querySelector(".lab-matrix p").textContent=mode==="binary"?"0 означает: прямой дороги нет.":"Прочерк означает: прямой дороги нет.";
    };
    const select=(a,b)=>{const weight=edgeWeight(a,b);selectedCell=pair(a,b);activePairs=weight?[selectedCell]:[];activeNodes=[a,b];path="";result.textContent=weight?a+" и "+b+" — соседи. Вес ребра: "+weight+". Клетки "+a+b+" и "+b+a+" отображают одну дорогу.":a===b?"На диагонали нет ребра вершины с самой собой.":a+" и "+b+" не соединены напрямую.";render();};
    lab.addEventListener("click",event=>{
      const t=event.target.closest("[data-edge],[data-cell],[data-lab-mode],[data-lab-path],[data-lab-reset]");
      if(!t)return;
      if(t.dataset.edge||t.dataset.cell){select(...(t.dataset.edge||t.dataset.cell));return;}
      if(t.dataset.labMode){mode=t.dataset.labMode;render();return;}
      if(t.dataset.labPath){path=t.dataset.labPath;activeNodes=[...path];activePairs=activeNodes.slice(1).map((b,i)=>pair(activeNodes[i],b));selectedCell="";const weights=activeNodes.slice(1).map((b,i)=>edgeWeight(activeNodes[i],b));result.textContent=activeNodes.join(" → ")+": "+weights.join(" + ")+" = "+pathWeight(activeNodes)+(path==="ABCD"?" — короче, хотя рёбер больше.":".");render();return;}
      activePairs=[];activeNodes=[];selectedCell="";path="";result.textContent="Выбери любую связь, чтобы увидеть её в таблице.";render();
    });
    lab.addEventListener("keydown",event=>{const edge=event.target.closest("[data-edge]");if(edge&&["Enter"," "].includes(event.key)){event.preventDefault();select(...edge.dataset.edge);}});
  }
}
const TRACE = [
 {line:1,weight:"—",total:"0",text:"Создаём переменную total. В ней будет накапливаться длина пути."},
 {line:2,weight:"2",total:"0",text:"Цикл берёт первый вес: 2."},
 {line:3,weight:"2",total:"2",text:"Прибавляем 2: теперь total = 2."},
 {line:2,weight:"3",total:"2",text:"Следующее ребро весит 3."},
 {line:3,weight:"3",total:"5",text:"Прибавляем 3: total = 5."},
 {line:2,weight:"4",total:"5",text:"Последнее ребро весит 4."},
 {line:3,weight:"4",total:"9",text:"Прибавляем 4: total = 9."},
 {line:4,weight:"4",total:"9",text:"Цикл закончился, print выводит 9."}
];
export function traceLabHtml() {
 const code=["total = 0","for weight in [2, 3, 4]:","    total += weight","print(total)"];
 return '<section class="trace-lab" data-trace-lab aria-label="Пошаговое выполнение Python"><h4>Пройди код по строкам</h4><p>Посчитаем длину пути A → B → C → D. Это демонстрация выполнения конкретного примера.</p><div class="trace-layout"><pre class="trace-code"><code>'+code.map((line,i)=>'<span data-trace-line="'+(i+1)+'">'+(i+1)+'  '+line+'</span>').join("\n")+'</code></pre><div class="trace-state"><dl><div><dt>weight</dt><dd data-trace-weight>—</dd></div><div><dt>total</dt><dd data-trace-total>0</dd></div></dl><div class="trace-output" data-trace-output>Вывод: —</div></div></div><p data-trace-note role="status" aria-live="polite">'+TRACE[0].text+'</p><div class="trace-controls"><button type="button" data-trace-prev disabled>← Назад</button><span data-trace-count>1 / '+TRACE.length+'</span><button type="button" data-trace-next>Следующий шаг '+arrow+'</button><button type="button" data-trace-reset>Сначала</button></div></section>';
}
export function bindTraceLab(root){
 for(const lab of root.querySelectorAll("[data-trace-lab]")){
  let step=0;
  function paint(){const s=TRACE[step];for(const line of lab.querySelectorAll("[data-trace-line]"))line.classList.toggle("is-current",Number(line.dataset.traceLine)===s.line);lab.querySelector("[data-trace-weight]").textContent=s.weight;lab.querySelector("[data-trace-total]").textContent=s.total;lab.querySelector("[data-trace-output]").textContent="Вывод: "+(step===TRACE.length-1?"9":"—");lab.querySelector("[data-trace-note]").textContent=s.text;lab.querySelector("[data-trace-count]").textContent=(step+1)+" / "+TRACE.length;lab.querySelector("[data-trace-prev]").disabled=step===0;lab.querySelector("[data-trace-next]").disabled=step===TRACE.length-1;}
  lab.addEventListener("click",e=>{if(e.target.closest("[data-trace-prev]"))step=Math.max(0,step-1);else if(e.target.closest("[data-trace-next]"))step=Math.min(TRACE.length-1,step+1);else if(e.target.closest("[data-trace-reset]"))step=0;else return;paint();});paint();
 }
}
export function graphQuizHtml(){
 return '<section class="lab-quiz" data-graph-quiz aria-label="Проверка понимания"><h4>Проверь себя</h4><p>У вершины C три соседа. По какому из двух путей от A до D расстояние меньше?</p><div class="lab-quiz__options"><button type="button" data-answer="false" aria-pressed="false">A → C → D, два ребра</button><button type="button" data-answer="true" aria-pressed="false">A → B → C → D, три ребра</button></div><div class="bit-feedback"><span data-bit-reaction hidden></span><p role="status" data-quiz-feedback>Выбери маршрут.</p></div></section>';
}
export function bindGraphQuiz(root){for(const quiz of root.querySelectorAll("[data-graph-quiz]"))quiz.addEventListener("click",e=>{const b=e.target.closest("[data-answer]");if(!b)return;quiz.querySelectorAll("[data-answer]").forEach(x=>{x.classList.toggle("is-correct",x===b&&b.dataset.answer==="true");x.classList.toggle("is-wrong",x===b&&b.dataset.answer==="false");x.setAttribute("aria-pressed",String(x===b));});const reaction=quiz.querySelector("[data-bit-reaction]");reaction.innerHTML=bitMarkHtml(b.dataset.answer==="true"?"happy":"focus");reaction.hidden=false;quiz.querySelector("[data-quiz-feedback]").textContent=b.dataset.answer==="true"?"Верно! 2 + 3 + 4 = 9, это меньше 7 + 4 = 11.":"Не совсем. Сложи веса: 7 + 4 = 11. Попробуй второй путь.";});}
