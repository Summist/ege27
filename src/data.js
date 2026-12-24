/*
 * EGE27 · данные курса: классы, темы, задания и материалы.
 * Условия и разборы авторские; ответы ученика хранятся только в его браузере.
 */
(function () {
  "use strict";

  const grades = {
    "8": [2, 6, 7, 8, 10, 11, 14],
    "9": [1, 2, 3, 6, 7, 8, 9, 10, 11, 13, 14],
    "10": [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16],
    "11": [
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
      21, 22, 23, 24, 25, 26, 27
    ]
  };

  // Короткие названия тем для навигации по курсу.
  const topics = {
    1: "Кодирование и декодирование",
    2: "Логика и таблицы истинности",
    3: "Базы данных: поиск и сортировка",
    4: "Дискретизация звука",
    5: "Кодирование изображений",
    6: "Алгоритмы и исполнители",
    7: "Электронные таблицы",
    8: "Перебор слов",
    9: "Графы и маршруты",
    10: "Объём информации",
    11: "Поиск в тексте",
    12: "IP-адресация и маски",
    13: "Системы счисления",
    14: "Рекурсия и функции",
    15: "Машина Тьюринга",
    16: "Логические выражения",
    17: "Анализ программ",
    18: "Коды и условие Фано",
    19: "Игровые стратегии",
    20: "Обработка строк",
    21: "Динамическое программирование",
    22: "Анализ алгоритмов",
    23: "Кратчайшие пути на графах",
    24: "Обработка последовательностей",
    25: "Перебор и оптимизация",
    26: "Теория игр: две кучи",
    27: "Программирование: обработка данных"
  };

  const methodTitles = {
    count: "Комбинаторный подсчёт",
    python: "Перебор на Python"
  };

  const solutions = {
    easyCount: `
      <p>Первую букву выбираем из согласных <strong>Б, В, Г</strong> — это 3 способа.</p>
      <p>Каждую из трёх оставшихся позиций заполняем любой из четырёх букв: <span class="formula">4 · 4 · 4 = 64</span>.</p>
      <p>Умножаем число способов для первой буквы на число способов для хвоста слова: <span class="formula">3 · 64 = 192</span>.</p>
      <p><strong>Ответ: 192.</strong></p>
    `,
    easyPython: `
      <p>Переберём все наборы из четырёх букв с помощью <code>itertools.product</code> и оставим те, что начинаются не с гласной.</p>
      <pre><code>from itertools import product

letters = "АБВГ"
vowels = {"А"}

count = 0
for word in product(letters, repeat=4):
    if word[0] not in vowels:
        count += 1

print(count)  # 192</code></pre>
      <p>Программа выводит <strong>192</strong>.</p>
    `,
    mediumCount: `
      <p>Первую букву выбираем из четырёх согласных <strong>Б, В, Г, Д</strong> — это 4 способа. Она не может быть буквой А.</p>
      <p>Обе буквы А нужно разместить на двух из четырёх оставшихся позиций. Выбрать две позиции из четырёх можно <span class="formula">C(4, 2) = 6</span> способами.</p>
      <p>На каждую из двух свободных позиций ставим одну из четырёх согласных: <span class="formula">4 · 4 = 16</span> способов.</p>
      <p>Итого: <span class="formula">4 · 6 · 16 = 384</span>.</p>
      <p><strong>Ответ: 384.</strong></p>
    `,
    mediumPython: `
      <p>Переберём все пятибуквенные слова и проверим два условия: первая буква — согласная, а буква А встречается ровно два раза.</p>
      <pre><code>from itertools import product

letters = "АБВГД"
consonants = set("БВГД")

count = 0
for word in product(letters, repeat=5):
    if word[0] in consonants and word.count("А") == 2:
        count += 1

print(count)  # 384</code></pre>
      <p>Программа выводит <strong>384</strong>.</p>
    `,
    hardCount: `
      <p>Сначала посчитаем все слова длины 6: <span class="formula">4⁶ = 4096</span>.</p>
      <p>Вычтем слова без буквы А: <span class="formula">3⁶ = 729</span>, и слова без буквы Б: ещё <span class="formula">729</span>.</p>
      <p>Слова, в которых нет ни А, ни Б, мы вычли дважды, поэтому один раз вернём их: <span class="formula">2⁶ = 64</span>.</p>
      <p>Получаем <span class="formula">4096 − 729 − 729 + 64 = 2702</span>.</p>
      <p><strong>Ответ: 2702.</strong></p>
    `,
    hardPython: `
      <p>Переберём все 4096 наборов и оставим только те, где встречаются и А, и Б.</p>
      <pre><code>from itertools import product

letters = "АБВГ"

count = 0
for word in product(letters, repeat=6):
    if "А" in word and "Б" in word:
        count += 1

print(count)  # 2702</code></pre>
      <p>Программа выводит <strong>2702</strong>.</p>
    `
  };

  const tasks = {
    "8": {
      number: 8,
      title: topics[8],
      methods: [
        { id: "count", title: methodTitles.count },
        { id: "python", title: methodTitles.python }
      ],
      levels: {
        easy: {
          title: "Лёгкий",
          conditionHtml: `
            <p>Сколько различных четырёхбуквенных слов можно составить из букв <strong>А, Б, В, Г</strong>, если буквы в слове могут повторяться, а слово не может начинаться с гласной?</p>
            <p>Гласной считается только буква А. Буквы в ответе записывать не нужно.</p>
          `,
          attachments: [],
          solutions: { count: solutions.easyCount, python: solutions.easyPython }
        },
        medium: {
          title: "Средний",
          conditionHtml: `
            <p>Сколько различных пятибуквенных слов можно составить из букв <strong>А, Б, В, Г, Д</strong>, если буквы в слове могут повторяться, слово начинается с согласной и содержит ровно две буквы А?</p>
            <p>Гласной считается только буква А. Буквы в ответе записывать не нужно.</p>
          `,
          attachments: [],
          solutions: { count: solutions.mediumCount, python: solutions.mediumPython }
        },
        hard: {
          title: "Сложный",
          conditionHtml: `
            <p>Сколько различных шестибуквенных слов можно составить из букв <strong>А, Б, В, Г</strong>, если буквы в слове могут повторяться и в слове должны встретиться хотя бы одна буква А и хотя бы одна буква Б?</p>
            <p>Буквы в ответе записывать не нужно.</p>
          `,
          attachments: [],
          solutions: { count: solutions.hardCount, python: solutions.hardPython }
        }
      }
    }
  };

  const materials = [];

  window.EGE27_DATA = {
    grades,
    topics,
    tasks,
    materials,
    storageKeys: {
      prefix: "ege27:v1"
    }
  };
})();
