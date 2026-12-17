export const PACK_VERSION = '0.3.0';

export const supplyRules = [
  { id: 'SUP-01', title: 'Подтверждение поставки', detail: 'Включаем поставку в расчёт по подписанному документу. Неподписанный или нечитаемый документ выносим на проверку.' },
  { id: 'SUP-02', title: 'Привязка платежа', detail: 'Зачитываем подтверждённый банковский платёж с однозначной ссылкой на одну включённую поставку. Суммы без привязки показываем отдельно.' },
  { id: 'SUP-03', title: 'Подтверждение возврата', detail: 'Уменьшаем сумму по поставке, только если подтверждены сам возврат и его связь с поставкой.' },
  { id: 'SUP-04', title: 'Дубли документов', detail: 'Строки с одинаковым идентификатором одного вида исключаем из расчёта до проверки. Это касается и ссылок на дублирующуюся поставку.' },
  { id: 'SUP-05', title: 'Сверка валюты и сумм', detail: 'В итог включаем только рублёвые операции. Считаем в копейках. Суммы в иностранной валюте показываем отдельно без пересчёта. Если сумма платежей и возвратов выше суммы поставки, показываем расхождение и выносим всю группу на сверку.' },
  { id: 'SUP-06', title: 'Версии договора и пробелы', detail: 'Показываем отсутствующие, нечитаемые или противоречивые источники. Срок и перспективу взыскания определяет юрист по материалам дела.' },
];

export const buyerRules = [
  { id: 'BUY-01', field: 'scope', title: 'Как определить предмет поставки?', detail: 'Свяжите ассортимент, количество и цены с конкретной спецификацией. Уточните, как стороны согласуют изменения.', example: 'В проекте названа группа товаров. Номера и даты спецификации нет.' },
  { id: 'BUY-02', field: 'advance', title: 'Когда вернут аванс?', detail: 'Зафиксируйте, при каком событии возникает возврат, срок перечисления и как стороны сверяют сумму.', example: 'Проект предусматривает аванс 60%. Порядок возврата при срыве поставки отсутствует.' },
  { id: 'BUY-03', field: 'acceptance', title: 'Как зафиксировать недостатки?', detail: 'Уточните способ приёмки, сроки для проверки, документы и канал передачи замечаний.', example: 'Подпись на накладной названа окончательной приёмкой. Порядок работы со скрытыми недостатками не описан.' },
  { id: 'BUY-04', field: 'delivery', title: 'Как проверить срок поставки?', detail: 'Привяжите срок к дате или событию, которое можно доказать. Сверьте его с графиком и приложениями.', example: 'В приложении указан срок 10 дней. В проекте договора срок отсчитывается от отдельного подтверждения поставщика.' },
];

export const websiteRules = [
  { id: 'WEB-01', title: 'Поля формы', detail: 'Сопоставьте обязательные поля с задачей формы и проверьте, где посетитель видит информацию об обработке данных.' },
  { id: 'WEB-02', title: 'Маршрут заявки', detail: 'Отследите учебную заявку от формы до каждого получателя. Проверьте копии в почте, CRM и подключённых сервисах.' },
  { id: 'WEB-03', title: 'Кто видит данные', detail: 'Назначьте ответственного за учёт получателей и отдельно проверьте права сотрудников и подрядчиков.' },
  { id: 'WEB-04', title: 'Хранение и удаление', detail: 'Сверьте сроки и способ удаления во всех копиях заявки. Сохраните доказательство проверки.' },
];

const SAFE_ID = /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,47}$/;
const MONEY_LIMIT = 1_000_000_000_000;
const GROUPS = ['shipments', 'payments', 'returns'];
const STATUS = ['confirmed', 'unconfirmed', 'unreadable'];
const RU_FIELDS = { shipments: 'Поставка', payments: 'Платёж', returns: 'Возврат' };

function string(value, maxLength) {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= maxLength;
}

function safeId(value) {
  return typeof value === 'string' && SAFE_ID.test(value);
}

function boundedList(value, max) {
  return Array.isArray(value) && value.length <= max;
}

export function parseSupplyPackage(raw) {
  if (!raw || typeof raw !== 'object' || raw.schemaVersion !== 1 || !string(raw.title, 140)) {
    throw new Error('В начале пакета укажите schemaVersion: 1 и название (title).');
  }
  if (!boundedList(raw.sources, 200) || !boundedList(raw.contracts, 20)) {
    throw new Error('В пакете нужны массивы sources и contracts. Допустимо до 200 источников и 20 версий договора.');
  }

  const sourceIds = new Set();
  for (const source of raw.sources) {
    if (!source || !safeId(source.id) || !string(source.title, 140) || !string(source.location, 100) || !string(source.excerpt, 1200)) {
      throw new Error('У источника должны быть id, название, место в документе и фрагмент (excerpt).');
    }
    if (sourceIds.has(source.id)) throw new Error('У источников повторяется идентификатор.');
    sourceIds.add(source.id);
  }

  if (raw.contracts.some((contract) => !contract || !sourceIds.has(contract.sourceId) || !STATUS.includes(contract.status))) {
    throw new Error('Версия договора должна ссылаться на источник и содержать статус.');
  }

  for (const group of GROUPS) {
    if (!boundedList(raw[group], 100)) throw new Error('Для поставок, платежей и возвратов нужны отдельные массивы по 100 строк или меньше.');
    for (const [index, row] of raw[group].entries()) {
      if (!row || !safeId(row.id) || !sourceIds.has(row.sourceId) || !STATUS.includes(row.status)
        || (row.amountKopecks !== null && (!Number.isSafeInteger(row.amountKopecks) || row.amountKopecks <= 0 || row.amountKopecks > MONEY_LIMIT))
        || typeof row.currency !== 'string' || !/^[A-Z]{3}$/.test(row.currency)
        || (group !== 'shipments' && row.shipmentId !== null && !safeId(row.shipmentId))) {
        throw new Error(`${RU_FIELDS[group]}, строка ${index + 1}. Проверьте id, ссылку на источник, статус, валюту и сумму в копейках.`);
      }
    }
  }
  return raw;
}

export function buildSupplyReport(input) {
  const pkg = parseSupplyPackage(input);
  const review = [];
  const lines = [];
  const byShipment = new Map();

  function flag(rule, title, sourceIds = []) {
    review.push({ rule, title, sourceIds: [...new Set(sourceIds)] });
  }

  if (pkg.contracts.length === 0) {
    flag('SUP-06', 'Добавьте договор и действующую спецификацию.');
  } else if (pkg.contracts.length > 1 || pkg.contracts[0].status !== 'confirmed') {
    flag('SUP-06', 'Проверьте, какая версия договора действует.', pkg.contracts.map((contract) => contract.sourceId));
  }

  function verifiedRows(group) {
    const groups = new Map();
    for (const row of pkg[group]) {
      if (!groups.has(row.id)) groups.set(row.id, []);
      groups.get(row.id).push(row);
    }
    const result = [];
    for (const [id, rows] of groups) {
      const row = rows[0];
      const label = `${RU_FIELDS[group]} ${id}`;
      if (rows.length > 1) {
        flag('SUP-04', `${label}: найдены дубли.`, rows.map((item) => item.sourceId));
      } else if (row.status !== 'confirmed' || row.amountKopecks === null) {
        const rule = { shipments: 'SUP-01', payments: 'SUP-02', returns: 'SUP-03' }[group];
        const reason = row.status === 'unreadable' ? 'нужен читаемый источник.' : 'нужно подтвердить документ или сумму.';
        flag(rule, `${label}: ${reason}`, [row.sourceId]);
      } else if (row.currency !== 'RUB') {
        flag('SUP-05', `${label}: сверить расчёт в валюте ${row.currency}.`, [row.sourceId]);
      } else {
        result.push(row);
      }
    }
    return result;
  }

  for (const row of verifiedRows('shipments')) {
    const line = { id: row.id, shipped: row.amountKopecks, paid: 0, returned: 0, balance: row.amountKopecks, sourceIds: [row.sourceId], movements: [], status: 'confirmed' };
    lines.push(line);
    byShipment.set(row.id, line);
  }
  if (pkg.shipments.length === 0) flag('SUP-01', 'Добавьте документы о поставках.');

  for (const group of ['payments', 'returns']) {
    for (const row of verifiedRows(group)) {
      const line = byShipment.get(row.shipmentId);
      if (!line) {
        flag(group === 'payments' ? 'SUP-02' : 'SUP-03',
          `${RU_FIELDS[group]} ${row.id}: нужно подтвердить связь с поставкой.`, [row.sourceId]);
      } else {
        line.movements.push({ kind: group, id: row.id, amount: row.amountKopecks, sourceId: row.sourceId });
        line.sourceIds.push(row.sourceId);
      }
    }
  }

  const totals = { shipped: 0, paid: 0, returned: 0, balance: 0 };
  for (const line of lines) {
    for (const row of line.movements) {
      if (row.kind === 'payments') line.paid += row.amount;
      else line.returned += row.amount;
    }
    if (line.paid + line.returned > line.shipped) {
      flag('SUP-05', `Поставка ${line.id}: платежи и возвраты превышают сумму поставки.`, line.sourceIds);
      line.status = 'disputed';
      line.balance = null;
      continue;
    }
    line.balance = line.shipped - line.paid - line.returned;
    for (const field of Object.keys(totals)) totals[field] += line[field];
  }

  return { version: PACK_VERSION, title: pkg.title, sources: pkg.sources, lines, totals, review };
}

export function reviewBuyerContract(facts) {
  return buyerRules.map((rule) => ({
    ...rule,
    status: facts[rule.field] === 'yes' ? 'recorded' : facts[rule.field] === 'no' ? 'gap' : 'review',
  }));
}

export const websiteVariants = [
  { id: 'tilda-crm', label: 'Tilda → CRM и почта', routes: [
    { target: 'Форма на сайте', proof: 'Настройки полей в Tilda', status: 'recorded', action: 'Сверить обязательные поля с задачей формы.' },
    { target: 'Карточка в CRM', proof: 'Учебная заявка появилась в CRM', status: 'recorded', action: 'Проверить роли и права на просмотр карточек.' },
    { target: 'Общий почтовый ящик', proof: 'Копия пришла в helpdesk', status: 'review', action: 'Уточнить, кто читает ящик и как удаляются копии.' },
  ] },
  { id: 'crm-only', label: 'Форма → CRM', routes: [
    { target: 'Форма на сайте', proof: 'Учебная отправка через страницу контактов', status: 'recorded', action: 'Сверить поля и ссылку на информацию об обработке.' },
    { target: 'Карточка в CRM', proof: 'В CRM найдена одна запись о заявке', status: 'recorded', action: 'Проверить, куда CRM дополнительно экспортирует данные.' },
  ] },
  { id: 'unknown', label: 'Маршрут пока неизвестен', routes: [
    { target: 'Форма на сайте', proof: 'Форма обнаружена на странице контактов', status: 'recorded', action: 'Назначить владельца формы и проверить её настройки.' },
    { target: 'Получатели заявки', proof: 'Журнал отправки ещё не проверен', status: 'review', action: 'Отправить учебную заявку и сверить CRM, почту и интеграции.' },
  ] },
];
