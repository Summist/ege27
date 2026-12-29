// Авторские мини-лаборатории. Данные и результаты получаются из единых правил,
// чтобы интерактивный эксперимент не расходился с условием задачи.
const cell = (value, tone = "active") => ({value:String(value),tone});
const token = (label,value,tone) => ({label,value:String(value),...(tone?{tone}:{})});
const table = (title,headers,rows) => ({kind:"table",title,headers,rows});
const tokens = (title,items) => ({kind:"tokens",title,items});
const moves = s => [s+1,s*2];
function classify(s,target) {
  if(s>=target) return "Финиш";
  if(moves(s).some(t=>t>=target)) return "В1";
  if(moves(s).every(t=>classifyW1(t,target))) return "П1";
  if(moves(s).some(t=>isL1(t,target))) return "В2";
  return "Другая";
}
function classifyW1(s,target){return s<target && moves(s).some(t=>t>=target);}
function isL1(s,target){return s<target && !classifyW1(s,target) && moves(s).every(t=>classifyW1(t,target));}
function winningFirst(s,target) {
  return moves(s).find(t=>t>=target);
}
function branches20(start,first) {
  const target=22, state=classify(first,target);
  const rows=moves(first).map((reply,i)=>{
    const petya=winningFirst(reply,target);
    return [i?"×2":"+1",String(reply),reply>=target?cell("Ваня победил","bad"):petya===undefined?cell("Нельзя выиграть","bad"):cell("Петя → "+petya,"good")];
  });
  const ok=state==="П1";
  return {
    label:start+" → "+first,
    explanation:ok?"Петя попадает в П1. Оба ответа Вани оставляют Пете немедленную победу. Стратегия доказана.":"Из 18 Ваня может удвоить кучу до 36 и закончить игру. Первый ход не гарантирует победу Пети.",
    panels:[
      tokens("Первый ход Пети",[
        token("Старт",start),token("Куча после хода",first,"active"),token("Позиция Вани",state,ok?"good":"bad")
      ]),
      table("Все ответы Вани",["Ход Вани","Камней","Итог следующего хода"],rows)
    ]
  };
}
function branches21(start) {
  const target=12;
  const outcomes=moves(start).map((p,i)=>{
    const type=classify(p,target);
    const good=type==="В1"||type==="В2";
    return [i?"×2":"+1",String(p),cell(type,good?"good":"bad"),
      type==="В1"?"Ваня → "+winningFirst(p,target):type==="В2"?"Ваня → "+moves(p).find(q=>isL1(q,target)):"Не гарантирует победу за два"];
  });
  const hasW2=outcomes.some(r=>r[2].value==="В2");
  const allWin=outcomes.every(r=>["В1","В2"].includes(r[2].value));
  return {
    label:"S = "+start,
    explanation:allWin&&hasW2
      ?"Подходит: ни один ход Пети не спасает его. В одной ветви Ваня выигрывает сразу, в другой — вторым собственным ходом."
      :allWin?"Не подходит: в обеих ветвях Ваня выигрывает уже первым ходом. Нет ветви, где ему нужен второй ход."
      :"Не подходит: хотя один ответ Пети отдаёт Ване В2, другой оставляет позицию, где победа не гарантирована за два хода.",
    panels:[
      table("Все возможные первые ходы Пети",["Ход","Камней","Класс Вани","Первый ход Вани"],outcomes),
      ...(start===3?[
        table("Продолжение ветви 3 → 4 (В2 для Вани)",["Ваня","Ответ Пети","Второй ход Вани"],moves(5).map(p=>["4 + 1 = 5",String(p),cell(String(p*2)+" ≥ 12","good")]))
      ]:[]),
      tokens("Проверки",[
        token("Все ветви В1 или В2",allWin?"Да":"Нет",allWin?"good":"bad"),
        token("Есть ветвь В2",hasW2?"Да":"Нет",hasW2?"good":"bad"),
        token("Ответ",allWin&&hasW2?"Подходит":"Не подходит",allWin&&hasW2?"good":"bad")
      ])
    ]
  };
}

function scheduleScene(durationB) {
  const tasks=[
    {id:"A",time:3,depends:[]},
    {id:"B",time:durationB,depends:[]},
    {id:"C",time:4,depends:["A"]},
    {id:"D",time:2,depends:["A","B"]},
    {id:"E",time:3,depends:["C","D"]}
  ];
  const byId = new Map();
  for(const t of tasks){
    const start=Math.max(0,...t.depends.map(d=>byId.get(d).end));
    byId.set(t.id,{...t,start,end:start+t.time});
  }
  const times=[...byId.values()];
  const duration=byId.get("E").end;
  const latest = new Map([["E",duration]]);
  for(const t of [...times].reverse()){
    if(!latest.has(t.id)){
      const consumers=times.filter(n=>n.depends.includes(t.id));
      latest.set(t.id,Math.min(...consumers.map(n=>latest.get(n.id)-n.time)));
    }
  }
  const isCritical = t => latest.get(t.id)-t.end===0;
  const rows=times.map(t=>[t.id,t.depends.join(", ")||"—",String(t.time),String(t.start),cell(t.end,isCritical(t)?"active":"muted"),String(latest.get(t.id)-t.end)]);
  const points=times.flatMap((t,i)=>[
    {x:t.start,y:5-i,label:t.id+" "+t.start,tone:"muted"},
    {x:t.end,y:5-i,label:String(t.end),tone:isCritical(t)?"active":"good"}
  ]);
  const segments=times.map((t,i)=>({x1:t.start,y1:5-i,x2:t.end,y2:5-i,tone:isCritical(t)?"active":"good"}));
  const explanation=durationB===2
    ?"B заканчивается раньше A. D всё равно ждёт A до момента 3. E не может начаться раньше C, поэтому финиш остаётся в момент 10."
    :durationB===5?"C и D заканчиваются одновременно в момент 7. У проекта два критических пути: A → C → E и B → D → E."
    :"B заканчивается позже A. D ждёт B до момента 8; E ждёт D до 10. Удлинение B сдвигает весь проект до момента 13.";
  return {label:"B = "+durationB+" с",explanation,panels:[
    {kind:"plot",title:"Временная шкала: горизонтальный отрезок — процесс",points,segments,xMin:0,xMax:14,yMin:0,yMax:6},
    table("Расчёт ранних сроков",["Процесс","После","Время","Начало","Конец","Резерв"],rows),
    tokens("Итог",[
      token("Время проекта",duration+" с","good"),
      token("Критические процессы",times.filter(isCritical).map(t=>t.id).join(", "),"active")
    ])
  ]};
}
function countPaths(forbidden=null,via=null) {
  const dp=Array(8).fill(0);
  dp[1]=1;
  for(let n=2;n<=7;n++)if(n!==forbidden)dp[n]=dp[n-1]+(n-3>=1?dp[n-3]:0);
  if(via!==null){
    const suffix=Array(8).fill(0);
    suffix[via]=1;
    for(let n=via+1;n<=7;n++)suffix[n]=suffix[n-1]+(n-3>=via?suffix[n-3]:0);
    return {dp,count:dp[via]*suffix[7],suffix};
  }
  return {dp,count:dp[7]};
}
function pathScene(mode){
  const blocked=mode==="forbid"?4:null;
  const via=mode==="via"?4:null;
  const {dp,count,suffix}=countPaths(blocked,via);
  const label=mode==="all"?"Без ограничений":blocked?"Запретить 4":"Через 4";
  const explanation=mode==="all"
    ?"Из каждой вершины можно прибавить 1 или 3. Суммируем число маршрутов от всех предшественников; на вершине 7 получаем 6."
    :blocked?"В запрещённой вершине 4 обнуляем количество способов. Дальше считаем по той же формуле, не используя пути через 4."
    :"Разбиваем маршрут на две части. До 4 есть 2 маршрута, от 4 до 7 — 2. Независимые варианты перемножаем: 2 × 2 = 4.";
  const rows=Array.from({length:7},(_,i)=>{
    const n=i+1;
    return [String(n),n===1?"Старт":n-3>=1?(n-1)+", "+(n-3):String(n-1),cell(dp[n],n===blocked?"bad":n===4?"active":n===7&&!via?"good":"muted"),...(via?[n<via?"—":String(suffix[n])]:[])];
  });
  const vertices=Array.from({length:7},(_,i)=>({x:i+1,y:0,label:String(i+1),tone:i+1===blocked?"bad":i+1===via?"active":i+1===7?"good":"muted"}));
  const segments=[];
  for(let n=1;n<7;n++)for(const d of [1,3]){
    if(n+d>7)continue;
    const tone=n===blocked||n+d===blocked?"bad":"muted";
    if(d===1)segments.push({x1:n,y1:0,x2:n+1,y2:0,tone});
    else{
      const height=0.65+0.32*n;
      segments.push({x1:n,y1:0,x2:n+0.5,y2:height,tone},{x1:n+0.5,y1:height,x2:n+2.5,y2:height,tone},{x1:n+2.5,y1:height,x2:n+3,y2:0,tone});
    }
  }
  return {label,explanation,panels:[
    {kind:"plot",title:"Схема состояний: шаг +1 или +3 вправо",points:vertices,segments,xMin:0,xMax:8,yMin:-1,yMax:2.4,axes:false},
    table("Количество способов до каждой вершины",["Число","Откуда пришли","Из 1",...(via?["Из 4"]:[])],rows),
    tokens("Ответ",[token("Маршрутов из 1 в 7",count,"good")])
  ]};
}
const WINDOW_STRING="AABACBAAA";
function windowScene(right){
  const chars=[...WINDOW_STRING];
  let left=0,bCount=0,best=0;
  for(let r=0;r<=right;r++){
    if(chars[r]==="B")bCount++;
    while(bCount>1){if(chars[left++]==="B")bCount--;}
    best=Math.max(best,r-left+1);
  }
  const explanations={
    2:"Окно содержит одну B. Можно расширять правую границу, левая остаётся на месте.",
    4:"Добавили A и C, ограничение не нарушено. Подстрока AABAC длины 5 подходит.",
    5:"Новая B нарушает условие. Двигаем левую границу до старой B и удаляем её: окно снова допустимо.",
    8:"После второй B добавили три A. Окно ACBAAA имеет длину 6 — это максимум для всей строки."
  };
  return {
    label:"Правая граница "+right,
    explanation:explanations[right],
    panels:[
      tokens("Строка (индексы 0–8)",chars.map((v,i)=>token(String(i),v,i<left?"muted":i>right?"muted":i===right?"active":v==="B"?"active":"good"))),
      tokens("Окно",[
        token("L",left),token("R",right,"active"),token("Подстрока",chars.slice(left,right+1).join(""),"good"),token("B внутри",bCount),token("Лучший результат",best,"good")
      ]),
      {kind:"code",title:"Основная идея на Python",lines:["s = 'AABACBAAA'","l = b = best = 0","for r, ch in enumerate(s):","    if ch == 'B': b += 1","    while b > 1:","        b -= s[l] == 'B'","        l += 1","    best = max(best, r-l+1)"],active:right===5?7:8,output:"L = "+left+", R = "+right+", best = "+best}
    ]
  };
}
function maskRegex(mask){
  return new RegExp("^"+Array.from(mask,c=>c==="?"?"[0-9]":c==="*"?"[0-9]*":c).join("")+"$");
}
function maskScene(mask) {
  const matches=Array.from({length:150},(_,i)=>i+10).filter(n=>maskRegex(mask).test(String(n)));
  const divisible=matches.filter(n=>n%7===0);
  const explanation=mask==="1?3"?"? заменяет ровно одну цифру. Получаются только трёхзначные числа от 103 до 153. Из них на 7 делится 133."
    :mask==="?3"?"Двухзначные числа с последней цифрой 3. На 7 делится 63 (7 × 9)."
    :"* может обозначать и пустую строку. Поэтому подходит 13, а также все трёхзначные 1?3 в диапазоне. После проверки делимости остаётся 133.";
  return {label:mask,explanation,panels:[
    tokens("Расшифровка маски",Array.from(mask,(c,i)=>token("Символ "+(i+1),c,c==="*"||c==="?"?"active":"muted"))),
    table("Кандидаты, совпавшие с маской",["Число","Остаток / 7","Проверка"],matches.map(n=>[String(n),String(n%7),cell(n%7===0?"Делится":"Нет",n%7===0?"good":"muted")])),
    tokens("Подходящие числа",[token("Найдено",divisible.length,"good"),token("Ответ",divisible.join(", ")||"Нет","good")])
  ]};
}
const PRICES=[8,3,5,2,11,4];
const BUDGET=18;
const SORTED=[...PRICES].sort((a,b)=>a-b);
function selectionScene(stage){
  let sum=0;
  const selected=[];
  for(const price of SORTED)if(sum+price<=BUDGET){sum+=price;selected.push(price);}else break;
  const baseCount=selected.length;
  const feasible=SORTED.filter(price=>!selected.includes(price) && sum-selected.at(-1)+price<=BUDGET);
  const replacement=feasible.at(-1);
  const optimized=selected.slice(0,-1).concat(replacement);
  const finalSum=optimized.reduce((a,b)=>a+b,0);
  const rows=SORTED.map((price,i)=>{
    if(stage===0)return [String(i+1),String(price),String(SORTED.slice(0,i+1).reduce((a,b)=>a+b,0)),cell(i<baseCount?"Берём":"Дорого",i<baseCount?"good":"muted")];
    return [String(price),cell(optimized.includes(price)?"Включён":"Не включён",optimized.includes(price)?"good":"muted")];
  });
  if(stage===0)return {label:"Отсортировать",explanation:"Берём самые дешёвые предметы. Четыре помещаются (14), а пятый увеличил бы сумму до 22. Значит взять пять невозможно.",panels:[
    tokens("Исходные цены",PRICES.map((v,i)=>token(String(i+1),v,"muted"))),
    table("Цены по возрастанию",["№","Цена","Сумма до неё","Выбор"],rows),
    tokens("Первый критерий",[token("Количество",baseCount,"good"),token("Потрачено",sum),token("Остаток",BUDGET-sum)])
  ]};
  if(stage===1)return {label:"Проверить замены",explanation:"При сохранении числа покупок пробуем заменить самый дорогой из выбранных предметов (5) на более дорогой. Замена на 8 допустима, а на 11 — нет.",panels:[
    table("Проверка кандидатов",["Убрать","Добавить","Новая сумма","Помещается?"],SORTED.filter(x=>!selected.includes(x)).map(x=>[String(selected.at(-1)),String(x),String(sum-selected.at(-1)+x),cell(sum-selected.at(-1)+x<=BUDGET?"Да":"Нет",sum-selected.at(-1)+x<=BUDGET?"good":"bad")])),
    tokens("Ограничение",[token("Бюджет",BUDGET),token("Число покупок",baseCount,"active")])
  ]};
  return {label:"Итог",explanation:"Выбраны цены 2, 3, 4, 8. Количество прежнее, а максимальная цена среди выбранных стала 8. Это оптимум по двум критериям.",panels:[
    table("Окончательный набор",["Цена","Состояние"],rows),
    tokens("Два критерия",[token("Количество",baseCount,"good"),token("Максимальная цена",replacement,"good"),token("Потрачено",finalSum),token("Остаток",BUDGET-finalSum)])
  ]};
}
const CLUSTER_POINTS=[
  {x:0,y:0,label:"A"},{x:2,y:0,label:"B"},{x:4,y:0,label:"C"},
  {x:8,y:2,label:"D"},{x:10,y:2,label:"E"},{x:12,y:2,label:"F"}
];
function clusterScene(eps) {
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const seen=new Set(),groups=[],segments=[];
  for(let i=0;i<CLUSTER_POINTS.length;i++)for(let j=i+1;j<CLUSTER_POINTS.length;j++){
    const a=CLUSTER_POINTS[i],b=CLUSTER_POINTS[j];
    if(distance(a,b)<=eps)segments.push({x1:a.x,y1:a.y,x2:b.x,y2:b.y,tone:"active"});
  }
  for(const p of CLUSTER_POINTS){
    if(seen.has(p))continue;
    const stack=[p],group=[];seen.add(p);
    for(let i=0;i<stack.length;i++){
      const a=stack[i];group.push(a);
      for(const b of CLUSTER_POINTS)if(!seen.has(b)&&distance(a,b)<=eps){seen.add(b);stack.push(b);}
    }
    groups.push(group);
  }
  const medoid=group=>group.reduce((best,p)=>{
    const sum=q=>group.reduce((s,r)=>s+distance(q,r),0);
    const diff=sum(p)-sum(best);
    return diff < -1e-10 || (Math.abs(diff)<1e-10 && p.label<best.label)?p:best;
  },group[0]);
  const points=groups.flatMap((g,i)=>g.map(p=>({...p,tone:p===medoid(g)?"good":i%2===0?"active":"muted"})));
  const explanation=eps===1?"Расстояние между ближайшими точками равно 2, что больше порога 1. Связей нет, каждая точка образует отдельный кластер."
    :eps===2?"Появились рёбра A–B–C и D–E–F. Точки внутри каждого облака связаны путями: два кластера. B и E — медоиды своих групп."
    :"Между C и D расстояние √(4² + 2²) = √20 ≈ 4,47. При пороге 5 добавляется мостик, и обе группы становятся одним кластером.";
  return {label:"Порог = "+eps,explanation,panels:[
    {kind:"plot",title:"Соседние точки соединяются; медоиды выделены",points,segments,xMin:-1,xMax:13,yMin:-2,yMax:4},
    table("Связные компоненты и медоиды",["Группа","Состав","Медоид"],groups.map((g,i)=>[String(i+1),g.map(p=>p.label).join(", "),cell(medoid(g).label,"good")])),
    tokens("Итог",[token("Кластеров",groups.length,"good"),token("Точек",CLUSTER_POINTS.length),token("Порог соседства",eps,"active")])
  ]};
}

export const LABS_20_27={
  20:{
    title:"Найди гарантированный второй ход",
    intro:"Порог победы: 22 камня. За ход можно прибавить 1 или удвоить кучу. Выбери первый ход Пети и проверь оба ответа Вани.",
    mode:"choose",scenes:[branches20(9,10),branches20(9,18),branches20(5,10)],
    quiz:{prompt:"Почему первый ход 9 → 10 даёт Пете гарантированную стратегию?",options:[
      {label:"Достаточно, чтобы Ваня выбрал 11",correct:false,feedback:"Нужно учитывать оба ответа: и 11, и 20."},
      {label:"Любой ответ Вани оставляет Пете победный ход",correct:true,feedback:"Верно: после 11 и после 20 Петя удваивает кучу и достигает порога."},
      {label:"Ваня пропускает ход",correct:false,feedback:"Ваня обязательно ходит. Победа вторым ходом Пети — третий общий ход."}
    ]}
  },
  21:{
    title:"Проверь защиту от каждого хода Пети",
    intro:"Порог 12, ходы +1 и ×2. Найди старт, при котором Ваня выигрывает не позднее своего второго хода, но не гарантирует победу первым.",
    mode:"choose",scenes:[branches21(2),branches21(3),branches21(5)],
    quiz:{prompt:"Из стартового S = 3 Петя удвоил кучу до 6. Что делает Ваня?",options:[
      {label:"Должен ждать своего второго хода",correct:false,feedback:"В этой ветви Ване разрешено победить первым."},
      {label:"Удваивает 6 до 12 и выигрывает сразу",correct:true,feedback:"Верно. В другой ветви (3 → 4) требуется выиграть вторым ходом."},
      {label:"Не может выиграть",correct:false,feedback:"Ход ×2 достигает терминального порога 12."}
    ]}
  },
  22:{
    title:"Календарь параллельных процессов",
    intro:"A и B стартуют одновременно, C зависит от A, D — от A и B, E — от C и D. Измени длительность B и наблюдай, как меняется критический путь.",
    mode:"choose",scenes:[scheduleScene(2),scheduleScene(5),scheduleScene(8)],
    quiz:{prompt:"Почему при B = 2 процесс D начинается не в момент 2, а в 3?",options:[
      {label:"D ждёт завершения и A, и B",correct:true,feedback:"Да: max(3, 2) = 3."},
      {label:"Процессы выполняются строго по очереди",correct:false,feedback:"A и B независимы, поэтому идут параллельно."},
      {label:"Начала надо складывать",correct:false,feedback:"Берём максимум моментов завершения всех предшественников."}
    ]}
  },
  23:{
    title:"Посчитай пути и измени ограничение",
    intro:"Исполнитель перемещается от 1 к 7 командами +1 и +3. Сравни обычный подсчёт, запрет вершины и требование обязательно пройти через неё.",
    mode:"choose",scenes:[pathScene("all"),pathScene("forbid"),pathScene("via")],
    quiz:{prompt:"Сколько программ обязательно проходят через число 4?",options:[
      {label:"2",correct:false,feedback:"Два — только число способов из 1 в 4 или из 4 в 7."},
      {label:"4",correct:true,feedback:"Верно: два пути в 4 × два продолжения до 7 = четыре."},
      {label:"6",correct:false,feedback:"Шесть — количество маршрутов без ограничений."}
    ]}
  },
  24:{
    title:"Скользящее окно без второй B",
    intro:"В строке AABACBAAA ищем самую длинную подстроку, содержащую не более одной буквы B. Продвинь правую границу и следи за левой.",
    mode:"step",scenes:[windowScene(2),windowScene(4),windowScene(5),windowScene(8)],
    quiz:{prompt:"Что сделать, когда после расширения окна внутри оказались две B?",options:[
      {label:"Сдвигать L вправо до выполнения ограничения",correct:true,feedback:"Верно. Удаляем символы с начала, пока B снова не останется одна."},
      {label:"Остановить просмотр строки",correct:false,feedback:"Дальше может найтись более длинная допустимая подстрока."},
      {label:"Увеличить счётчик результата на два",correct:false,feedback:"Сначала исправляем окно. Недопустимую длину нельзя учитывать."}
    ]}
  },
  25:{
    title:"Маска и остаток от деления",
    intro:"В диапазоне 10…159 найди числа, которые совпадают с выбранной маской и одновременно делятся на 7. Поменяй маску и сравни кандидатов.",
    mode:"choose",scenes:[maskScene("1?3"),maskScene("?3"),maskScene("1*3")],
    quiz:{prompt:"Какая маска совпадёт с числом 13 потому, что звёздочка означает ноль или больше цифр?",options:[
      {label:"1*3",correct:true,feedback:"Верно: * может быть пустой последовательностью."},
      {label:"1?3",correct:false,feedback:"? требует ровно одну цифру между 1 и 3 — получится трёхзначное число."},
      {label:"13?",correct:false,feedback:"Здесь после 13 должна быть ещё одна цифра."}
    ]}
  },
  26:{
    title:"Сортировка и улучшение выбора",
    intro:"Цены шести предметов: 8, 3, 5, 2, 11, 4. Бюджет 18. Купи максимум предметов, затем сделай самый дорогой из них как можно дороже, не уменьшая количество.",
    mode:"step",scenes:[selectionScene(0),selectionScene(1),selectionScene(2)],
    quiz:{prompt:"Можно ли купить четыре предмета и включить предмет за 11?",options:[
      {label:"Да, если убрать предмет за 5",correct:false,feedback:"2 + 3 + 4 + 11 = 20, бюджет 18 недостаточен."},
      {label:"Нет, даже три самых дешёвых доводят сумму до 20",correct:true,feedback:"Верно, это минимальная возможная сумма при четырёх покупках и цене 11."},
      {label:"Надо отказаться от четвёртого предмета",correct:false,feedback:"Первый критерий — максимальное количество. Отказываться от него нельзя."}
    ]}
  },
  27:{
    title:"Собери кластеры по расстоянию",
    intro:"Шесть точек на плоскости. Две точки — соседи, если расстояние между ними не больше порога. Кластером считаем всю связную группу. Медоид — точка с наименьшей суммой расстояний до остальных; при равенстве выбираем первую по алфавиту. Поменяй порог и проследи за связями.",
    mode:"choose",scenes:[clusterScene(1),clusterScene(2),clusterScene(5)],
    quiz:{prompt:"При пороге 2 A и C находятся на расстоянии 4. Они в одном кластере?",options:[
      {label:"Нет, расстояние 4 больше 2",correct:false,feedback:"Это проверяет лишь прямое соседство. Связность допускает промежуточную точку."},
      {label:"Да, есть путь A → B → C",correct:true,feedback:"Верно: оба соседних ребра имеют длину 2, а значит путь связывает A и C."},
      {label:"Да, потому что порог автоматически удваивается",correct:false,feedback:"Порог не изменяется. Каждая связь на пути должна отдельно удовлетворять порогу 2."}
    ]}
  }
};
