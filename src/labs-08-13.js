/** Авторские мини-лаборатории к заданиям 8–13. Данные не зависят от DOM. */
const cell = (value, tone) => ({value: String(value), tone});
const token = (label, value, tone) => ({label, value: String(value), ...(tone ? {tone} : {})});
const table = (title, headers, rows) => ({kind:"table", title, headers, rows});
const tokens = (title, items) => ({kind:"tokens", title, items});
const scene = (label, explanation, panels) => ({label, explanation, panels});
const option = (label, correct, feedback) => ({label, correct, feedback});

// 8. Слова длины 3 над алфавитом А, Б.
const words = Array.from({length:8}, (_,n) => n.toString(2).padStart(3,"0").replace(/0/g,"А").replace(/1/g,"Б"));
const countA = word => Array.from(word).filter(x=>x==="А").length;
const combScene = (label, rule, accepts, reason) => {
  const count=words.filter(accepts).length;
  return scene(label,reason+" Подходит "+count+" из 8 слов.",[
    table("Полный перебор",["Слово","Букв А", "Условие"],words.map(w=>[w,String(countA(w)),cell(accepts(w)?"Да":"Нет",accepts(w)?"good":"muted")])),
    tokens("Что считаем",[token("Алфавит","А, Б"),token("Длина","3"),token("Правило",rule),token("Всего подходит",count,"good")])
  ]);
};

// 9. Формула копируется по строкам; размах и сумма рассчитываются независимо.
const sheet=[[5,8,2],[4,4,4],[3,7,10],[2,8,5],[1,1,7]];
const span=row=>Math.max(...row)-Math.min(...row);
const sum=row=>row.reduce((a,b)=>a+b,0);
const spreadsheetScene=(label,filter,metric,metricName,formula,explanation)=>{
  const accepted=sheet.filter(filter).length;
  return scene(label,explanation+" В столбец E записываем 1 при выполнении условия, иначе 0.",[
    table("Лист с формулой",["Строка","A","B","C",metricName,"E"],sheet.map((r,i)=>[String(i+1),...r.map(String),cell(metric(r),"active"),cell(filter(r)?1:0,filter(r)?"good":"muted")])),
    tokens("Итог",[token("Формула для E1",formula),token("Сумма E1:E5",accepted,"good")])
  ]);
};

// 10. Авторские отдельные слова с пунктуацией, чтобы явно видеть границы.
const words10=["Мир,","мирный","мир!","перемирие","МИР.","миром","вода"];
const findScene=(label,match,whole,caseSensitive,explanation)=>{
  const count=words10.filter(match).length;
  return scene(label,explanation+" Всего "+count+" совпадений.",[
    tokens("Фрагмент текста",words10.map((w,i)=>token(String(i+1),w,match(w)?"good":"muted"))),
    tokens("Настройки поиска",[token("Запрос","мир"),token("Слово целиком",whole?"да":"нет","active"),token("Учитывать регистр",caseSensitive?"да":"нет","active"),token("Найдено",count,"good")])
  ]);
};

// 11. Фиксированная длина кода каждого символа; каждый идентификатор — целое число байт.
const memoryScene=N=>{
  const bits=Math.ceil(Math.log2(N)), length=7, raw=length*bits, bytes=Math.ceil(raw/8), spare=bytes*8-raw;
  const labels=Array.from({length:bytes},(_,i)=>{
    const filled=Math.min(8,raw-i*8);
    return token("Байт "+(i+1),Array.from({length:8},(_,j)=>j<filled?"■":"□").join(""),filled===8?"good":"active");
  });
  return scene("Алфавит "+N+" симв.", "Для "+N+" символов нужно "+bits+" бит на символ: 2^"+(bits-1)+" = "+2**(bits-1)+" кодов не хватает, а 2^"+bits+" = "+2**bits+" хватает. 7 × "+bits+" = "+raw+" бит; округляем до "+bytes+" байт.",[
    tokens("Кодирование",[token("Размер алфавита",N),token("Бит на символ",bits,"active"),token("Бит в записи",raw),token("Целых байт",bytes,"good")]),
    tokens("Занятая память: ■ занят, □ запас",labels),
    tokens("Проверка",[token("Длина записи",length+" символов"),token("Ёмкость",bytes*8+" бит"),token("Неиспользовано",spare+" бит")])
  ]);
};

// 12. Инвертируем входное слово и идём вправо до первого пустого символа.
const tapeScenes=[];
const tape=["□","1","0","1","1","□"];
let head=1;
function tapeScene(label, explanation, stopped=false){
  return scene(label,explanation,[
    tokens("Лента (выделена клетка под головкой)",tape.map((sign,i)=>token("Клетка "+(i-1),sign, i===head?"active":i<head&&i>0?"good":"muted"))),
    tokens("Состояние",[token("Головка", "клетка "+(head-1)),token("Читаем",tape[head],"active"),token("Состояние",stopped?"Стоп":"A",stopped?"good":"active")]),
    table("Таблица команд",["Состояние","Читает","Пишет","Движение","Следующее"],[
      ["A","0","1","R","A"],["A","1","0","R","A"],["A","□","□","—","Стоп"]
    ])
  ]);
}
tapeScenes.push(tapeScene("Вход", "На ленте слово 1011. Головка на первой цифре, состояние A. Сначала записываем новый знак, затем двигаемся вправо."));
for(let i=0;i<4;i++){
  const old=tape[head],next=old==="1"?"0":"1",pos=head-1;
  tape[head]=next;head++;
  tapeScenes.push(tapeScene("Шаг "+(i+1),"В клетке "+pos+" заменили "+old+" на "+next+" и передвинули головку вправо."));
}
tapeScenes.push(tapeScene("Стоп","На пустой клетке выполняем команду остановки. Итоговое слово: "+tape.slice(1,5).join("")+".",true));

// 13. Один IP, разные префиксы; считаем размер блока и границы сети.
const binary=n=>n.toString(2).padStart(8,"0");
const netScene=p=>{
  const ip=77, high=p-24, host=32-p, block=2**host, mask=256-block, first=Math.floor(ip/block)*block, last=first+block-1;
  const m=binary(mask),ipBits=binary(ip),nBits=binary(first);
  const bitRow=(label,str)=>[label,...Array.from(str,(bit,i)=>cell(bit,i<high?"active":"muted"))];
  return scene("/"+p, "Маска оставляет первые "+p+" бит сетевой части, остальные "+host+" бит свободны. В последнем октете блок содержит "+block+" адресов: от "+first+" до "+last+" включительно.",[
    table("Побитовое И: последний октет (77)",["Бит","7","6","5","4","3","2","1","0"],[bitRow("IP",ipBits),bitRow("Маска",m),bitRow("Сеть",nBits)]),
    tokens("Подсеть 192.168.10.x",[token("Маска","255.255.255."+mask),token("Сетевой адрес","192.168.10."+first,"active"),token("Последний адрес","192.168.10."+last,"active"),token("Всего адресов",block,"good"),token("Обычных узлов",block-2)])
  ]);
};

export const LABS_08_13={
  8:{
    title:"Перебор слов без потерь",
    intro:"Сравни три правила над одним алфавитом. Меняй условие и следи, какие слова остаются допустимыми.",
    mode:"choose",
    scenes:[
      combScene("Без ограничений","Любое слово",()=>true,"Три независимых выбора по два варианта дают 2 × 2 × 2 = 8."),
      combScene("Ровно одна А","А встречается 1 раз",w=>countA(w)===1,"Выбираем одно из трёх мест для А, остальные места занимают Б."),
      combScene("Хотя бы одна А","А встречается ≥ 1 раза",w=>countA(w)>=1,"Удобно исключить единственное слово без А — БББ."),
      combScene("А не стоят рядом","Нет сочетания АА",w=>!w.includes("АА"),"Отбрасываем слова с двумя соседними А, даже если в слове есть и другие буквы.")
    ],
    quiz:{
      prompt:"Сколько трёхбуквенных слов из А и Б содержат ровно две буквы А?",
      options:[
        option("3",true,"ААБ, АБА и БАА — три варианта: выбираем место единственной Б."),
        option("4",false,"ААА содержит три А, а не ровно две. Его учитывать нельзя."),
        option("8",false,"Восемь — число всех слов без ограничений.")
      ]
    }
  },
  9:{
    title:"Проверь каждую строку по формуле",
    intro:"Меняй условие как в Excel: в ячейке E видна единица или ноль, а сумма этого столбца даёт ответ.",
    mode:"choose",
    scenes:[
      spreadsheetScene("Размах ≥ 6",r=>span(r)>=6,span,"D: размах","=ЕСЛИ(D1>=6;1;0)","Размах = максимум минус минимум. Равенство 6 удовлетворяет условию."),
      spreadsheetScene("Размах > 6",r=>span(r)>6,span,"D: размах","=ЕСЛИ(D1>6;1;0)","Теперь строгое неравенство: строка с размахом ровно 6 не подходит."),
      spreadsheetScene("Сумма > 15",r=>sum(r)>15,sum,"D: сумма","=ЕСЛИ(D1>15;1;0)","Меняем формулу D на =СУММ(A1:C1), сравниваем сумму с 15.")
    ],
    quiz:{
      prompt:"При условии «размах не меньше 6» подходит ли строка 5, 8, 2?",
      options:[option("Да",true,"8 − 2 = 6, а «не меньше» означает ≥."),option("Нет",false,"Равенство входит в условие. Здесь было бы «нет» при строгом > 6.")]
    }
  },
  10:{
    title:"Поиск слова: границы и регистр",
    intro:"Один и тот же фрагмент, один запрос «мир», но разные параметры. Зелёные отметки — совпадения.",
    mode:"choose",
    scenes:[
      findScene("Подстрока",w=>w.toLowerCase().includes("мир"),false,false,"Поиск без учёта регистра находит запрос даже внутри другого слова."),
      findScene("Слово целиком",w=>/^мир[,.!]?$/.test(w.toLowerCase()),true,false,"Только отдельное слово, знаки препинания не являются его частью."),
      findScene("С учётом регистра",w=>/^мир[,.!]?$/.test(w),true,true,"Ищем именно строчное «мир»; прописные буквы отличаются.")
    ],
    quiz:{
      prompt:"Почему «мирный» не считается при поиске слова «мир» целиком?",
      options:[option("После «мир» идут буквы",true,"У запроса нет границы слова справа, поэтому это только подстрока."),option("Из-за знака препинания",false,"В слове «мирный» знаков препинания нет. Важно, что запрос не образует отдельного слова."),option("Из-за регистра",false,"Обе записи строчные; регистр совпадает.")]
    }
  },
  11:{
    title:"Увеличь алфавит: где вырастет память?",
    intro:"Идентификатор содержит 7 символов. Сравни, сколько бит нужно на один символ и сколько целых байт займёт запись. Чёрные квадраты обозначают занятые биты, пустые — запас.",
    mode:"choose",
    scenes:[8,9,16,17].map(memoryScene),
    quiz:{
      prompt:"Алфавит из 16 символов, идентификатор длины 7. Сколько целых байт потребуется?",
      options:[option("4 байта",true,"16 = 2⁴, значит 7 × 4 = 28 бит. Три байта дают только 24 бита; нужно четыре."),option("3 байта",false,"28 бит не помещаются в 24 бита."),option("28 байт",false,"28 — это число бит, не байт.")]
    }
  },
  12:{
    title:"Исполнитель Тьюринга по шагам",
    intro:"Машина инвертирует каждую цифру (0 ↔ 1) и идёт вправо. Нажимай «Следующий шаг»: увидишь головку и уже изменённые клетки.",
    mode:"step",
    scenes:tapeScenes,
    quiz:{
      prompt:"В состоянии A головка читает 0. Что произойдёт по таблице команд?",
      options:[option("Запишет 1 и шагнёт вправо",true,"Сначала запись, затем перемещение, затем новый переход из A."),option("Шагнёт вправо, потом запишет 1",false,"Сначала нужно изменить старую клетку; иначе получится другая лента."),option("Остановится",false,"Стоп предусмотрен только для пустого символа □.")]
    }
  },
  13:{
    title:"Сеть из одного адреса и маски",
    intro:"IP 192.168.10.77 остаётся неизменным. Выбирай префикс, чтобы увидеть маску, сетевой адрес и границы подсети. Выделение показывает сетевые биты последнего октета.",
    mode:"choose",
    scenes:[24,26,27,28].map(netScene),
    quiz:{
      prompt:"Для IP 192.168.10.77 и маски /27 сколько всего адресов в подсети (включая первый и последний)?",
      options:[option("32",true,"Осталось 32 − 27 = 5 свободных бит. Всего 2⁵ = 32 адреса."),option("30",false,"30 — обычные адреса узлов после исключения первого и последнего; здесь спрашиваются все."),option("27",false,"27 — число сетевых бит, а не число адресов.")]
    }
  }
};
