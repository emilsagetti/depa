import { practiceGuides } from './practiceGuides.mjs';
import { practiceKits, workbookUrl, practiceZip, guideDownload } from './practiceKits.mjs';
import { tasks, skills, agents, promptText, assistantText, skillText, skillZip, taskById } from './materials.mjs';
import { setupGuides, mcpConfig, mcpTest } from './setup.mjs';
import { buyerRules, supplyRules, websiteRules, PACK_VERSION } from './workflows.mjs';

export const SITE = 'https://depalaw.ru';
export const KIT_URL = `/ai-kit/depalaw-legal-workflows-v${PACK_VERSION}.zip`;
export const SCORECARD_URL = `/ai-kit/depalaw-check-v${PACK_VERSION}.csv`;
export const RELEASE_DATE = '2026-12-17';

export const topics = practiceKits.map(({ id, title }) => ({ id, title }));

export const guides = [
  ...practiceGuides,
  {
    id: 'evidence-trace', topic: 'disputes', title: 'Как проверить хронологию спора, которую составил ИИ',
    description: 'На примере переписки об отгрузке разбираем три даты, две версии передачи груза и один вопрос перевозчику.',
    keywords: 'факт источник хронология спор события письмо таблица доказательства',
    scenario: '/ai/case-timeline/', rules: [],
    sections: [
      { id: 'dates', title: 'Какая дата попала в таблицу?', text: 'В письме от 3 марта поставщик обещает отгрузить товар 5 марта. В письме от 6 марта он сообщает, что передал груз накануне. В акте от 7 марта перевозчик указывает приём 6 марта. Начните с трёх отдельных строк и оставьте для каждой место под дату документа и дату события.' },
      { id: 'authors', title: 'Кто подтверждает передачу?', text: 'Первая строка отражает план. Во второй поставщик относит передачу к 5 марта. В третьей перевозчик называет 6 марта. Если в ответе написано только «отгрузка 5 марта», потеряна версия перевозчика. Попросите привести оба фрагмента с авторами.' },
      { id: 'match', title: 'Об одной ли партии идёт речь?', text: 'Сверьте номер заказа, накладную, количество мест и транспортный документ. Передача на складе и приём в терминале могут быть разными действиями. Уточните у перевозчика, какое событие он зафиксировал и к какой партии оно относится.' },
      { id: 'sample', title: 'Как оставить расхождение в итоговой записке', text: '«Поставщик в письме от 6 марта указывает на передачу 5 марта. В акте № 8 от 7 марта датой приёма названо 6 марта. Нужно сверить партию и место передачи по транспортному документу». Такая запись сохраняет обе версии до проверки.' },
    ],
  },
  {
    id: 'supply-payment-map', topic: 'supply', title: 'Как сверить поставки и оплату перед претензией',
    description: 'Показываем, как связать УПД, платежи и возвраты, сделать расчёт проверяемым и сохранить спорные суммы отдельно.',
    keywords: 'долг задолженность сверка неоплаченные поставки оплата накладные выписка расчёт претензия упд',
    scenario: '/ai/supply-claims/', rules: supplyRules,
    sections: [
      { id: 'table', title: 'Сделайте по одной строке на поставку', text: 'Начните с договора, приложений и первичных документов. Для каждой поставки запишите номер УПД или накладной, сумму и источник, подтверждающий передачу. Рядом добавьте платежи и возвраты. Укажите строку выписки и пункт документа о возврате: другой юрист сможет повторить расчёт по тем же данным.' },
      { id: 'allocation', title: 'Проверьте назначение платежа', text: 'Если в выписке указан один УПД и номер совпадает с первичным документом, в учебном примере платеж можно связать с поставкой. Формулировку «за товар» оставьте отдельной строкой и проверьте договор, переписку и данные учёта. Если связь подтверждается несколькими документами, зафиксируйте их в расчёте.' },
      { id: 'example', title: 'Пример с двумя УПД', text: 'Первый УПД на 180 000 ₽, второй на 120 000 ₽. Выписка подтверждает платёж 75 000 ₽ с номером первого УПД. Ещё 40 000 ₽ пришли с общим назначением. Остаток по сопоставленным строкам составляет 225 000 ₽. По второму платежу юрист проверяет, как его учитывать и изменит ли он итоговую сумму.' },
      { id: 'review', title: 'Передайте на проверку вместе с источниками', text: 'Приложите список исключённых строк, расхождений и версий договора. Для неподписанного УПД укажите, какие подтверждения передачи ещё можно найти. Юрист проверяет правила зачёта, срок и основания требований по материалам конкретного дела.' },
    ],
  },
  {
    id: 'supply-contract-check', topic: 'contracts', title: 'Что проверить покупателю в договоре поставки',
    description: 'Четыре проверки проекта договора: спецификация, срок поставки, возврат аванса и порядок фиксации недостатков.',
    keywords: 'проверка договора поставки покупатель вернуть аванс приёмка дефекты сроки спецификация договор',
    scenario: '/ai/contract-review/', rules: buyerRules,
    sections: [
      { id: 'specification', title: 'Сверьте договор со спецификацией', text: 'Попросите последнюю согласованную спецификацию. Сопоставьте в ней наименование, количество, цены и порядок заказа. Если документы говорят разное, выясните, какой из них стороны используют в работе, и предложите закрепить приоритет в тексте.' },
      { id: 'advance', title: 'Проверьте возврат аванса', text: 'Найдите в проекте условия о предоплате. Уточните у команды, какие события должны запускать возврат и как подтвердить размер остатка. Зафиксируйте предложение о сроке возврата и документы, по которым стороны будут сверяться.' },
      { id: 'acceptance', title: 'Пройдите процесс приёмки с сотрудником склада', text: 'Проверьте, когда он видит товар, кто подписывает документы и как передаются замечания. Сопоставьте фактические действия с договорными сроками и каналом уведомлений. Для скрытых недостатков разберите отдельный пример.' },
      { id: 'handoff', title: 'Сохраните вопросы в привязке к пунктам', text: 'В таблице оставьте номер пункта, его формулировку, вопрос к закупкам и предложенное действие. Если условие вынесено в приложение, зафиксируйте также версию приложения. Это упростит повторную проверку после правок контрагента.' },
    ],
  },
  {
    id: 'website-data-map', topic: 'website', title: 'Как составить карту данных формы на сайте',
    description: 'На примере Tilda, CRM и корпоративной почты прослеживаем путь учебной заявки и проверяем, где остаются её копии.',
    keywords: 'персональные данные заявки сайт карта данных tilda тильда crm формы почта 152-фз конструктор хранение',
    scenario: '/ai/website-data/', rules: websiteRules,
    references: [
      { title: 'Поля и настройки форм в Tilda', url: 'https://help-ru.tilda.cc/forms/settings' },
      { title: 'Подключение Tilda CRM', url: 'https://help-ru.tilda.cc/tilda-crm' },
      { title: 'Получение заявки на email', url: 'https://help-ru.tilda.cc/forms/email' },
    ],
    sections: [
      { id: 'inventory', title: 'Начните с одной формы', text: 'Запишите адрес страницы, назначение формы, её поля и отметьте обязательные. Просмотрите настройки как посетитель и как администратор. Одна форма может вести в несколько сервисов, даже если на сайте все формы выглядят одинаково.' },
      { id: 'trace', title: 'Проследите учебную заявку в CRM и почте', text: 'Согласуйте время проверки и используйте тестовые значения. Сверьте, где появилась заявка, какие поля передались и появился ли дубль. В учебной схеме Tilda создаёт карточку в CRM и отправляет письмо в общий ящик. У этих двух копий могут отличаться владельцы и сроки хранения.' },
      { id: 'access', title: 'Проверьте получателей и копии', text: 'Для каждого места хранения добавьте владельца, перечень ролей с доступом и источник, который подтвердил передачу. Если после изменения статуса CRM запускает автоматизацию, пройдите по этому маршруту отдельно.' },
      { id: 'reuse', title: 'Используйте карту при подготовке документов', text: 'Передайте юристу карту вместе со списком вопросов по доступу, хранению и удалению. При подключении новой формы или интеграции обновите маршрут и повторите тест. Для подбора документов по настройкам сайта есть отдельный опрос DEPALAW.' },
    ],
  },
  {
    id: 'first-ai-process', topic: 'team', title: 'Как выбрать первую задачу для ИИ в юридическом отделе',
    description: 'От одного повторяемого действия до пилота: выбор задачи, учебные комплекты, эталон и проверка результата юристом.',
    keywords: 'внедрение ии юридический отдел автоматизация legaltech пилот юристы команда первый процесс сценарий',
    scenario: '/ai/evaluation/', rules: [],
    sections: [
      { id: 'choose', title: 'Выберите задачу с понятным результатом', text: 'Посмотрите, какие операции повторялись несколько раз за месяц и съедали время юристов. Зафиксируйте вход и результат. Например, на входе четыре вида документов по одному делу. На выходе таблица поставок и платежей со ссылками на источники.' },
      { id: 'benchmark', title: 'Подготовьте эталон до запуска', text: 'Соберите учебные пакеты. Включите обычный случай и ситуации, где надо оставить вопрос открытым: нечитаемый скан, дублирующийся УПД, неизвестное назначение платежа. Юрист готовит эталон, а второй проверяет спорные места и подтверждает критерии сравнения.' },
      { id: 'measure', title: 'Измерьте полное время работы', text: 'Замерьте подготовку вручную, затем подготовку с инструментом и проверку результата человеком. Запишите пропуски, неверные суммы и ссылки на неподходящие источники. Сохраните несколько пакетов, которые команда увидит только на итоговом тесте.' },
      { id: 'decision', title: 'Договоритесь, когда продолжать пилот', text: 'До начала назовите ошибки, при которых поставите пилот на паузу. Отследите, возвращается ли команда с новыми пакетами после первой демонстрации. Решение о расширении принимайте по качеству и полному времени работы.' },
    ],
  },
  {
    id: 'ai-data-access', topic: 'team', title: 'Как организовать доступ к документам в ИИ-пилоте',
    description: 'Рабочая памятка о папках дел, разграничении доступа, источниках ответа и удалении документов после пилота.',
    keywords: 'доступ конфиденциальность безопасность юридический ии дело документы персональные данные загружать файлы llm rag',
    scenario: '/ai/document-redaction/', rules: [],
    sections: [
      { id: 'scope', title: 'Определите, с какими документами начинается пилот', text: 'Для настройки возьмите учебный набор и назначьте владельца процесса. До работы с документами дела согласуйте, какие материалы допустимы, кто получает доступ, где проходят обработка и хранение. Проверьте отдельно, какие данные попадают в журнал действий и резервные копии.' },
      { id: 'folders', title: 'Дайте юристу рабочую папку одного дела', text: 'Разделите документы по делам и рабочим ролям. Проверьте, что поиск ограничен выбранной папкой, а открытие источника учитывает те же права. При проверке смените роль пользователя и убедитесь, что чужой источник не откроется по сохранённой ссылке.' },
      { id: 'sources', title: 'Согласуйте правила проверки ответа', text: 'По каждому существенному факту требуйте ссылку на документ, страницу или строку. Фиксируйте версии и сохраняйте исправления вместе с причиной. Если источник недоступен или противоречит другому, юрист решает, какой документ запросить.' },
      { id: 'cleanup', title: 'Проверьте выход из пилота', text: 'Заранее определите, что команда выгружает, когда закрывается доступ и кто подтверждает удаление рабочих копий. После отключения проверьте рабочую область, журналы и связанные интеграции по согласованному порядку.' },
    ],
  },
];

export function guidePath(id) {
  return `/ai/library/${id}/`;
}

export const formats = {
  prompt: 'Промпты', skill: 'Навыки', agent: 'Агенты', guide: 'Инструкции',
};
export const formatName = { prompt: 'Промпт', skill: 'Навык', agent: 'Агент', guide: 'Инструкция' };
export const scenarioPages = tasks.map((item) => ({ ...item, kind: 'prompt' }));
export const catalog = [
  ...scenarioPages,
  ...skills.map((item) => ({ ...item, kind: 'skill', path: '/ai/skills/' + item.id + '/' })),
  ...agents.map((item) => ({ ...item, kind: 'agent', path: '/ai/agents/' + item.id + '/' })),
  ...setupGuides.map((item) => ({ ...item, kind: 'guide', topic: 'team' })),
  ...guides.map((guide) => ({ ...guide, label: guide.title, path: guidePath(guide.id), kind: 'guide' })),
];
export const publicAiPages = [
  { id: 'home', path: '/ai/', label: 'База знаний для ИИ', title: 'База знаний для ИИ', seoTitle: 'База знаний для ИИ • Промпты и навыки для юристов', description: 'Скопируйте промпт для проверки договора или разбора спора, скачайте навык и настройте своего ИИ-помощника. Примеры ответов и инструкции DEPALAW.' },
  { id: 'library', path: '/ai/library/', label: 'Каталог', title: 'Каталог материалов', seoTitle: 'Промпты, навыки и инструкции для юристов', description: 'Найдите задачу по названию или выберите направление.' },
  ...catalog,
  { id: 'evaluation', path: '/ai/evaluation/', label: 'Проверка ответов', title: 'Как проверить ответ ИИ на примере поставок', description: 'Сравните ответ своего помощника с контрольным расчётом. В наборе 12 учебных ситуаций, от частичной оплаты до двойного учёта документов.' },
];

const excluded = new Set(['как', 'что', 'для', 'где', 'или', 'мне', 'это', 'если', 'при', 'надо', 'нужно', 'какой', 'какие', 'хочу', 'помогите', 'пожалуйста', 'нужен', 'нужна', 'нужны', 'по', 'на', 'из', 'от', 'ии']);
const normalize = (text) => text.toLowerCase().replaceAll('ё', 'е').replaceAll('промт', 'промпт');
const formatTerms = new Map([
  ['промпт', 'prompt'], ['промпты', 'prompt'], ['prompt', 'prompt'], ['prompts', 'prompt'],
  ['skill', 'skill'], ['skills', 'skill'], ['навык', 'skill'], ['навыки', 'skill'],
  ['агент', 'agent'], ['агенты', 'agent'], ['агента', 'agent'],
  ['инструкция', 'guide'], ['инструкции', 'guide'], ['руководство', 'guide'],
]);
// Avoid matching unrelated legal terms on four shared letters (банк / банкротство).
const stem = (word) => word.length < 5 ? word : word.replace(/(иями|ами|ого|ему|ыми|иям|иях|ов|ей|ом|ам|ах|ям|ях|ий|ый|ой|ая|ую|ые|ие|ию|ия|ии|а|у|е|ы|и|я|ю|ь)$/u, '');
const tokens = (text) => normalize(text).match(/[\p{L}\p{N}-]+/gu) || [];
function rank(rows, terms, clean, limit) {
  const hits = rows.map(({ page, title, short, body }, index) => {
    const weights = terms.map((term) => {
      if (title.includes(term)) return 9;
      if (short.includes(term)) return 6;
      if (body.includes(term)) return 2;
      const base = stem(term);
      return base.length >= 4 && tokens(title + ' ' + short).some((word) => stem(word) === base) ? 4 : 0;
    });
    const exact = terms.length && (title.includes(clean) || short.includes(clean)) ? 10 : 0;
    return { page, index, matched: weights.filter(Boolean).length, score: weights.reduce((sum, value) => sum + value, exact) };
  });
  const strongest = Math.max(1, ...hits.map(({ matched }) => matched));
  return hits.filter(({ matched }) => !terms.length || matched === strongest && matched >= Math.min(terms.length, 2))
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, limit)
    .map(({ page }) => page);
}

const index = catalog.map((page) => ({
  page, title: normalize(page.label + ' ' + page.title),
  short: normalize([page.description, page.keywords, formatName[page.kind], formats[page.kind],
    page.kind === 'skill' ? 'skill skills' : '', ...(page.rules || []).map((r) => r.id || r)].join(' ')),
  body: normalize([page.instruction, page.input, page.sample, page.intro, ...(page.steps || []),
    ...(page.sections || []).map((s) => s.title + ' ' + s.text)].join(' ')),
}));
const fileIndex = practiceKits.map((page) => ({
  page, title: normalize(page.name + ' ' + page.title), short: normalize(page.goal + ' ' + page.columns.join(' ')),
  body: normalize(page.method + ' ' + catalog.filter((row) => row.topic === page.id).map((row) => row.label + ' ' + (row.keywords || '')).join(' ')),
}));
const fileType = /^(?:xlsx|excel|эксель|zip|архив|комплект[ы]?)$/iu;
const fileFiller = /^(?:таблиц[аыуе]?|скачать|примером|шаблон|файл|готовую)$/iu;
export const isFileQuery = (query) => /^(?:скачать )?таблиц[аыу]$/iu.test(query.trim()) || tokens(query).some((term) => fileType.test(term));
export const fileSubject = (query) => query.split(/\s+/u).filter((term) =>
  !fileType.test(term) && !fileFiller.test(term) && !excluded.has(normalize(term))).join(' ').trim();

export function searchKits(query, topic = '') {
  const clean = normalize(query.trim());
  const terms = tokens(clean).filter((word) => word.length >= 2 && !excluded.has(word) && !fileType.test(word) && !fileFiller.test(word));
  return rank(fileIndex.filter(({ page }) => !topic || page.id === topic), terms, clean);
}

export function searchLibrary(query = '', topic = '', limit = catalog.length, kind = '') {
  const clean = normalize(query.trim().slice(0, 180));
  const words = [...new Set(tokens(clean).filter((term) => term.length >= 2 && !excluded.has(term)))];
  const types = new Set(words.map((word) => formatTerms.get(word)).filter(Boolean));
  const terms = words.filter((term) => !formatTerms.has(term)
    && !(types.size && /^юрист(а|у|ам|ы|ов)?$/.test(term)));
  if (!words.length && clean) terms.push(clean);
  if (/^(ии для юрист(а|ов)|база знаний( для ии)?|юридический ии)$/.test(clean)) {
    terms.splice(0, terms.length);
  }
  const matches = rank(index.filter(({ page }) => (!topic || page.topic === topic)
    && (!types.size || types.has(page.kind))), terms, clean);
  return matches.filter((item) => !kind || item.kind === kind).slice(0, limit);
}

export function asLibraryRecord(page) {
  const record = {
    id: page.id, title: page.title, topic: page.topic, kind: page.kind, description: page.description,
    url: SITE + page.path, author: 'DEPALAW', updated: RELEASE_DATE, version: PACK_VERSION,
    rules: page.rules || [], sections: page.sections || [], references: page.references || [],
  };
  record.workbook = SITE + workbookUrl(page.topic);
  record.kit = SITE + practiceZip(page.topic);
  if (page.kind === 'guide') record.download = SITE + guideDownload(page.id);
  if (page.kind === 'agent' || page.kind === 'prompt') record.download = SITE + '/ai-kit/' + page.id + '.md';
  if (page.scenario) record.scenario = SITE + page.scenario;
  if (page.kind === 'prompt') Object.assign(record, {
    input: page.input, control: page.control, prompt: promptText(page), sample: page.sample, expected: page.expected, verify: page.verify,
  });
  if (page.kind === 'agent') Object.assign(record, { instructions: assistantText(page), adapt: page.adapt });
  if (page.kind === 'skill') Object.assign(record, { instructions: skillText(page), download: SITE + skillZip(page) });
  if (page.tasks) record.examples = page.tasks.map(taskById).map(({ path }) => SITE + path);
  if (page.id === 'mcp') Object.assign(record, { config: mcpConfig, test: mcpTest });
  return record;
}
