# Поиск и продвижение PlaySpace

## Ссылки для публикаций

Скопируйте адрес ссылки RU или EN в нужной строке. В Telegram привязывайте его к словам «Скачать PlaySpace» или «Посмотреть возможности». В боте используйте текстовую ссылку или кнопку. Для нового размещения обновите `utm_content`, для другой кампании — `utm_campaign`. Исключите персональные данные и ключи доступа из адресов.

| Площадка и размещение | Русский | English |
| --- | --- | --- |
| YouTube · описание трейлера | [RU](https://d3a0g.github.io/playspace-site/?utm_source=youtube&utm_medium=video&utm_campaign=enter_your_space&utm_content=trailer_ru) | [EN](https://d3a0g.github.io/playspace-site/en/?utm_source=youtube&utm_medium=video&utm_campaign=enter_your_space&utm_content=trailer_en) |
| YouTube Shorts · профиль | [RU](https://d3a0g.github.io/playspace-site/?utm_source=youtube&utm_medium=short_video&utm_campaign=enter_your_space&utm_content=shorts_profile_ru) | [EN](https://d3a0g.github.io/playspace-site/en/?utm_source=youtube&utm_medium=short_video&utm_campaign=enter_your_space&utm_content=shorts_profile_en) |
| TikTok · профиль | [RU](https://d3a0g.github.io/playspace-site/?utm_source=tiktok&utm_medium=short_video&utm_campaign=enter_your_space&utm_content=bio_ru) | [EN](https://d3a0g.github.io/playspace-site/en/?utm_source=tiktok&utm_medium=short_video&utm_campaign=enter_your_space&utm_content=bio_en) |
| Telegram · пост | [RU](https://d3a0g.github.io/playspace-site/?utm_source=telegram&utm_medium=social&utm_campaign=enter_your_space&utm_content=post_ru) | [EN](https://d3a0g.github.io/playspace-site/en/?utm_source=telegram&utm_medium=social&utm_campaign=enter_your_space&utm_content=post_en) |
| VK · сообщество | [RU](https://d3a0g.github.io/playspace-site/?utm_source=vk&utm_medium=social&utm_campaign=enter_your_space&utm_content=community_ru) | [EN](https://d3a0g.github.io/playspace-site/en/?utm_source=vk&utm_medium=social&utm_campaign=enter_your_space&utm_content=community_en) |
| Reddit · публикация | [RU](https://d3a0g.github.io/playspace-site/?utm_source=reddit&utm_medium=social&utm_campaign=enter_your_space&utm_content=post_ru) | [EN](https://d3a0g.github.io/playspace-site/en/?utm_source=reddit&utm_medium=social&utm_campaign=enter_your_space&utm_content=post_en) |
| Discord · объявление | [RU](https://d3a0g.github.io/playspace-site/?utm_source=discord&utm_medium=social&utm_campaign=enter_your_space&utm_content=announcement_ru) | [EN](https://d3a0g.github.io/playspace-site/en/?utm_source=discord&utm_medium=social&utm_campaign=enter_your_space&utm_content=announcement_en) |
| Игровой форум · обзор | [RU](https://d3a0g.github.io/playspace-site/?utm_source=gaming_forum&utm_medium=referral&utm_campaign=enter_your_space&utm_content=review_ru) | [EN](https://d3a0g.github.io/playspace-site/en/?utm_source=gaming_forum&utm_medium=referral&utm_campaign=enter_your_space&utm_content=review_en) |

### Как оценивать результат

UTM-метки сами по себе не измеряют посещения. [Статистика сайта](ANALYTICS.md) по умолчанию отключена. Для включения требуется настроить сервер PlaySpace и получить согласие каждого посетителя. Сайт использует только разрешённые категории источника и кампании. Поле `utm_content` в запросы аналитики не включается. [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) сохраняет IP-адреса посетителей в целях безопасности.

Если площадка показывает число переходов, запишите его вместе с датой публикации. За тот же период можно сравнить изменение числа загрузок установщика и ZIP по данным GitHub Releases. В него могут входить повторные и автоматические скачивания, а также загрузки по прямой ссылке. Эти данные не позволяют достоверно определить конверсию отдельной публикации, число установок или уникальных пользователей.

## Google Search Console

1. В [Search Console](https://search.google.com/search-console/) добавьте [ресурс с префиксом в URL](https://support.google.com/webmasters/answer/34592?hl=ru) `https://d3a0g.github.io/playspace-site/`. Префикс включает обе языковые версии.
2. Выберите [подтверждение через HTML-файл](https://support.google.com/webmasters/answer/9008080?hl=ru). Скачайте файл для своего аккаунта и положите в `public/` без переименования и редактирования. Опубликуйте сайт. Убедитесь, что адрес файла под префиксом проекта отдаёт HTTP 200 и исходное содержимое без авторизации.
3. Подтвердите права в консоли. Сохраните файл в следующих сборках для повторных проверок. В разделе [«Файлы Sitemap»](https://support.google.com/webmasters/answer/7451001?hl=ru) отправьте [карту сайта](https://d3a0g.github.io/playspace-site/sitemap.xml). Если префикс уже заполнен, допишите только `sitemap.xml`.
4. Проверьте адреса [RU](https://d3a0g.github.io/playspace-site/) и [EN](https://d3a0g.github.io/playspace-site/en/) в инструменте проверки URL. Используйте адреса без UTM. Сверьте канонические URL с языком каждой страницы.

## Яндекс Вебмастер

[Яндекс принимает сайт с собственным доменом](https://yandex.ru/support/webmaster/ru/service/quick-start). Путь `/playspace-site/` — раздел хоста `d3a0g.github.io`. Файл подтверждения в этой папке не подтверждает права на корень хоста.

1. Когда доступен корень хоста, в [Вебмастере](https://webmaster.yandex.ru/) добавьте его HTTPS-адрес. Для текущей схемы это `https://d3a0g.github.io/`. Главная хоста должна отвечать кодом 200 или перенаправлять на доступную страницу. Если корень пока не обслуживается, отложите этот шаг до его настройки или [подключения своего домена](HOSTING.md).
2. Разместите [файл подтверждения](https://yandex.ru/support/webmaster/ru/service/rights) в корне сайта владельца хоста. Для `d3a0g.github.io` корнем управляет отдельный пользовательский сайт GitHub Pages. На собственном домене, где PlaySpace опубликован в корне, подойдёт папка `public/` этого проекта. Проверьте адрес файла из Вебмастера, подтвердите права и оставьте файл доступным.
3. В разделе [«Файлы Sitemap»](https://yandex.ru/support/webmaster/ru/indexing-options/sitemap) добавьте полный адрес карты сайта с актуальным хостом и путём. После обработки проверьте статус файла и отправьте главные страницы на переобход.

Поисковые роботы ищут [`robots.txt` в корне хоста](https://developers.google.com/crawling/docs/robots-txt/robots-txt-spec?hl=ru). Проектный файл `/playspace-site/robots.txt` не управляет обходом `d3a0g.github.io`. До появления доступа к корню отправляйте карту через доступные консоли. Подтверждение прав и отправка карты не гарантируют индексацию.
