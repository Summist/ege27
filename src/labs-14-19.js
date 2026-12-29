/** Авторские модели разделов 14–19. Результаты сцен вычисляются из исходных данных. */
const cell = (value,tone) => ({value:String(value),tone});
const token = (label,value,tone) => ({label,value:String(value),...(tone?{tone}:{})});
const tokens = (title,items) => ({kind:"tokens",title,items});
const table = (title,headers,rows) => ({kind:"table",title,headers,rows});
const option = (label,correct,feedback) => ({label,correct,feedback});
const digits = "0123456789ABCDEF";
function convert(n,p) {
  const remainders=[], rows=[];
  let q=n;
  do {
    const r=q%p, next=Math.floor(q/p);
    rows.push([String(q),String(p),String(next),cell(digits[r],"active")]);
    remainders.push(digits[r]);
    q=next;
  } while(q);
  return {rows,remainders,value:remainders.slice().reverse().join("")};
}
function baseScene(p) {
  const n=45,{rows,remainders,value}=convert(n,p);
  return {
    label:"Основание "+p,
    explanation:"Каждый остаток — одна цифра будущей записи. Читаем столбец остатков снизу вверх: получаем "+value+". Все эти записи означают одно десятичное число — 45.",
    panels:[
      table("Деление с остатком",["Число","Делитель","Частное","Остаток"],rows),
      tokens("От младшей цифры к старшей",remainders.map((d,i)=>token("Разряд "+i,d,"active"))),
      tokens("Итог",[token("Десятичное число",n),token("Основание",p),token("Запись",value,"good")])
    ]
  };
}

const bool = v => cell(v?"1":"0",v?"good":"muted");
function implicationScene(a,b) {
  // x — целое, P=[2;6], Q=[4;8]. Вне P условие истинно всегда.
  const rows=[], failures=[];
  for(let x=0;x<=9;x++) {
    const p=x>=2&&x<=6,q=x>=4&&x<=8,inside=x>=a&&x<=b,good=!p||q||inside;
    if(!good)failures.push(x);
    rows.push([String(x),bool(p),bool(q),bool(inside),cell(good?"1":"0",good?"good":"bad")]);
  }
  return {
    label:"A = ["+a+"; "+b+"]",
    explanation:failures.length
      ? "Формула нарушается при x = "+failures.join(", ")+". Эти точки принадлежат P, но не попадают ни в Q, ни в A. Достаточно одного такого числа, чтобы отвергнуть A."
      : "Для каждой целой точки P выполнено Q или A. За пределами P посылка ложна, поэтому импликация истинна. Выбранный отрезок подходит.",
    panels:[
      tokens("Условие",[{label:"P",value:"[2; 6]"}, {label:"Q",value:"[4; 8]"},token("A","["+a+"; "+b+"]","active"),token("Пропуски",failures.length?failures.join(", "):"нет",failures.length?"bad":"good")]),
      table("P(x) → (Q(x) ∨ A(x))",["x","P","Q","A","Формула"],rows)
    ]
  };
}

const recCode=["def f(n):","    if n == 0:","        return 1","    return 2 * f(n - 1) + 1"];
const recValues=[1];
for(let i=1;i<=3;i++)recValues.push(2*recValues[i-1]+1);
function recScene(n,returning) {
  const active=n===0?3:4;
  const stack=Array.from({length:4-n},(_,i)=>3-i);
  const items=stack.map(k=>token("f("+k+")",k===n?(returning||n===0?recValues[k]:"вызываем f("+(k-1)+")"):"ждёт",k===n?(returning||n===0?"good":"active"):"muted"));
  const text=n===0?"Достигли базы: f(0)=1. Дальше вызовы не создаются. Теперь возвращаем значение выше."
      : returning?"Подставляем уже известное f("+(n-1)+") = "+recValues[n-1]+": 2 · "+recValues[n-1]+" + 1 = "+recValues[n]+"."
      :"Чтобы вычислить f("+n+"), надо сначала узнать f("+(n-1)+"). Этот вызов пока ждёт.";
  return {
    label:n===0?"База":(returning?"Возврат ":"Вызов ")+"f("+n+")",
    explanation:text,
    panels:[
      {kind:"code",title:"Рекурсивное правило",lines:recCode,active,output:returning||n===0?"f("+n+") = "+recValues[n]:"Ожидает результат"},
      tokens("Стек вызовов",items),
      table("Уже найденные значения",["n","f(n)"],recValues.map((v,k)=>[String(k),returning||n===0?(k<=n?cell(v,"good"):cell("—","muted")):cell("—","muted")]))
    ]
  };
}

const sequence = [8,3,11,6,9,4];
function pairScene(i) {
  const pairs=sequence.slice(0,-1).map((a,j)=>{
    const b=sequence[j+1],sum=a+b,different=Math.abs(a%2)!==Math.abs(b%2);
    return {a,b,sum,different,passes:different&&sum>12};
  });
  const selected=pairs[i],processed=pairs.slice(0,i+1).filter(p=>p.passes);
  const m=processed.length?Math.max(...processed.map(p=>p.sum)):"—";
  return {
    label:"Пара "+(i+1),
    explanation:"Берём соседей "+selected.a+" и "+selected.b+". "+(selected.different?"Чётность разная.":"Чётность одинаковая.")+" Сумма "+selected.sum+(selected.sum>12?" больше 12.":" не больше 12.")+" "+(selected.passes?"Оба условия выполнены: учитываем пару.":"Не учитываем пару.")+" Следующее окно начинается со второго числа этой пары.",
    panels:[
      tokens("Последовательность (индексы Python)",sequence.map((v,k)=>token("a["+k+"]",v,k===i||k===i+1?"active":"muted"))),
      table("Проверка окон",["i","Пара","Сумма","Условия"],pairs.slice(0,i+1).map((p,j)=>[cell(j,j===i?"active":"muted"),p.a+"; "+p.b,String(p.sum),cell(p.passes?"да":"нет",p.passes?"good":"bad")])),
      tokens("Накопленный ответ",[token("Подходящих пар",processed.length,"good"),token("Максимальная сумма",m,processed.length?"good":"muted")])
    ]
  };
}

const field=[[2,6,1],[3,4,8],[5,1,7]];
const dp=field.map(row=>row.map(()=>0));
for(let r=0;r<3;r++)for(let c=0;c<3;c++){
  const prev=[];
  if(r)prev.push(dp[r-1][c]);
  if(c)prev.push(dp[r][c-1]);
  dp[r][c]=field[r][c]+(prev.length?Math.max(...prev):0);
}
function gridScene(index) {
  const r=Math.floor(index/3),c=index%3,here=field[r][c];
  const preds=[];
  if(r)preds.push({r:r-1,c,value:dp[r-1][c]});
  if(c)preds.push({r,c:c-1,value:dp[r][c-1]});
  const max=preds.length?Math.max(...preds.map(p=>p.value)):0;
  const headers=["Строка","A","B","C"];
  const end=index===8;
  const text=!preds.length?"Начальная клетка A1: в ней уже лежит 2. Поэтому первая сумма равна 2."
       : "В клетку "+String.fromCharCode(65+c)+(r+1)+" с числом "+here+" можно прийти "+(preds.length===2?"сверху или слева":"из одного разрешённого предшественника")+". "+(preds.length===2?"max("+preds.map(p=>p.value).join(", ")+") = "+max+". ":"Предыдущая сумма: "+max+". ")+"Прибавляем "+here+": получаем "+dp[r][c]+"."+(end?" Это максимум для конечной клетки.":"");
  return{
    label:String.fromCharCode(65+c)+(r+1),
    explanation:text,
    panels:[
      table("Исходное поле",headers,field.map((row,j)=>[String(j+1),...row.map((v,k)=>j===r&&k===c?cell(v,"active"):String(v))])),
      table("Лучшие суммы до клеток",headers,dp.map((row,j)=>[String(j+1),...row.map((v,k)=>{
        const id=j*3+k;
        return id>index?cell("—","muted"):cell(v,id===index?(end?"good":"active"):preds.some(p=>p.r===j&&p.c===k)?"good":"muted");
      })])),
      tokens("Текущая формула",[token("Лучший предшественник",max,"active"),token("Число клетки",here),token("Новая сумма",dp[r][c],"good")])
    ]
  };
}

const goal=18;
const moves = s => [s+1,s*2];
const end = s => s>=goal;
const w1 = s => !end(s)&&moves(s).some(end);
function gameScene(s) {
  const next=moves(s);
  const first=next.some(end);
  const opponent=next.map(w1);
  const all=!first&&opponent.every(Boolean);
  return {
    label:"S = "+s,
    explanation:first?"Есть ход, достигающий порога 18 сразу. Петя может победить своим первым ходом; это В1."
      : all?"Петя ещё не может завершить игру сам. После обоих его ходов Ваня сможет выиграть одним ходом — это нужное условие «после любого»."
      : opponent.some(Boolean)?"Только один ход Пети даёт Ване немедленную победу. Это случай «после неудачного хода», а не «после любого»."
      :"Петя не выигрывает сразу, и ни один его ход не даёт Ване немедленной победы.",
    panels:[
      tokens("Начальная позиция",[token("Камней",s,"active"),token("Порог победы",goal),token("В1 для Пети",first?"да":"нет",first?"good":"muted")]),
      table("Два возможных хода Пети",["Ход","Камней после хода","Петя победил","Ваня может выиграть"],next.map((t,i)=>[
        i? "×2":"+1",String(t),cell(end(t)?"да":"нет",end(t)?"good":"muted"),cell(end(t)?"игра окончена":w1(t)?"да: ×2 → "+(2*t):"нет",end(t)?"muted":w1(t)?"good":"bad")
      ])),
      tokens("Кванторы",[token("Победный ход Пети существует",first?"да":"нет",first?"good":"muted"),token("После любого хода Ваня выиграет",all?"да":"нет",all?"good":"muted")])
    ]
  };
}

export const LABS_14_19 = {
  14:{
    title:"Один результат в разных системах",
    intro:"Выбери основание, чтобы увидеть деление числа 45 с остатком. Сравни, почему запись меняется, а значение остаётся прежним.",
    mode:"choose",scenes:[2,3,5,8,16].map(baseScene),
    quiz:{prompt:"Как записать число 45 в системе счисления с основанием 3?",options:[
      option("1200",true,"Верно: 1·27 + 2·9 = 45."),
      option("0021",false,"Это остатки в порядке получения. Их надо читать в обратном порядке."),
      option("1120",false,"Проверь сумму разрядов: 27 + 9 + 6 = 42, а не 45.")
    ]}
  },
  15:{
    title:"Найди контрпример для импликации",
    intro:"Пусть x — любое целое, P=[2;6], Q=[4;8]. Выбирай отрезок A для формулы P(x) → (Q(x) ∨ A(x)). Красная строка показывает число, на котором условие не работает. За пределами показанных чисел P ложно, поэтому их не нужно проверять отдельно.",
    mode:"choose",scenes:[[1,2],[3,5],[2,3],[1,4]].map(([a,b])=>implicationScene(a,b)),
    quiz:{prompt:"Какой из отрезков гарантирует истинность формулы для всех целых x и имеет минимальную длину?",options:[
      option("[1; 2]",false,"x=3 входит в P, но отсутствует и в Q, и в A."),
      option("[2; 3]",true,"Верно: покрыты обе обязательные точки 2 и 3. Длина равна 1."),
      option("[1; 4]",false,"Формула будет истинной, но длина 3 больше необходимой.")
    ]}
  },
  16:{
    title:"Проследи вызовы и возвраты",
    intro:"Рассчитаем f(3), если f(0)=1, а f(n)=2·f(n−1)+1 при n>0. Сначала раскроем вызовы до базы, затем подставим готовые значения назад. Стек — цепочка ожидающих вызовов функции.",
    mode:"step",scenes:[recScene(3,false),recScene(2,false),recScene(1,false),recScene(0,false),recScene(1,true),recScene(2,true),recScene(3,true)],
    quiz:{prompt:"Почему нельзя пропустить проверку n == 0 в этой функции?",options:[
      option("Тогда функция не остановится",true,"Верно: аргумент продолжит уменьшаться, а программа так и не получит базовый результат."),
      option("Тогда число 1 не будет чётным",false,"Чётность не связана с остановкой рекурсии."),
      option("Тогда Python сам вернёт 0",false,"У Python нет автоматического базового значения для рекурсивной функции.")
    ]}
  },
  17:{
    title:"Двигай окно по последовательности",
    intro:"Считаем соседние пары с разной чётностью и суммой больше 12, затем ищем максимальную сумму среди них. Не сортируй числа: исходное соседство важнее порядка значений.",
    mode:"step",scenes:sequence.slice(0,-1).map((_,i)=>pairScene(i)),
    quiz:{prompt:"Что получится после проверки всех соседних пар: количество и максимальная сумма?",options:[
      option("3 и 17",true,"Верно: 11+6=17, 6+9=15, 9+4=13. Всего три пары."),
      option("4 и 17",false,"Пара 8 и 3 не проходит условие суммы >12, а пара 3 и 11 состоит из двух нечётных."),
      option("3 и 15",false,"11 и 6 — тоже подходящие соседи, их сумма 17 больше.")
    ]}
  },
  18:{
    title:"Заполни поле лучшими суммами",
    intro:"Робот начинает в A1 и ходит только вправо или вниз до C3. На каждом шаге смотри, какое число записать в таблицу максимальных сумм. Начальная и конечная клетки учитываются.",
    mode:"step",scenes:Array.from({length:9},(_,i)=>gridScene(i)),
    quiz:{prompt:"В B2 можно прийти сверху с суммой 8 или слева с суммой 5. В B2 лежит 4. Что записываем в таблицу максимума?",options:[
      option("12",true,"Верно: max(8,5)+4 = 12. Робот выбирает один маршрут."),
      option("17",false,"Суммировать оба предшественника нельзя: это два разных маршрута."),
      option("9",false,"9 получится при выборе меньшей суммы, но сейчас ищем максимум.")
    ]}
  },
  19:{
    title:"После любого хода или только одного?",
    intro:"В куче S камней. Игроки могут прибавить один камень или удвоить кучу. Как только после хода становится не менее 18, сделавший ход игрок выигрывает. Петя ходит первым, Ваня вторым.",
    mode:"choose",scenes:[4,7,8,9,17].map(gameScene),
    quiz:{prompt:"При каком S Петя не выигрывает сразу, а Ваня может выиграть первым ходом после любого хода Пети?",options:[
      option("7",false,"Если Петя прибавит один камень, Ваня получит 8. Из 8 нельзя достичь 18 одним ходом."),
      option("8",true,"Верно: после +1 будет 9, после ×2 — 16. Ваня удваивает любую из этих куч."),
      option("9",false,"Петя сам выигрывает удвоением: 9·2=18.")
    ]}
  }
};
