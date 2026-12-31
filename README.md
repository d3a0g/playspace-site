# PlaySpace 2.5.0 Stable

[![PlaySpace 2.5.0 — New Year Update](public/stable-250/share.jpg)](https://d3a0g.github.io/playspace-site/)

[Официальный сайт](https://d3a0g.github.io/playspace-site/) · [English](https://d3a0g.github.io/playspace-site/en/) · [Скачать для Windows x64](https://d3a0g.github.io/playspace-site/download/) · [История версий](https://d3a0g.github.io/playspace-site/updates/)

PlaySpace объединяет игры из разных магазинов в одной библиотеке. Лаунчер помогает управлять модами, сохранять резервные копии, настраивать графику поддерживаемых игр и проверять производительность ПК. Локальные инструменты бесплатны и работают без входа в PlaySpace.

В этом репозитории находится код официального сайта. **Текущая версия приложения — 2.5.0 Stable.** В [публичной ветке клиента](https://github.com/d3a0g/LauncherPlaySpace) размещён исходный код **2.4.1**. Чтобы установить 2.5.0, скачайте [готовый выпуск](https://github.com/d3a0g/playspace-releases/releases/tag/v2.5.0).

## Начало работы

1. На [странице загрузки](https://d3a0g.github.io/playspace-site/download/) выберите установщик Setup или архив ZIP. Проверьте сумму SHA-256 по инструкции на странице. Архив распакуйте в отдельную папку.
2. Откройте библиотеку и нажмите «Найти игры на ПК». Если нужной игры нет, укажите её EXE через «Добавить игру».
3. Пометьте любимые игры звёздочкой. Для запуска некоторых игр потребуется клиент магазина.

[Руководство 2.5.0 на русском](https://github.com/d3a0g/LauncherPlaySpace/blob/main/docs/2.5.0/GUIDE_RU.md) · [English guide](https://github.com/d3a0g/LauncherPlaySpace/blob/main/docs/2.5.0/GUIDE_EN.md) · [Вопросы и ответы](https://d3a0g.github.io/playspace-site/#faq)

[PlaySpace Community](https://d3a0g.github.io/playspace-site/community-plus/) готовится к открытию. Вход и социальные функции временно недоступны. Продажи Community Plus закрыты.

## Что посмотреть на сайте

- [Возможности](https://d3a0g.github.io/playspace-site/#features) знакомят с мастерской, диагностикой, Smart Optimize и сохранениями.
- [Галерея](https://d3a0g.github.io/playspace-site/#gallery) показывает интерфейс 2.5.0 с демонстрационной библиотекой. Нажмите на снимок, листайте стрелками и закройте просмотр клавишей Esc.
- В [PlaySpace Atmosphere](https://d3a0g.github.io/playspace-site/#themes) можно сравнить шесть вариантов оформления. Выбор меняет только предпросмотр на сайте.
- Поиск по [вопросам](https://d3a0g.github.io/playspace-site/#faq) и [истории версий](https://d3a0g.github.io/playspace-site/updates/) выполняется в браузере.

## Эффекты и обои

С 1 декабря по 14 января включительно ежедневная сборка включает зимнее оформление по UTC. Потяните за кольцо справа от гирлянды или нажмите на него, чтобы переключить огни. Кнопка со снежинкой на первом экране включает и выключает снег. При системной настройке уменьшенного движения снег по умолчанию выключен.

[«Первый снег»](https://d3a0g.github.io/playspace-site/#wallpaper) доступен круглый год на обоих языках. Видео загружается по нажатию. Для установки обоев через Мастерскую Steam нужен Wallpaper Engine.

## Локальная сборка

Используйте Node.js 24 и npm. Выполните в корне этого репозитория.

```sh
npm ci
npm run dev
```

Перейдите по выведенному в терминале адресу с префиксом `/playspace-site/`. Для запуска достаточно [сохранённого снимка релизов](src/releases.json). Личный токен не требуется. После правок выполните сборку ещё раз и обновите страницу.

## Проверки и публикация

Содержимое главной страницы находится в [Home.tsx](src/Home.tsx), навигация и помощь в [Shell.tsx](src/Shell.tsx), описания функций и FAQ в [product.ts](src/product.ts), загрузки и журнал версий в [Secondary.tsx](src/Secondary.tsx). Обновляйте обе локализации и [метаданные](src/site.ts) вместе. [Снимки и обложка выпуска](public/stable-250) хранятся на сайте.

Перед публикацией получите свежие данные GitHub и проверьте итоговые страницы.

```sh
npm run refresh
npm run typecheck
npm test
npm run build
npm run check
```

Запустите `npm run preview`, затем в другом терминале `npm run smoke`. По умолчанию используется изолированный браузер Edge. Для Chrome задайте `BROWSER_CHANNEL=chrome`, для собственного Chromium укажите путь в `BROWSER_EXECUTABLE`. Отчёты сохраняются в `test-results/`.

[GitHub Pages](.github/workflows/pages.yml) собирает сайт после изменений в `main`, по расписанию и при ручном запуске. Перед развёртыванием проверяются обе локализации, ссылки, сборка и архив документов. Не отправляйте в Git локальные отчёты, файлы приложения или ключи.

Сайт учитывает скачивания установщика и ZIP из официального репозитория файлов. В выпуске 2.5.0 два адреса ведут к одному и тому же установщику. На сайте используется `PlaySpace-2.5.0-Setup.exe`, в автообновлении и SHA256SUMS.txt — `LauncherPlaySpace-2.5.0-Setup.exe`. Сборка сверяет размеры и SHA-256 обеих копий. Счётчик суммирует загрузки с обоих адресов и ZIP, включая повторы и автоматические обновления. Он не показывает число пользователей.

Сайт сохраняет выбранный язык в браузере. Отправка статистики PlaySpace отключена. Сайт не принимает платежи.

[Документация](https://github.com/d3a0g/LauncherPlaySpace/blob/main/docs/README.md) · [Данные PlaySpace](https://github.com/d3a0g/LauncherPlaySpace/blob/main/docs/PRIVACY.md) · [Лицензии ресурсов](public/NOTICES.txt) · [Размещение](docs/HOSTING.md) · [Сообщить об ошибке](https://github.com/d3a0g/LauncherPlaySpace/issues) · [Новости](https://t.me/LauncherPlaySpace)
