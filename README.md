<div align="center">

# EGE27

### Подготовка к ЕГЭ по информатике — спокойно и в своём темпе

Статический сайт для учеников **8–11 классов**: выбирай класс, решай задания, сохраняй ответы и скачивай итог для репетитора.

<p>
  <a href="https://summist.github.io/ege27/"><strong>Открыть сайт → summist.github.io/ege27</strong></a>
</p>

<p>
  <img src="https://img.shields.io/badge/status-ready-2BD3A5?style=for-the-badge" alt="Статус: готово">
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5">
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3">
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=111111" alt="JavaScript">
</p>
<p>
  <img src="https://img.shields.io/badge/GitHub%20Pages-181717?style=for-the-badge&logo=githubpages&logoColor=white" alt="GitHub Pages">
  <img src="https://img.shields.io/badge/no%20dependencies-2BD3A5?style=for-the-badge" alt="Без зависимостей">
  <img src="https://img.shields.io/badge/responsive-320--1440-1D53C8?style=for-the-badge" alt="Адаптив от 320 до 1440 px">
  <img src="https://img.shields.io/badge/темы-тёмная%20и%20светлая-101B3D?style=for-the-badge" alt="Тёмная и светлая темы">
</p>

</div>

---

## Что умеет сайт

- **Классы и номера.** Четыре класса, 27 номеров по информатике, темы и прогресс по каждому номеру. Набор номеров для класса задаётся в одном месте — в данных курса.
- **Задание №8 «Перебор слов».** Три уровня сложности, авторские условия, по два независимых разбора на уровень: комбинаторный подсчёт и программа на Python. Остальные темы уже есть в каталоге; для них открывается аккуратная страница с сообщением, что разбор готовится.
- **Черновик ученика.** Краткий ответ, решение, ник для отчёта. Всё автосохраняется в `localStorage` этого браузера через 300 мс, при уходе с поля и перед закрытием страницы. Регистрации и отправки данных на сервер нет.
- **Итог тренировки.** Сводка по заполненным уровням, записи с ответами и решениями, количество доступных и начатых номеров. Ответы можно скачать одним автономным **HTML-отчётом**: стили встроены, JavaScript и внешние ресурсы отсутствуют. Отчёт можно распечатать в PDF из браузера.
- **Навигатор по 27 номерам.** Сетка 6 × 5 с точками уровней, фильтры «Все / С записями / Пустые», переход к нужному заданию.
- **Две темы.** Тёмная «Ночной маршрут» и светлая «Конспект». Переключатель меняет только цвета: шрифты, размеры и геометрия блоков одинаковы. Выбор темы сохраняется.
- **Доступность.** Клавиатурная навигация, видимый фокус, aria-атрибуты для вкладок и аккордеонов, цели не меньше 44 px, контраст по WCAG AA, адаптив от 320 px.
- **Без зависимостей.** Только HTML, CSS и JavaScript. Шрифты Onest и JetBrains Mono лежат локально вместе с лицензиями. Внешних запросов при загрузке сайта нет.

## Скриншоты

| Тёмная тема | Светлая тема |
| :--- | :--- |
| ![Главная в тёмной теме](docs/screenshots/home-dark.png) | ![Главная в светлой теме](docs/screenshots/home-light.png) |
| ![Задача №8 в тёмной теме](docs/screenshots/task-dark.png) | ![Задача №8 в светлой теме](docs/screenshots/task-light.png) |
| ![Итог тренировки в тёмной теме](docs/screenshots/report-dark.png) | ![Итог тренировки в светлой теме](docs/screenshots/report-light.png) |

> На скриншотах показано заполненное состояние: два уровня задания №8. При первом запуске сайт открывается с чистого листа — без чужих ответов.

## Структура репозитория

```text
.
├── .github/
│   └── workflows/
│       └── pages.yml          # сборка и публикация на GitHub Pages
├── docs/
│   └── screenshots/           # финальные скриншоты для README
├── src/                       # статический сайт — корень публикации
│   ├── assets/fonts/          # Onest, JetBrains Mono и их лицензии
│   ├── data.js                # классы, темы, задания, материалы
│   ├── fonts.generated.css    # @font-face
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── .gitattributes             # единые переводы строк, бинарные шрифты
├── .gitignore                 # локальные инструменты и служебные файлы
├── README.md
├── AGENTS.md                  # внутренние рабочие материалы проекта
├── PLAN.md
├── PRODUCT.md
└── SPEC.md
```

Ветка по умолчанию — `main`. Публикуется только папка `src/`: в артефакт не попадают README, скриншоты и внутренние документы. Локальные папки инструментов (`.dsh/`, `REA/`, `.impeccable/`) остаются на компьютере и исключены из Git через `.gitignore`.

## Локальный запуск

Сайт работает без сборки и сервера благодаря hash-маршрутам.

1. Откройте [src/index.html](src/index.html) в браузере.
2. Или запустите статический сервер из корня репозитория и откройте `http://localhost:8080/src/`:

```bash
python -m http.server 8080
```

Для проверки JS достаточно `node --check src/app.js` и `node --check src/data.js`.

## Публикация на GitHub Pages

Сайт уже опубликован: **[https://summist.github.io/ege27/](https://summist.github.io/ege27/)**. Ссылка также закреплена в блоке **About → Website** репозитория.

Workflow лежит в [.github/workflows/pages.yml](.github/workflows/pages.yml). Он запускается при каждом push в `main` и вручную через вкладку **Actions → Deploy GitHub Pages → Run workflow**.

Что уже настроено:

1. В **Settings → Pages → Build and deployment** источник — **GitHub Actions**.
2. Первый успешный запуск workflow загрузил `src/` как artifact и опубликовал сайт.
3. Каждый следующий push в `main` автоматически обновляет сайт.

Как обновить сайт после правок:

```bash
git add .
git commit -m "Краткое описание изменений"
git push
```

Сайт откроется по адресу `https://<username>.github.io/<repository>/`. Все пути в сайте относительные, поэтому он корректно работает в подкаталоге репозитория.

## Описание репозитория для GitHub

**About → Description:**

> EGE27 — статический сайт для подготовки к ЕГЭ по информатике: 27 номеров, три уровня сложности, два разбора, тёмная и светлая темы, автосохранение и экспорт итога в HTML.

**Topics:**

```text
ege
ege27
ege-informatics
informatics
education
russian-language
static-site
github-pages
vanilla-javascript
html-css-javascript
no-dependencies
dark-mode
light-theme
responsive-design
```

Эти же значения можно выставить из GitHub CLI:

```bash
gh repo edit --add-topic ege,ege27,ege-informatics,informatics,education,russian-language,static-site,github-pages,vanilla-javascript,html-css-javascript,no-dependencies,dark-mode,light-theme,responsive-design
```

## Проверка

Финальная сборка проверена в headless Chrome на чистом профиле:

- первый запуск без чужих ответов и демонстрационных записей;
- выбор класса, каталог из 27 номеров, ввод ответа и решения, автосохранение и восстановление после перезагрузки;
- переключение и сохранение тёмной и светлой темы, загрузка локальных шрифтов Onest;
- итог: одинаковый фон, рамка и тень у всех трёх панелей, совпадающие верхние и нижние края колонок, отсутствие вертикальной прокрутки на 1440×900;
- экспорт: скачивается ровно один автономный HTML-файл, без скриптов и внешних ресурсов; кнопки и логики JSON нет;
- отсутствие JS-исключений и ошибок консоли, отсутствие упоминаний демо-версии и прототипа в интерфейсе и экспортируемом отчёте.

## Для дальнейшей разработки

Условия и разборы новых номеров добавляются в `src/data.js`. HTML условий и решений — доверенный авторский контент; пользовательский ввод экранируется и в `innerHTML` не попадает. Подробные требования к данным и интерфейсу — в [SPEC.md](SPEC.md), [PRODUCT.md](PRODUCT.md) и [PLAN.md](PLAN.md).
