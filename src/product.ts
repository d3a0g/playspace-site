export const product = {
  ru: {
    features: [
      {
        id: 'library',
        title: 'Игровая библиотека',
        body: 'Соберите установленные игры из Steam, Epic Games и Riot в одной библиотеке. Игру из папки можно добавить по её EXE-файлу.',
        points: ['Поиск установленных игр', 'Коллекции и обложки', 'Профили запуска'],
      },
      {
        id: 'mods',
        title: 'Мастерская',
        body: 'Перед установкой посмотрите, какие зависимости нужны моду. Сравните две сборки Thunderstore и вернитесь к рабочей версии, если новая не подошла.',
        points: ['Каталог Thunderstore', 'Локальные ZIP-архивы', 'История сборок'],
      },
      {
        id: 'performance',
        title: 'Performance',
        body: 'Запишите две игровые сессии и сравните нагрузку на процессор, видеокарту и память. Доступность датчиков зависит от оборудования и драйверов.',
        points: ['Графики в реальном времени', 'История и сравнение', 'Экспорт в CSV и JSON'],
      },
      {
        id: 'doctor',
        title: 'PlaySpace Doctor',
        body: 'Если игра не запускается, проверьте путь к ней, компоненты Windows и журналы ошибок. Doctor покажет, откуда взят каждый результат и насколько он надёжен.',
        points: ['Быстрая и полная проверка', 'Рекомендации', 'Предпросмотр исправлений'],
      },
      {
        id: 'atmosphere',
        title: 'Atmosphere',
        body: 'Пусть оформление меняется вместе с сезонами или выберите любимую тему на весь год. Во время игры эффекты можно приостановить.',
        points: ['Сезонный календарь', 'Праздничные темы', 'Настройка снега и частиц'],
      },
      {
        id: 'live',
        title: 'Live Design',
        body: 'Обновляйте фоны, баннеры и цвета без переустановки лаунчера. PlaySpace проверяет подпись и совместимость пакета и сохраняет последнее рабочее оформление.',
        points: ['Фоны и баннеры', 'Цветовые акценты', 'Правила календаря'],
      },
      {
        id: 'saves',
        title: 'Сохранения и графика',
        body: 'Сделайте копию сохранений и проверьте её целостность. В поддерживаемых играх на Unreal Engine можно заранее увидеть изменения графики и вернуть прежние настройки.',
        points: ['Резервные копии', 'Профили графики', 'Восстановление настроек'],
      },
    ],
    faq: [
      {
        q: 'Что такое PlaySpace?',
        a: 'Это бесплатный игровой лаунчер для Windows. Из него можно запускать игры из разных магазинов, управлять модами, записывать показатели компьютера и искать причины сбоев.',
      },
      {
        q: 'Сколько стоит приложение?',
        a: 'Скачивание и все функции бесплатны. Обязательных подписок и платных преимуществ нет. Если хотите помочь развитию PlaySpace, можно добровольно поддержать проект через Robokassa.',
      },
      {
        q: 'Какие версии Windows поддерживаются?',
        a: 'Подойдут 64-разрядные Windows 10 версии 1809 или новее и Windows 11. Для интерфейса нужен Microsoft Edge WebView2 Runtime. Если его нет, установщик предложит загрузку через интернет. Для ZIP-версии установите WebView2 заранее.',
      },
      {
        q: 'Нужно ли устанавливать Steam отдельно?',
        a: 'Для самого PlaySpace и запуска локальных игр без привязки к Steam его клиент не нужен. Если игра требует Steam, установите клиент и войдите в свой аккаунт. Подписками и загрузками из Steam Workshop тоже управляет Steam.',
      },
      {
        q: 'Какие модификации поддерживаются?',
        a: 'Это зависит от игры. В мастерской доступны пакеты Thunderstore, совместимые ZIP-архивы и локальные моды для ряда стратегий Paradox. Для Teardown можно просматривать Steam Workshop и открывать страницу мода в Steam для подписки.',
      },
      {
        q: 'Как обновить PlaySpace?',
        a: 'В онлайн-режиме PlaySpace 2.4.1 и новее сообщает о доступном обновлении при запуске. В версии 2.4.0 или при отсутствии уведомления откройте «Настройки» → «Общие» → «Обновления» и нажмите «Проверить обновления». Перед установкой завершите игровые сессии. Для обновления вручную закройте лаунчер и запустите новый установщик поверх текущей версии.',
      },
      {
        q: 'Можно ли пользоваться PlaySpace без статистики?',
        a: 'Да. Сайт и лаунчер запрашивают согласие отдельно. На сайте откройте «Статистика сайта» внизу страницы и выберите «Отказаться». В лаунчере откройте «Настройки» → «Конфиденциальность» → «Аналитика и диагностика». Там же можно удалить отправленные данные. Сделайте это до сброса ID установки.',
      },
      {
        q: 'Где хранятся мои данные?',
        a: 'Откройте в Проводнике %LOCALAPPDATA%\\io.playspace.next.local. Здесь хранятся библиотека, настройки, резервные копии и записи Performance. ZIP-версия использует ту же папку. Перед копированием профиля закройте PlaySpace.',
      },
      {
        q: 'Как сообщить об ошибке?',
        a: 'Напишите в бот поддержки в Telegram или создайте обращение в GitHub Issues. Укажите версии PlaySpace и Windows, шаги до сбоя и текст ошибки. Перед отправкой удалите из отчётов и снимков экрана личные данные и ключи доступа.',
      },
      {
        q: 'Как изменить оформление?',
        a: 'В настройках откройте PlaySpace Atmosphere и выберите тему вручную или включите автоматическую смену по календарю. Там же можно отключить частицы и приостановить эффекты во время игры.',
      },
      {
        q: 'Как удалить PlaySpace?',
        a: 'Завершите работу PlaySpace через значок в области уведомлений. В параметрах Windows откройте «Приложения», найдите PlaySpace и выберите «Удалить». Для ZIP-версии удалите папку с распакованным приложением. Игры и локальный профиль хранятся отдельно.',
      },
    ],
  },
  en: {
    features: [
      {
        id: 'library',
        title: 'Game library',
        body: 'Bring installed games from Steam, Epic Games and Riot into one library. To add a game from a local folder, select its EXE file.',
        points: ['Game detection', 'Collections and cover art', 'Launch profiles'],
      },
      {
        id: 'mods',
        title: 'Workshop',
        body: 'Check which dependencies a mod needs before installing it. Compare two Thunderstore mod packs and restore a working version if a change goes wrong.',
        points: ['Thunderstore catalog', 'Local ZIP files', 'Mod pack history'],
      },
      {
        id: 'performance',
        title: 'Performance',
        body: 'Record two play sessions and compare CPU, GPU and memory usage. Available sensors depend on your hardware and drivers.',
        points: ['Live charts', 'Session history and comparison', 'CSV and JSON export'],
      },
      {
        id: 'doctor',
        title: 'PlaySpace Doctor',
        body: 'If a game won’t start, check its launch path, Windows components and error logs. Doctor shows the source of each finding and how confident it is.',
        points: ['Quick and full scans', 'Recommendations', 'Repair previews'],
      },
      {
        id: 'atmosphere',
        title: 'Atmosphere',
        body: 'Let your library change with the seasons or keep your favorite theme all year. You can pause effects while you play.',
        points: ['Seasonal calendar', 'Holiday themes', 'Snow and particle controls'],
      },
      {
        id: 'live',
        title: 'Live Design',
        body: 'Update backgrounds, banners and colors without reinstalling the launcher. PlaySpace checks each package for a valid signature and compatibility, then keeps the last working design available.',
        points: ['Backgrounds and banners', 'Accent colors', 'Calendar rules'],
      },
      {
        id: 'saves',
        title: 'Saves and graphics',
        body: 'Back up your saves and check the integrity of each copy. In supported Unreal Engine games, preview graphics changes and restore your previous settings.',
        points: ['Save backups', 'Graphics presets', 'Settings recovery'],
      },
    ],
    faq: [
      {
        q: 'What is PlaySpace?',
        a: 'PlaySpace is a free game launcher for Windows. Launch games from different stores, manage mods, record hardware performance and investigate crashes in one place.',
      },
      {
        q: 'How much does PlaySpace cost?',
        a: 'PlaySpace is free to download and use. All features are included, with no required subscriptions or paid perks. You can support development with a voluntary contribution through Robokassa.',
      },
      {
        q: 'Which versions of Windows are supported?',
        a: 'You need a 64-bit edition of Windows 10 version 1809 or later, or Windows 11. Both packages require Microsoft Edge WebView2 Runtime. Setup can download it over the internet if needed. Install it first if you use the ZIP version.',
      },
      {
        q: 'Do I need to install Steam separately?',
        a: 'You can use PlaySpace and launch standalone games without Steam. If a game requires Steam, install the Steam client and sign in. Steam also handles Steam Workshop subscriptions and downloads.',
      },
      {
        q: 'Which mods are supported?',
        a: 'Support varies by game. The Workshop handles Thunderstore packages, compatible local ZIP files and local mods for select Paradox games. For Teardown, browse Steam Workshop in PlaySpace and open the mod in Steam to subscribe.',
      },
      {
        q: 'How do I update PlaySpace?',
        a: 'In online mode, PlaySpace 2.4.1 and later let you know at startup when a new version is available. If you use 2.4.0 or see no notice, open Settings → General → Updates and select Check for updates. End your gaming sessions before installing. To update manually, close the launcher and run the latest installer over your current version.',
      },
      {
        q: 'Can I use PlaySpace without sharing statistics?',
        a: 'Yes. The website and launcher ask separately. On the site, open Site analytics in the footer and select Decline. In the launcher, open Settings → Privacy → Analytics and diagnostics. You can also delete uploaded data there. Do this before resetting your installation ID.',
      },
      {
        q: 'Where is my data stored?',
        a: 'Open %LOCALAPPDATA%\\io.playspace.next.local in File Explorer. This folder contains your library, settings, backups and Performance recordings. The ZIP version uses the same folder. Close PlaySpace before copying your profile.',
      },
      {
        q: 'How do I report a bug?',
        a: 'Contact the support bot on Telegram or open a GitHub issue. Include your PlaySpace and Windows versions, the steps to reproduce the problem and the error message. Remove personal details and access keys from any reports or screenshots before sharing them.',
      },
      {
        q: 'How do I change the theme?',
        a: 'Open PlaySpace Atmosphere in Settings. Pick a theme or switch themes automatically with the calendar. You can also turn off particles and pause effects during gameplay.',
      },
      {
        q: 'How do I uninstall PlaySpace?',
        a: 'Quit PlaySpace from the system tray. In Windows Settings, open Apps, find PlaySpace and choose Uninstall. If you used the ZIP version, delete the extracted application folder. Your games and local profile are stored separately.',
      },
    ],
  },
} as const
