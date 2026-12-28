/** Учебные иллюстрации соответствуют авторским примерам из data/guide. */
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const line = (x1,y1,x2,y2,kind="") => '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" class="gf-line '+kind+'"/>';
const label = (x,y,text,kind="") => '<text x="'+x+'" y="'+y+'" class="gf-label '+kind+'">'+esc(text)+'</text>';
const rect = (x,y,w,h,kind="") => '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="5" class="gf-rect '+kind+'"/>';
const dot = (x,y,r=5,kind="") => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" class="gf-dot '+kind+'"/>';
const svg = (title,w,h,body) => '<svg viewBox="0 0 '+w+' '+h+'" class="gf-svg" role="img" aria-label="'+esc(title)+'" xmlns="http://www.w3.org/2000/svg"><title>'+esc(title)+'</title>'+body+'</svg>';
const group = (title, items) => '<div class="gf-group"><p class="gf-subtitle">'+esc(title)+'</p>'+items+'</div>';
const flow = (items) => '<ol class="gf-flow">'+items.map(item => '<li><strong>'+esc(item[0])+'</strong>'+(item[1] ? '<small>'+esc(item[1])+'</small>':'')+'</li>').join("")+'</ol>';
const table = (heads, rows, highlight=[]) => '<div class="gf-table-scroll" tabindex="0"><table class="gf-table"><thead><tr>'+heads.map(h=>'<th scope="col">'+esc(h)+'</th>').join("")+'</tr></thead><tbody>'+rows.map((row,i)=>'<tr'+(highlight.includes(i)?' class="gf-highlight"':'')+'>'+row.map(v=>'<td>'+esc(v)+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>';
const cells = (values, chosen=[], marked=[]) => '<div class="gf-cells">'+values.map((v,i)=>'<span class="gf-cell'+(chosen.includes(i)?' gf-cell--chosen':'')+(marked.includes(i)?' gf-cell--marked':'')+'">'+esc(v)+'</span>').join("")+'</div>';
const graph = (nodes, edges, title) => {
  const pos = new Map(nodes.map(([name,x,y])=>[name,[x,y]]));
  return svg(title,320,174,edges.map(([a,b,w,kind])=>{
    const [x1,y1]=pos.get(a),[x2,y2]=pos.get(b);
    return line(x1,y1,x2,y2,kind)+(w ? label((x1+x2)/2,(y1+y2)/2-9,w,"gf-weight"):"");
  }).join("")+nodes.map(([name,x,y,kind])=>dot(x,y,16,kind)+label(x,y+5,name)).join(""));
};
function roadGraph() {
  const positions = [[82,38],[34,127],[130,127],[190,38],[278,38]];
  const nodes=names=>positions.map(([x,y],i)=>[names[i],x,y]);
  const a=graph(nodes("ABCDE"),[["A","B"],["A","C"],["B","C"],["A","D"],["D","E"]],"Схема дорог A–E");
  const b=graph(nodes("41532"),[["4","1",7,"gf-accent"],["4","5",12,"gf-accent"],["1","5",8],["4","3",9],["3","2",6]],"Граф с длинами дорог");
  return '<div class="gf-pair">'+group("Буквенная схема",a)+group("Числовая схема (км)",b)+'</div>';
}
function prefixTree() {
  const tree=[["ε",180,20],["0",90,65],["1",270,65],["00",45,118,"gf-muted"],["01",135,118],["10",225,118,"gf-positive"],["11",315,118,"gf-muted"],["010",102,172,"gf-muted"],["011",168,172,"gf-positive"]];
  const edges=[["ε","0"],["ε","1"],["0","00"],["0","01"],["1","10"],["1","11"],["01","010"],["01","011"]];
  const pos=new Map(tree.map(([v,x,y])=>[v,[x,y]]));
  return svg("Префиксное дерево: заняты 00, 11, 010; свободные 10 и 011",360,203,
    edges.map(([a,b])=>line(...pos.get(a),...pos.get(b))).join("")+tree.map(([v,x,y,k])=>dot(x,y,19,k)+label(x,y+5,v)).join("")+
    label(45,146,"A","gf-caption")+label(315,146,"B","gf-caption")+label(102,199,"C","gf-caption"));
}
function turtle() {
  const ox=73, oy=218,s=42, px=x=>ox+x*s, py=y=>oy-y*s;
  let body="";
  for(let x=0;x<=5;x++) body+=line(px(x),py(0),px(x),py(4),"gf-grid")+label(px(x),py(0)+22,x,"gf-caption");
  for(let y=0;y<=4;y++) body+=line(px(0),py(y),px(5),py(y),"gf-grid")+label(px(0)-15,py(y)+5,y,"gf-caption");
  body+='<rect x="'+px(0)+'" y="'+py(4)+'" width="'+5*s+'" height="'+4*s+'" class="gf-plot"/>';
  for(let x=1;x<5;x++)for(let y=1;y<4;y++)body+=dot(px(x),py(y),5,"gf-positive");
  body+=label(px(0),py(4)-12,"(0;4)","gf-caption")+label(px(5),py(4)-12,"(5;4)","gf-caption")+label(px(0)+s*2.5,26,"12 внутренних точек","gf-caption");
  return svg("Прямоугольник 5 на 4 с двенадцатью внутренними целочисленными точками",350,253,body);
}
function robot() {
  const grid=[[2,4,1],[7,3,6],[2,5,8]],s=64,ox=67,oy=25;
  const path=[[0,0],[1,0],[1,1],[2,1],[2,2]], picks=new Set(path.map(p=>p.join(",")));
  let body="";
  for(let r=0;r<3;r++)for(let c=0;c<3;c++)body+=rect(ox+c*s,oy+r*s,s-4,s-4,picks.has([r,c].join(","))?"gf-positive":"")+label(ox+c*s+30,oy+r*s+36,grid[r][c]);
  body+=line(ox+2*s-2,oy+s+1,ox+2*s-2,oy+2*s-5,"gf-danger gf-wall");
  body+=label(ox+150,oy+s+32,"","gf-caption")+label(ox+30,oy-5,"старт","gf-caption")+label(ox+2*s+30,oy+3*s+14,"финиш","gf-caption");
  return svg("Поле робота, запрещённый переход между 3 и 6; выделен маршрут 2, 7, 3, 5, 8",326,248,body);
}
function intervals() {
  const x=n=>24+(n-7)*17;
  const body=line(x(7),112,x(25),112)+Array.from({length:19},(_,i)=>line(x(i+7),109,x(i+7),117,"gf-grid")+label(x(i+7),132,i+7,"gf-small")).join("")+
    line(x(8),28,x(17),28,"gf-accent gf-thick")+dot(x(8),28,4,"gf-accent")+dot(x(17),28,4,"gf-accent")+label(x(12.5),17,"P","gf-caption")+
    line(x(13),60,x(24),60,"gf-secondary gf-thick")+dot(x(13),60,4,"gf-secondary")+dot(x(24),60,4,"gf-secondary")+label(x(18.5),49,"Q","gf-caption")+
    line(x(8),92,x(12),92,"gf-positive gf-thick")+dot(x(8),92,4,"gf-positive")+dot(x(12),92,4,"gf-positive")+label(x(10),81,"A = [8;12]","gf-caption");
  return svg("Отрезки P от 8 до 17, Q от 13 до 24, A от 8 до 12",354,147,body);
}
function gantt() {
  const jobs=[["A",0,3],["B",0,5],["C",3,7],["D",5,7],["E",7,10]], x=t=>42+t*27;
  let b="";
  for(let i=0;i<=10;i++)b+=line(x(i),20,x(i),174,"gf-grid")+label(x(i),192,i,"gf-caption");
  jobs.forEach(([n,start,end],i)=>{const y=23+i*30;b+=label(17,y+18,n)+rect(x(start),y,(end-start)*27,23,["B","D","E"].includes(n)?"gf-positive":"gf-accent")+label((x(start)+x(end))/2,y+16,end-start+" мс","gf-small");});
  return svg("Параллельное выполнение A 0–3, B 0–5, C 3–7, D 5–7, E 7–10",335,205,b);
}
function cluster() {
  const pts=[[1,1],[2,1],[5,1],[11,4],[12,4],[15,4]],px=x=>37+x*19,py=y=>145-y*25;
  let b=line(px(0),py(0),px(16),py(0))+line(px(0),py(0),px(0),py(5));
  for(let i=0;i<=16;i+=2)b+=line(px(i),py(0),px(i),py(5),"gf-grid")+label(px(i),py(0)+18,i,"gf-small");
  for(let i=1;i<=5;i++)b+=line(px(0),py(i),px(16),py(i),"gf-grid")+label(px(0)-15,py(i)+4,i,"gf-small");
  for(let i=0;i<pts.length;i++)for(let j=i+1;j<pts.length;j++){let [a,b0]=pts[i],[c,d]=pts[j];if(Math.hypot(a-c,b0-d)<=4)b+=line(px(a),py(b0),px(c),py(d),i<3?"gf-accent":"gf-positive");}
  pts.forEach(([x,y],i)=>{b+=dot(px(x),py(y),6,i===1||i===4?"gf-medoid":i<3?"gf-accent":"gf-positive");b+=label(px(x),py(y)+(i===1||i===4?21:-12),x+";"+y,"gf-small");});
  b+=label(px(2),py(1)-29,"Медоид 1","gf-caption")+label(px(12),py(4)-24,"Медоид 2","gf-caption");
  return svg("Два кластера, медоиды (2;1) и (12;4)",365,175,b);
}
function diagram(number) {
  switch(number) {
    case 1:return ["Сопоставление графов",roadGraph(),"Выделены искомые дороги 4–1 и 4–5: 7 + 12 = 19."];
    case 2:return ["Таблица истинности",table(["y","z","x","F"],[[0,0,0,0],[1,0,0,0],[1,0,1,0]],[0,1,2]),"Столбец z всегда нулевой; порядок y, z, x."];
    case 3:return ["Связь таблиц и отбор записей",flow([["Товары","11, 12 — чай"],["Движение","соединение по кодам"],["Магазины","101, 103 — Север"]])+table(["День","Товар","Магазин","Операция","Штук"],[[3,11,101,"Продажа",18],[4,12,103,"Продажа",7],[5,12,101,"Приёмка",8],[6,11,102,"Продажа",10],[7,13,103,"Продажа",3],[9,11,101,"Продажа",11]],[0,1]),"Зелёные строки — продажи нужной группы и района за 3–7 число."];
    case 4:return ["Двоичное дерево Фано",prefixTree(),"Зелёные листья 10 и 011 свободны. 2 + 3 = 5 бит."];
    case 5:return ["Дописать два разряда",group("N = 14 (чётное)",cells("111001".split(""),[4,5]))+group("N = 15 (нечётное)",cells("111110".split(""),[4,5])),"111001₂ = 57 — не подходит при R > 57; 111110₂ = 62 — подходит."];
    case 6:return ["Траектория Черепашки",turtle(),"Граница не входит в ответ: 4 столбца × 3 ряда = 12 точек."];
    case 7:return ["Пиксель, глубина и объём",flow([["320 × 128","40 960 пикселей"],["16 цветов","4 бита на пиксель"],["163 840 бит","20 480 байт"],["20 КиБ","делим на 1024"]]),"Каждому пикселю соответствует один четырёхбитный код."];
    case 8:return ["Три позиции буквы А",['А???','?А??','??А?'].map(p=>cells([...p],[p.indexOf('А')])).join(""),"Каждый знак ? независимо принимает Б, В или Г. Три случая по 27."];
    case 9:return ["Электронная таблица",table(["A","B","C","max−min","Медиана","Условие"],[[2,3,4,2,3,"нет"],[1,2,5,4,2,"да"],[7,2,4,5,4,"да"],[3,3,6,3,3,"нет"],[8,1,2,7,2,"да"]],[1,2,4]),"Три строки проходят строгую проверку."];
    case 10:return ["Поиск точного слова",'<p class="gf-sample-text">Ветер стих. <mark>ветер</mark>, ветеран и ветерок. <mark>ветер</mark>? Ветерок. <mark>ветер</mark>.</p>',"Учитываем регистр и границы слова: выделены три совпадения."];
    case 11:return ["Бюджет хранения",flow([["75 символов","7 бит на символ"],["640 байт","40 идентификаторов"],["16 байт на ID","128 бит"],["18 символов","126 бит"]]),"19 символов требуют 133 бита, это уже 17 байт."];
    case 12:return ["Лента машины Тьюринга",group("До прохода · состояние E",cells(["□",..."1011011","□"],[1]))+group("После прохода · состояние O",cells(["□",..."10110111","□"],[8])),"Пять единиц переключают состояние нечётное число раз; в пустую ячейку записана 1."];
    case 13:return ["Последний октет /28",group("Адрес 77",cells("01001101".split(""),[0,1,2,3]))+group("Граница сети 64",cells("01000000".split(""),[0,1,2,3]))+group("Граница 79",cells("01001111".split(""),[0,1,2,3])),"Префикс 0100 неизменен: нужна ещё пара единиц среди четырёх свободных битов."];
    case 14:return ["Разрядная запись в системе 5",group("5⁸ − 5³",cells("44444000".split(""),[0,1,2,3,4]))+group("Прибавляем 201₅",cells("44444201".split(""),[0,1,2,3,4])),"Пять старших разрядов — четвёрки."];
    case 15:return ["Отрезки на числовой прямой",intervals(),"Проблемные целые числа 8, 9, 10, 11, 12. Длина покрывающего отрезка — 4."];
    case 16:return ["Раскрытие рекурсии",flow([["F(9)","9 × F(8)"],["F(8)","8 × F(7)"],["F(7)","7 × F(6)"],["Сокращение","9 × 8 × 7 = 504"]]),"Общий множитель F(6) не нужно вычислять."];
    case 17:return ["Соседние пары",cells(["−7",6,9,"−2",8,5,"−11",4],[2,3,4])+table(["Пара","Сумма","Подходит"],[["9, −2",7,"да"],["−2, 8",6,"да"]],[0,1]),"Подходящие пары пересекаются: число −2 участвует дважды."];
    case 18:return ["Поле робота и маршрут",robot(),"Выделенный путь даёт 25. Красная стенка запрещает переход 3 → 6."];
    case 19:return ["Все первые ходы Пети",table(["S","Ход Пети","Ход Вани"],[[9,10,20],[9,12,24],[9,18,36]],[0,1,2]),"После любого хода из 9 Ваня удваивает и выигрывает."];
    case 20:return ["Стратегия из двух куч",flow([["(3,3) или (3,5)","старт"],["(3,6)","выбор Пети"]])+table(["Ответ Вани","Петя удваивает 2-ю","Сумма"],[["(4,6)","(4,12)",16],["(3,7)","(3,14)",17],["(6,6)","(6,12)",18],["(3,12)","(3,24)",27]],[0,1,2,3]),"Каждый ответ Вани допускает немедленную победу Пети."];
    case 21:return ["Две ветви стратегии Коли",group("Маша +1",flow([["7","начало"],["8","Маша"],["9","Коля"],["10 или 18","Маша"],["20 или 36","Коля выиграл"]]))+group("Маша ×2",flow([["7","начало"],["14","Маша"],["28","Коля выиграл"]])),"Коля гарантированно выигрывает первым либо вторым своим ходом."];
    case 22:return ["Диаграмма Ганта",gantt(),"Критический путь B → D → E занимает 5 + 2 + 3 = 10 мс."];
    case 23:return ["Обязательная и запрещённая вершины",flow([["3","старт"],["8","11 способов до вершины"],["14","4 способа без 11"]])+table(["x",8,9,10,11,12,13,14],[["Способы",1,1,2,0,2,2,4]]),"11 × 4 = 44. В запрещённой вершине 11 число способов равно нулю."];
    case 24:return ["Скользящее окно",cells([... "BCABCCABCABBCAC"],Array.from({length:10},(_,i)=>i+3),[2,6,9,13]),"Зелёное окно от индекса 3 до 12 включительно содержит две A."];
    case 25:return ["Маска 1?6",cells(["1","?","6"],[1])+table(["Число","Разложение","Делителей"],[[126,"2 · 3² · 7",12],[156,"2² · 3 · 13",12],[186,"2 · 3 · 31",8]]),"Проверяем числа, которые соответствуют маске и делятся на 6."];
    case 26:return ["Заполнение диска",'<div class="gf-capacity" aria-label="3, 5 и 9 ГБ, всего 17"><span style="flex:3">3</span><span style="flex:5">5</span><span style="flex:9">9</span></div>'+cells([3,5,6,8,9,12],[0,1,4]),"Три архива занимают ровно 17 ГБ. Четыре наименьших уже занимают 22 ГБ."];
    case 27:return ["Точки и медоиды кластеров",cluster(),"Средние координаты медоидов: (7; 2,5), после умножения — 70000 и 25000."];
    default:return null;
  }
}
export function guideFigureHtml(number) {
  const data=diagram(number);
  if(!data)return "";
  return '<figure class="guide-figure" data-guide-figure="'+number+'"><figcaption>'+esc(data[0])+'</figcaption><div class="gf-content">'+data[1]+'</div><p class="gf-note">'+esc(data[2])+'</p></figure>';
}
