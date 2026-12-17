# База знаний для ИИ · DEPALAW

Материалы для работы юриста в своём ИИ. Выпуск 0.3.0. Содержит 25 промптов, 7 навыков, 6 постоянных ролей и 14 инструкций. [DEPALAW](https://depalaw.ru/?utm_source=github&utm_medium=referral&utm_campaign=knowledge).

## Первая проверка

1. Скопируйте [задание о двух редакциях договора](exercises/revision.md) целиком в новый чат. Передавать документы клиента не нужно.
2. Откройте [разбор](examples/revision.md). Важен момент, с которого стороны считают срок оплаты. Проверьте цитату и вывод помощника.
3. Для своей задачи возьмите [чистый промпт](prompts/revision.md). Для постоянной работы [настройте проект или навык](guides/start.md). Для поиска прямо из помощника [подключите MCP](guides/mcp.md).

## Выберите задачу

- [Протокол разногласий](kits/contracts.md) · [Таблица с примером](tables/depalaw-contracts.xlsx)
- [Таблица доказательств](kits/disputes.md) · [Таблица с примером](tables/depalaw-disputes.xlsx)
- [Сверка перед претензией](kits/supply.md) · [Таблица с примером](tables/depalaw-supply.xlsx)
- [Проверка требований правообладателя](kits/rights.md) · [Таблица с примером](tables/depalaw-rights.xlsx)
- [Карта обработки персональных данных](kits/website.md) · [Таблица с примером](tables/depalaw-website.xlsx)
- [Журнал проверки ответов ИИ](kits/team.md) · [Таблица с примером](tables/depalaw-team.xlsx)

Все ситуации вымышлены. До передачи данных проверьте полномочия, доступ и правила работы с выбранным сервисом. Ссылки на depalaw.ru/ai/ в метаданных служат адресами для будущей публикации. В этой версии пользуйтесь внутренними ссылками на файлы.

## Каталог

### Договоры

[С чего начать](kits/contracts.md)

- [Сравнить две редакции договора](prompts/revision.md) · [Задание](exercises/revision.md) · [Разбор](examples/revision.md)
- [Проверить договор поставки](prompts/contract.md) · [Задание](exercises/contract.md) · [Разбор](examples/contract.md)
- [Составить реестр обязательств](prompts/obligations.md) · [Задание](exercises/obligations.md) · [Разбор](examples/obligations.md)
- [Составить протокол разногласий](prompts/protocol.md) · [Задание](exercises/protocol.md) · [Разбор](examples/protocol.md)
- [Проверить условия соглашения о конфиденциальности](prompts/nda.md) · [Задание](exercises/nda.md) · [Разбор](examples/nda.md)
- [Договоры покупателя](skills/depalaw-contract-desk/SKILL.md)
- [Переговоры и конфиденциальность](skills/depalaw-terms-desk/SKILL.md)
- [Помощник по договорам](agents/negotiator.md)
- [Как подготовить протокол разногласий к переговорам](guides/negotiation-plan.md)
- [Что проверить покупателю в договоре поставки](guides/supply-contract-check.md)

### Судебные споры

[С чего начать](kits/disputes.md)

- [Собрать хронологию спора](prompts/timeline.md) · [Задание](exercises/timeline.md) · [Разбор](examples/timeline.md)
- [Найти пробелы в доказательствах](prompts/proof.md) · [Задание](exercises/proof.md) · [Разбор](examples/proof.md)
- [Разобрать судебный акт](prompts/judgment.md) · [Задание](exercises/judgment.md) · [Разбор](examples/judgment.md)
- [Проверить ссылки в ответе ИИ](prompts/citations.md) · [Задание](exercises/citations.md) · [Разбор](examples/citations.md)
- [Запросить недостающие документы](prompts/request.md) · [Задание](exercises/request.md) · [Разбор](examples/request.md)
- [Разобрать возражения оппонента](prompts/objections.md) · [Задание](exercises/objections.md) · [Разбор](examples/objections.md)
- [Сопоставить акты по одному делу](prompts/instances.md) · [Задание](exercises/instances.md) · [Разбор](examples/instances.md)
- [Материалы спора](skills/depalaw-dispute-file/SKILL.md)
- [Помощник по спорам](agents/case-analyst.md)
- [Как подготовить таблицу возражений по материалам дела](guides/dispute-plan.md)
- [Как проверить хронологию спора, которую составил ИИ](guides/evidence-trace.md)

### Претензионная работа

[С чего начать](kits/supply.md)

- [Сверить поставки и оплату](prompts/supply.md) · [Задание](exercises/supply.md) · [Разбор](examples/supply.md)
- [Сверить возврат и корректировку цены](prompts/returns.md) · [Задание](exercises/returns.md) · [Разбор](examples/returns.md)
- [Проверить сумму в проекте претензии](prompts/claim-check.md) · [Задание](exercises/claim-check.md) · [Разбор](examples/claim-check.md)
- [Сверка поставок](skills/depalaw-payment-review/SKILL.md)
- [Помощник по расчётам с поставщиками](agents/supply-analyst.md)
- [Как проверить расчёт перед отправкой претензии по поставке](guides/payment-trail.md)
- [Как сверить поставки и оплату перед претензией](guides/supply-payment-map.md)

### Интеллектуальные права

[С чего начать](kits/rights.md)

- [Проверить цепочку перехода исключительного права](prompts/rights-transfer.md) · [Задание](exercises/rights-transfer.md) · [Разбор](examples/rights-transfer.md)
- [Проверить пределы лицензионного договора](prompts/license.md) · [Задание](exercises/license.md) · [Разбор](examples/license.md)
- [Подготовить ответ на претензию о нарушении прав](prompts/ip-response.md) · [Задание](exercises/ip-response.md) · [Разбор](examples/ip-response.md)
- [Проверка претензий правообладателей](skills/depalaw-rights-desk/SKILL.md)
- [Помощник юриста по интеллектуальным правам](agents/rights-analyst.md)
- [Как проверить претензию о нарушении исключительного права](guides/rights-chain.md)

### Персональные данные

[С чего начать](kits/website.md)

- [Проследить путь заявки с сайта](prompts/website.md) · [Задание](exercises/website.md) · [Разбор](examples/website.md)
- [Проверить обезличивание текста](prompts/redaction.md) · [Задание](exercises/redaction.md) · [Разбор](examples/redaction.md)
- [Проверить удаление копий заявки](prompts/copies.md) · [Задание](exercises/copies.md) · [Разбор](examples/copies.md)
- [Сопоставить поля формы и CRM](prompts/fields.md) · [Задание](exercises/fields.md) · [Разбор](examples/fields.md)
- [Данные на сайте](skills/depalaw-data-route/SKILL.md)
- [Помощник по проверке форм сайта](agents/data-steward.md)
- [Как собрать факты для юридической проверки персональных данных на сайте](guides/form-audit.md)
- [Как составить карту данных формы на сайте](guides/website-data-map.md)

### ИИ в юридическом отделе

[С чего начать](kits/team.md)

- [Объяснить риски руководителю](prompts/brief.md) · [Задание](exercises/brief.md) · [Разбор](examples/brief.md)
- [Сравнить два ответа помощников](prompts/compare-ai.md) · [Задание](exercises/compare-ai.md) · [Разбор](examples/compare-ai.md)
- [Исправить промпт после ошибки](prompts/prompt-repair.md) · [Задание](exercises/prompt-repair.md) · [Разбор](examples/prompt-repair.md)
- [Контроль качества ответов](skills/depalaw-answer-review/SKILL.md)
- [Редактор юридических ответов ИИ](agents/quality-editor.md)
- [С чего начать](guides/start.md)
- [Подключение MCP](guides/mcp.md)
- [Как проверить промпт юридического отдела до внедрения](guides/test-design.md)
- [Как выбрать первую задачу для ИИ в юридическом отделе](guides/first-ai-process.md)
- [Как организовать доступ к документам в ИИ-пилоте](guides/ai-data-access.md)

## Работа без сайта

Обычные файлы Markdown и Excel открываются без установки коннектора. С Node.js 22 или новее можно выполнить команды из корня комплекта.

```sh
node scripts/depa.mjs search "протокол разногласий"
node scripts/depa.mjs example protocol
node scripts/depa.mjs check protocol
node scripts/depa.mjs reconcile examples/supply-partial.json
```

Команда example выдаёт только задание. Команда check показывает разбор. Команда reconcile считает по структурированным данным в копейках. [Формат данных и ограничения сверки](rules/supply.md).

## Локальная проверка

Из распакованного каталога запустите `node scripts/ai-verify.mjs` (Node.js 22 или новее). Установка npm-пакетов не требуется. Проверяются комплект, локальный поиск, выдача промптов MCP и сверка по 12 учебным наборам. Эти тесты проверяют работу программы. Оценивать ответы своего помощника можно отдельно.

## Как сравнить ответы помощников

1. Откройте [первое задание](evaluation/inputs/01.md). Отправьте только его в новый чат. Для каждого из 12 заданий в папке evaluation/inputs начинайте отдельный диалог. Оставьте папку с ответами за пределами проекта, который видит помощник.
2. Запишите модель, дату, сумму и время в [таблицу проверки](evaluation/scorecard.csv). При импорте выберите кодировку UTF-8 и разделитель «точка с запятой». Для второй модели сохраните отдельную копию таблицы.
3. Откройте [контрольные ответы](evaluation/answers.md). По каждому критерию отметьте 1 при совпадении и 0 при ошибке. Пустая ячейка означает, что результат не проверен. Засчитывайте пример только при верном остатке, правильном разборе исключений и точных ссылках. Фиксируйте причину ошибки даже при совпадении суммы. Время замеряйте с подготовки задания до последней правки после проверки.

В [наборах для сверки](evaluation/supply-cases.json) суммы указаны в копейках. В поле input лежат исходные данные, в expected контрольный результат. Для независимого прогона давайте модели только входные данные. Отдельно проверяйте идентификаторы источников.

Для локального MCP замените путь в mcp.example.json на абсолютный путь к scripts/ai-library-mcp.mjs. Поддерживаются search, fetch и список промптов в клиентах с prompts/list и prompts/get. Поиск по словам, названиям и кодам выполняется в этой версии базы. Файлы пользователя не читаются. Обновляйте комплект вручную.

Материалы подготовила команда DEPALAW. Формат ссылки приведён в CITATION.cff. Условия дальнейшего распространения требуют согласования с правообладателем.
