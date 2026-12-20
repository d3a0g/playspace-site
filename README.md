# Официальный сайт PlaySpace

[Открыть сайт](https://d3a0g.github.io/playspace-site/) · [English](https://d3a0g.github.io/playspace-site/en/) · [Скачать лаунчер](https://d3a0g.github.io/playspace-site/download/) · [История версий](https://d3a0g.github.io/playspace-site/updates/)

PlaySpace объединяет игровую библиотеку, моды, мониторинг и диагностику на Windows. Лаунчер бесплатен. [Исходники клиента](https://github.com/d3a0g/LauncherPlaySpace) и [файлы выпусков](https://github.com/d3a0g/playspace-releases/releases) хранятся отдельно.

![PlaySpace — Enter Your Space](public/share.jpg)

## Локальный запуск

Установите Node.js 24 и npm. Команды выполняются в корне этого репозитория.

```sh
npm ci
npm run dev
```

Команда собирает статический сайт и запускает предпросмотр. Откройте адрес с префиксом `/playspace-site/` из терминала. После изменения исходников повторите `npm run build` и обновите вкладку. Для локальной работы достаточно сохранённого снимка релизов. Личные токены не требуются.

## Изменить сайт и опубликовать

1. Создайте ветку от свежей `main`. Меняйте обе локализации вместе. В [Home.tsx](src/Home.tsx) находятся первый экран, галерея, темы и Roadmap. В [product.ts](src/product.ts) собраны возможности и FAQ. Общая навигация и помощь находятся в [Shell.tsx](src/Shell.tsx), загрузки и версии в [Secondary.tsx](src/Secondary.tsx).
2. При необходимости обновите [метаданные](src/site.ts), [снимки](docs/SCREENS.md) и [трейлер](docs/TRAILER.md). Проверьте формулировки по [документации продукта](docs/PRODUCT.md). Сохраняйте доступные с клавиатуры действия и поддержку уменьшенного движения.
3. Проверьте сборку и страницы. В PowerShell при ограничении запуска сценариев используйте `npm.cmd` вместо `npm`.

```sh
npm run typecheck
npm test
npm run build
npm run check
```

4. В одном терминале запустите `npm run preview`, во втором — `npm run smoke`. Нужен установленный Edge. Для Chrome задайте переменную окружения `BROWSER_CHANNEL=chrome`. Результаты записываются в `test-results/`. Для проверки опубликованного сайта выполните `npm run smoke -- https://d3a0g.github.io/playspace-site/`. Сценарий открывает плеер, установщик и ZIP не скачивает.
5. Отправьте проверенные изменения и влейте их в `main`. [GitHub Actions](https://github.com/d3a0g/playspace-site/actions/workflows/pages.yml) обновит релизы, проверит TypeScript и тесты, соберёт HTML, проверит ссылки и опубликует только `dist/`. При ошибке сборки остаётся предыдущая публикация. Для отката сайта используйте `git revert` ошибочного коммита и новую сборку.

## Обновить версию или счётчик

[Workflow](.github/workflows/pages.yml) запускается при изменении `main`, по кнопке **Run workflow** и ежедневно по расписанию в 03:27 UTC. Для внеплановой синхронизации достаточно ручного запуска из `main`. Время старта зависит от очереди GitHub. Данные записываются на время сборки, автоматических коммитов нет.

Для нового релиза добавьте проверенные русскую и английскую аннотации в [скрипт](scripts/releases.mjs), запустите `npm run refresh`, проверьте снимок и повторите тесты. В [описании методики](docs/RELEASES.md) указаны допустимые пакеты, исключения и порядок проверки SHA-256. Загрузки включают повторы и автоматические обновления, по ним нельзя определить аудиторию или конверсию сайта.

## Архитектура и эксплуатация

React и TypeScript формируют HTML на этапе сборки. Vite собирает локальный CSS, шрифт и небольшой модуль для интерактивных элементов. Готовые страницы открываются по прямым адресам без сервера приложения. Переключатель языка сохраняет предпочтение в `localStorage`. MP4 загружается по нажатию. Сайт не принимает платежи. По умолчанию статистика отключена. В сборке с адресом PlaySpace Analytics отправка начинается только после явного согласия посетителя. Изменить решение можно внизу любой страницы в разделе «Статистика сайта». У лаунчера отдельные настройки.

- [Бесплатное размещение, ограничения Pages и переход на свой домен](docs/HOSTING.md)
- [Добровольная статистика сайта, правила подсчёта и локальная проверка RU/EN](docs/ANALYTICS.md)
- [Конфиденциальность](https://github.com/d3a0g/LauncherPlaySpace/blob/main/docs/2.4.1/PRIVACY_POLICY_RU.md) · [Privacy policy](https://github.com/d3a0g/LauncherPlaySpace/blob/main/docs/2.4.1/PRIVACY_POLICY_EN.md)
- [UTM-ссылки, Google Search Console и Яндекс Вебмастер](docs/PROMOTION.md)
- [Исходный логотип](https://github.com/d3a0g/LauncherPlaySpace/blob/main/PlaySpaceNext/public/playspace.png), [сезонные фоны клиента](https://github.com/d3a0g/LauncherPlaySpace/tree/main/PlaySpaceNext/public/atmosphere) и [лицензии](public/NOTICES.txt). Космический фон первого экрана создан для сайта с помощью генератора изображений. Интерфейс показан на снимках настоящего приложения с демонстрационной библиотекой.
- [Сообщество](https://t.me/LauncherPlaySpace) · [Техническая поддержка](https://t.me/PlaySpaceSupport_bot) · [Поддержать проект через Robokassa](https://github.com/d3a0g/LauncherPlaySpace/blob/main/docs/support/README.md)
