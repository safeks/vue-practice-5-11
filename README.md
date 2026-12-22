# Практические и домашние задания по курсу Vue 3 + Quasar (Занятия 5–11)

В репозитории собраны выполненные задания по каждому занятию курса в отдельных папках Quasar-проектов (`Vue 3` + `<script setup>` + `Quasar v2` + `@quasar/app-vite`).

**Опубликованная версия итогового проекта (`session-11`) на GitHub Pages:** https://safeks.github.io/vue-practice-5-11/  
*(собрана с `API_URL=demo` — встроенный демо-адаптер Axios с сохранением в `localStorage`, вход: `teacher` / `12345`; локально по умолчанию используется `http://localhost:3000`)*

## Структура репозитория

| Папка | Тема занятия | Что реализовано |
| --- | --- | --- |
| [`session-05`](./session-05) | Таблицы, диалоги и уведомления в Quasar | Страница «Студенты» (`q-table`, колонки «Группа» и «Добавлен» с `format`, сортировка по умолчанию по оценке ↓, быстрое изменение оценки через `$q.dialog` prompt, `StudentDialog`, `Notify`, `Dialog`, `localStorage`) + отдельная страница «Каталог книг» (`/books`) с флажком «Прочитана» в таблице. |
| [`session-06`](./session-06) | Маршрутизация — Vue Router | `MainLayout` с боковым меню, именованные маршруты (`/`, `/students`, `/students/:id`, `/about`, 404), поиск по имени через `computed`, кнопки «Предыдущий / Следующий» и автоматический редирект через 3 секунды при несуществующем ID. |
| [`session-07`](./session-07) | Управление состоянием — Pinia | Единое хранилище `useStudentsStore` с сохранением в `localStorage`, перенос таблицы, статистики и страницы деталей на Pinia (`storeToRefs`), геттеры `failedCount` и `bestStudent`, action «Повысить оценку на 5» (до 100). |
| [`session-08`](./session-08) | Работа с REST API | `json-server@0.17.4` (`db.json`, `npm run api`), модуль `src/services/studentsApi.js` на `axios`, асинхронные actions CRUD и повышение оценки через `PATCH`, индикаторы `loading`/`saving`, баннер ошибок с повтором и сохранение формы при сбое. |
| [`session-09`](./session-09) | Расширенные формы и защита страниц | Расширенная форма (`q-select`, `q-date`, `q-option-group`), два зависимых правила валидации (причина отчисления при `expelled`, дата окончания академ. отпуска при `leave`), учебная авторизация (`users` в `db.json`, `auth` store), блокировка кнопки «Войти» на 10 сек после 3 ошибок, имя пользователя в шапке и защита маршрутов (`beforeEach`). |
| [`session-10`](./session-10) | Дизайн и адаптивность | Адаптивная сетка и 3 режима списка студентов (таблица / карточки / компактный `q-list`), тёмная тема с режимами `Светлая` / `Тёмная` / `Авто` (`ui` store), вкладки `q-tabs` с синхронизацией `?tab=...` и пошаговая форма `q-stepper`. |
| [`session-11`](./session-11) | Сборка, публикация и подготовка проекта | Итоговая версия Student Management System: `API_URL` через `build.env`, единый `src/api/index.js`, `createWebHashHistory`, `publicPath` и скрипт `deploy` для GitHub Pages, материалы к защите в [`session-11/ARCHITECTURE.md`](./session-11/ARCHITECTURE.md). |

## Запуск любого проекта локально

```bash
cd session-11   # или session-05 ... session-10
npm install
npm run dev
```

Для проектов с REST API (`session-08` – `session-11`) во втором терминале запустите учебный JSON Server:

```bash
cd session-11
npm run api
```

Учебные учётные данные для входа (`session-09` – `session-11`):
- **Логин:** `teacher`
- **Пароль:** `12345`

## Сборка production-версии (`session-11`)

```bash
cd session-11
npm run build
```

Для сборки с внешним API:

```bash
API_URL=https://my-json-server.typicode.com/username/repo npm run build
```
