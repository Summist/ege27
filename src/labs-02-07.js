// Оригинальные интерактивные мини-лаборатории: номера 2–7.
const cell = (value, tone = "active") => ({value: String(value), tone});
const token = (label, value, tone = "active") => ({label, value: String(value), tone});
const table = (title, headers, rows) => ({kind:"table", title, headers, rows});
const tokens = (title, items) => ({kind:"tokens", title, items});
const plot = (title, points, segments, xMin, xMax, yMin, yMax) =>
  ({kind:"plot", title, points, segments, xMin, xMax, yMin, yMax, ...(title.toLowerCase().includes("дерев")?{axes:false}:{})});

const truthRows = [[0,0],[0,1],[1,0],[1,1]];
const logic = [
  ["x ∧ y", (x,y)=>x&&y, "И: единицу выдаёт только строка, в которой оба утверждения истинны."],
  ["x ∨ y", (x,y)=>x||y, "ИЛИ: единица появляется, когда хотя бы одно утверждение истинно."],
  ["x → y", (x,y)=>!x||y, "Импликация ложна только тогда, когда x = 1, а y = 0."],
  ["x ≡ y", (x,y)=>x===y, "Эквиваленция истинна, когда x и y принимают одинаковые значения."]
];

const goods = [["21","Блокнот"],["22","Ручка"],["23","Линейка"]];
const shops = [["1","Восток"],["2","Запад"]];
const moves = [
  ["4","21","1","Продажа","5"],
  ["6","22","1","Продажа","2"],
  ["8","21","2","Продажа","7"],
  ["8","21","1","Продажа","9"],
  ["7","21","1","Поставка","6"],
  ["9","21","1","Продажа","3"]
];
const filters = [
  {label:"Связать таблицы", explanation:"Найди соответствия по кодам: блокнот — 21, магазин «Восток» — 1. В журнале хранятся именно эти коды, а не названия.", conditions:[], panels:[table("Товары",["Код","Название"],goods.map(([a,b])=>[a==="21"?cell(a):a,b])),table("Магазины",["Код","Район"],shops.map(([a,b])=>[a==="1"?cell(a):a,b]))]},
  {label:"Товар и район", explanation:"Оставим только строки с кодом товара 21 и магазина 1. Дата и вид операции пока не проверены.", conditions:[r=>r[1]==="21",r=>r[2]==="1"]},
  {label:"Продажа и дата", explanation:"Оставляем только продажи с 4-го по 8-е число включительно. В результате остаются две записи: 5 и 9 штук.", conditions:[r=>r[1]==="21",r=>r[2]==="1",r=>r[3]==="Продажа",r=>Number(r[0])>=4&&Number(r[0])<=8]},
  {label:"Посчитать итог", explanation:"Это две операции, но количество проданных блокнотов равно 5 + 9 = 14. В ответе важно выбрать нужную величину.", conditions:[r=>r[1]==="21",r=>r[2]==="1",r=>r[3]==="Продажа",r=>Number(r[0])>=4&&Number(r[0])<=8]}
];

const branchPoints = [
  {x:4,y:4,label:"Корень"},{x:1.75,y:3,label:"0"},{x:6.25,y:3,label:"1"},
  {x:.7,y:2,label:"00"},{x:2.8,y:2,label:"01"},{x:5.2,y:2,label:"10"},{x:7.3,y:2,label:"11"},
  {x:6.8,y:1,label:"110"},{x:7.8,y:1,label:"111"}
];
const branchEdges = [[0,1],[0,2],[1,3],[1,4],[2,5],[2,6],[6,7],[6,8]];
const candidateCodes = ["01","1","10","110"];

function candidateScene(candidate){
  const known=["0","11"];
  const conflict=known.find(k=>candidate.startsWith(k)||k.startsWith(candidate));
  const ok=!conflict;
  const points=branchPoints.map(p=>({...p,tone:p.label===candidate?(ok?"good":"bad"):known.includes(p.label)?"active":known.some(k=>p.label.startsWith(k)&&p.label!==k)?"muted":undefined}));
  const segments=branchEdges.map(([a,b])=>({...{x1:points[a].x,y1:points[a].y,x2:points[b].x,y2:points[b].y},tone:points[b].tone}));
  return {
    label:candidate,
    explanation:ok?"Код 10 расположен в свободной ветви. Ни он сам, ни уже занятые коды не являются префиксом друг друга.":candidate.startsWith(conflict)?`Код ${candidate} начинается с занятого кода ${conflict}. Так декодер не сможет однозначно определить границы букв.`:`Код ${candidate} является началом уже занятого кода ${conflict}. Остановившись после его чтения, декодер может ошибиться.`,
    panels:[
      plot("Двоичное дерево: А = 0, Б = 11",points,segments,0,8.5,0,5),
      tokens("Проверка нового кода",[token("Новый код",candidate),token("Длина",candidate.length+" бит"),token("Прямое условие Фано",ok?"Выполнено":"Нарушено",ok?"good":"bad")])
    ]
  };
}

function parityScene(n) {
  const b=n.toString(2), ones=[...b].filter(x=>x==="1").length, bit=ones%2;
  const r=n*2+bit;
  return {label:"N = "+n,explanation:ones%2===0?`В записи ${b} уже чётное количество единиц (${ones}). Допишем 0, чтобы оно не изменилось. Получим ${b}0, где R = ${r}.`:`В записи ${b} нечётное количество единиц (${ones}). Допишем 1, чтобы оно стало чётным. Получим ${b}1, где R = ${r}.`,
    panels:[
      tokens("Разряды двоичной записи",[...[...b].map((x,i)=>token("Разряд "+(b.length-i),x,x==="1"?"active":"muted")),token("Приписать справа",bit,"good")]),
      table("Проверка алгоритма",["Исходное N","Единиц","Дописали","Новая запись","R"],[[String(n),String(ones),cell(bit),cell(b+bit,"good"),cell(r,"good")]]),
      {kind:"code",title:"Алгоритм",lines:["s = bin(N)[2:]","bit = s.count('1') % 2","R = int(s + str(bit), 2)"],active:2,output:"R = "+r}
    ]};
}
const turtlePath=[[0,0],[3,0],[3,3],[0,3],[0,0]];
const turtleDescriptions=[
  "Начало: Черепаха в точке (0, 0), смотрит вправо. Команды ещё не выполнялись.",
  "Вперёд 3 — попали в точку (3, 0). Повернули налево на 90°: теперь смотрим вверх.",
  "Вперёд 3 — попали в точку (3, 3). После левого поворота смотрим влево.",
  "Вперёд 3 — попали в точку (0, 3). Поворот налево направил Черепаху вниз.",
  "Последний шаг вернул Черепаху в начало. Она снова смотрит вправо. Квадрат замкнут: внутри ровно четыре целочисленные точки, не лежащие на границе."
];
const directions=["Вправо","Вверх","Влево","Вниз","Вправо"];
function turtleScene(count){
  const coords=turtlePath.slice(0,count+1);
  const pts=coords.slice(0,count===4?4:undefined).map(([x,y],i)=>({x,y,label:i===count||count===4&&i===0?"Черепаха":`(${x},${y})`,tone:i===count||count===4&&i===0?"active":undefined}));
  if(count===4)for(let y=1;y<=2;y++)for(let x=1;x<=2;x++)pts.push({x,y,tone:"good"});
  const seg=coords.slice(1).map(([x2,y2],i)=>({x1:coords[i][0],y1:coords[i][1],x2,y2,tone:i===count-1?"active":undefined}));
  const [x,y]=coords.at(-1);
  return {label:count?"Повтор "+count:"Старт",explanation:turtleDescriptions[count],panels:[
    plot("Клетчатая плоскость: след Черепахи",pts,seg,-1,4,-1,4),
    tokens("Текущее состояние",[token("Координаты",`(${x}, ${y})`),token("Направление",directions[count]),token("Повторов",count+" из 4"),...(count===4?[token("Строго внутри","4 точки","good"),token("Площадь","9 ед.²")]:[])])
  ]};
}
function pictureScene(colors){
  const pixels=32, bits=Math.ceil(Math.log2(colors)), total=bits*pixels, bytes=total/8;
  return {label:colors+" цветов",explanation:`Для ${colors} цветов нужны ${bits} бит на пиксель: ${2**(bits-1)} кодов не хватает, а ${2**bits} — достаточно. В изображении 8 × 4 = 32 пикселя. Без сжатия и служебных данных это ${total} бит, то есть ${bytes} байт.`,panels:[
    tokens("Палитра и глубина",[token("Цветов",colors),token("Бит на пиксель",bits),token("Всего кодов",2**bits,"good"),token("Неиспользованных кодов",2**bits-colors,"muted")]),
    table("Объём изображения 8 × 4",["Пиксели","Бит/пиксель","Бит всего","Байт"],[[String(pixels),cell(bits),String(total),cell(bytes,"good")]]),
    tokens("Примеры кодов",[token("Первый цвет",(0).toString(2).padStart(bits,"0")),token("Последний цвет",(colors-1).toString(2).padStart(bits,"0")),token("Последний доступный код",(2**bits-1).toString(2).padStart(bits,"0"),"muted")])
  ]};
}

export const LABS_02_07 = {
  2:{
    title:"Логический переключатель",intro:"Выбери операцию и посмотри, какие сочетания x и y дают истину. Сравни столбец F — это и есть результат действия формулы.",mode:"choose",
    scenes:logic.map(([label,fn,explanation])=>({label,explanation,panels:[
      table("Таблица истинности",["x","y","F"],truthRows.map(([x,y])=>[String(x),String(y),cell(Number(Boolean(fn(x,y))),fn(x,y)?"good":"muted")])),
      tokens("Итог",[token("Истинных строк",truthRows.filter(([x,y])=>fn(x,y)).length,"good"),token("Ложных строк",truthRows.filter(([x,y])=>!fn(x,y)).length,"muted")])
    ]})),
    quiz:{prompt:"В какой строке выражение x → y ложно?",options:[
      {label:"x = 0, y = 1",correct:false,feedback:"Если условие x ложно, импликация истинна."},
      {label:"x = 1, y = 0",correct:true,feedback:"Верно: истинная предпосылка ведёт к ложному следствию."},
      {label:"x = 1, y = 1",correct:false,feedback:"Оба утверждения истинны, поэтому импликация тоже истинна."}
    ]}
  },
  3:{
    title:"Фильтруем связанные таблицы",intro:"Найди количество блокнотов, проданных в магазине района Восток с 4 по 8 число включительно. Пройди путь от справочников к итоговой сумме.",mode:"step",
    scenes:filters.map((f,i)=>{
      const matches=r=>f.conditions.every(check=>check(r)), chosen=moves.filter(matches);
      const journal=table("Журнал движения",["День","Товар","Магазин","Операция","Шт."],moves.map(row=>row.map((v,j)=>matches(row)&&i>0?cell(v,"good"):i>0?cell(v,"muted"):j===1||j===2?cell(v):v)));
      return {label:f.label,explanation:f.explanation,panels:i===0?[...f.panels,journal]:[journal,tokens("После отбора",[token("Строк осталось",chosen.length),...(i===3?[token("Сумма штук",chosen.reduce((a,r)=>a+Number(r[4]),0),"good")]:[])])]};
    }),
    quiz:{prompt:"Если спрашивают не количество штук, а количество операций продажи отобранных блокнотов, что написать в ответ?",options:[
      {label:"14",correct:false,feedback:"Это количество штук, а не число записей."},
      {label:"2",correct:true,feedback:"Верно! После фильтра остаются две строки о продаже."},
      {label:"6",correct:false,feedback:"Это объём исходного журнала, часть строк не прошла фильтр."}
    ]}
  },
  4:{
    title:"Проверь код на дереве Фано",intro:"А = 0, Б = 11. Выбери возможный код буквы В. Проверь, не перекрывает ли он занятый префикс.",mode:"choose",
    scenes:candidateCodes.map(candidateScene),
    quiz:{prompt:"Какой из кодов минимальной длины можно добавить к набору 0 и 11, не нарушив прямого условия Фано?",options:[
      {label:"1",correct:false,feedback:"1 — начало уже занятого кода 11."},
      {label:"10",correct:true,feedback:"Верно. Ветка 10 свободна, и ни одно однобитное слово уже нельзя использовать."},
      {label:"01",correct:false,feedback:"01 начинается с занятого кода 0."}
    ]}
  },
  5:{
    title:"Бит чётности: как меняется число",intro:"Алгоритм переводит N в двоичную запись и дописывает справа бит так, чтобы количество единиц было чётным. Выбери входное число и проверь промежуточный результат.",mode:"choose",
    scenes:[5,7,10,13].map(parityScene),
    quiz:{prompt:"Что получится для N = 8? Его двоичная запись — 1000.",options:[
      {label:"16",correct:false,feedback:"16 = 10000₂. Единица всё ещё одна, чётность нарушена."},
      {label:"17",correct:true,feedback:"Верно! 1000 + 1 справа → 10001₂ = 2·8 + 1 = 17."},
      {label:"9",correct:false,feedback:"Приписывание бита справа сдвигает все разряды, а не просто добавляет 1 к исходному числу."}
    ]}
  },
  6:{
    title:"Черепаха рисует квадрат",intro:"Старт в (0, 0), направление вправо, перо опущено. Выполни 4 раза «Вперёд 3; Налево 90°». Следи, куда направляется Черепаха после каждого повтора.",mode:"step",
    scenes:[0,1,2,3,4].map(turtleScene),
    quiz:{prompt:"Сколько точек с целыми координатами строго внутри квадрата от (0, 0) до (3, 3)? Граница не считается.",options:[
      {label:"9",correct:false,feedback:"9 — площадь квадрата, а не число целочисленных точек."},
      {label:"4",correct:true,feedback:"Верно. Внутренние точки: (1,1), (1,2), (2,1), (2,2)."},
      {label:"16",correct:false,feedback:"Это все целочисленные точки квадрата, включая его границу."}
    ]}
  },
  7:{
    title:"Калькулятор цветовой глубины",intro:"У изображения 8 × 4 пикселя. Меняй число цветов палитры и наблюдай, сколько бит требуется на каждый пиксель и на изображение целиком.",mode:"choose",
    scenes:[2,5,17,256].map(pictureScene),
    quiz:{prompt:"Изображение 16 × 8 использует пять цветов. Каков объём данных без сжатия и служебной информации?",options:[
      {label:"32 байта",correct:false,feedback:"Два бита на пиксель дают четыре кода, их не хватит для пяти цветов."},
      {label:"48 байт",correct:true,feedback:"Верно! 128 пикселей × 3 бита = 384 бита = 48 байт."},
      {label:"80 байт",correct:false,feedback:"Пять цветов не означают пять бит: достаточно трёх бит, которые дают восемь кодов."}
    ]}
  }
};
