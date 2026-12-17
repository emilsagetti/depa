const DATASHEET_COLUMNS = ['вид', 'номер', 'сумма', 'упд', 'примечание'];
const EXPLICIT_TYPE = {
  упд: 'shipments',
  накладная: 'shipments',
  платеж: 'payments',
  оплата: 'payments',
  возврат: 'returns',
};

function normalize(text) {
  return text.toLowerCase().replaceAll('ё', 'е');
}

export function parseRubles(text) {
  const clean = text.trim().replace(/[\s\u00a0\u202f]/g, '').replace(',', '.');
  if (!/^\d{1,10}(?:\.\d{1,2})?$/.test(clean)) return null;
  const [whole, fraction = ''] = clean.split('.');
  const kopecks = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
  return kopecks > 0 && kopecks <= 1_000_000_000_000 ? kopecks : null;
}

function safeId(raw) {
  return raw?.trim().match(/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,47}$/)?.[0] || null;
}

// Minimal delimited-field reader. Preserves separators and quotes inside a cell.
function parseDelimitedLine(line, separator) {
  const fields = [];
  let quoted = false;
  let cell = '';
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"' && (quoted || cell.length === 0)) {
      if (quoted && line[i + 1] === '"') { cell += '"'; i++; }
      else quoted = !quoted;
    } else if (char === separator && !quoted) {
      fields.push(cell.trim());
      cell = '';
    } else {
      cell += char;
    }
  }
  if (quoted) return null;
  return [...fields, cell.trim()];
}

function csvCells(fragment) {
  const rows = fragment.text.replace(/^\uFEFF/, '').split(/\r?\n/);
  const separator = rows[0].includes('\t') ? '\t' : ';';
  const columns = parseDelimitedLine(rows[0], separator)?.map(normalize);
  if (!columns || !DATASHEET_COLUMNS.slice(0, 3).every((column) => columns.includes(column)) || new Set(columns).size !== columns.length) {
    return [];
  }
  return rows.slice(1).map((text, index) => {
    if (!text.trim()) return null;
    const fields = parseDelimitedLine(text, separator);
    if (!fields || fields.length !== columns.length) return { line: index + 2, excerpt: text.slice(0, 950) };
    const values = Object.fromEntries(columns.map((column, i) => [column, fields[i]]));
    const group = Object.hasOwn(EXPLICIT_TYPE, normalize(values.вид)) ? EXPLICIT_TYPE[normalize(values.вид)] : null;
    return {
      line: index + 2, group, id: safeId(values.номер),
      shipmentId: safeId(values.упд), amountKopecks: parseRubles(values.сумма),
      excerpt: text.slice(0, 950),
    };
  }).filter(Boolean);
}

function textCells(fragment) {
  const text = fragment.text;
  const firstHeading = text.split(/\r?\n/).find((row) => row.trim()) || '';
  const heading = firstHeading.slice(0, 180);
  const idFrom = (match) => safeId(match?.[1]);
  const shipmentTitle = heading.match(/(?:^|\s)(?:УПД|товарная\s+накладная|накладная)\s*№\s*([\w-]+)/iu);
  const paymentTitle = heading.match(/(?:^|\s)(?:плат[её]ж(?:ное\s+поручение)?)\s*№\s*([\w-]+)/iu);
  const returnTitle = heading.match(/(?:^|\s)(?:акт\s+возврата|возврат)\s*№\s*([\w-]+)/iu);
  const group = shipmentTitle ? 'shipments' : paymentTitle ? 'payments' : returnTitle ? 'returns' : null;
  if (!group) return [];

  const amounts = [...text.matchAll(/(?:^|\n)\s*(?:итого(?:\s+к\s+оплате)?|сумма(?:\s+платежа)?|всего\s+к\s+оплате)\s*(?::|=)?\s*(-?[\d\u00a0\u202f ]+(?:[.,]\d{1,2})?)\s*(?:₽|руб\.?|RUB)?\s*(?=\r?\n|$)/giu)]
    .map((match) => parseRubles(match[1])).filter((amount) => amount !== null);
  const numbers = [...new Set([...text.matchAll(/(?:по|к)\s+УПД\s*№\s*([\w-]+)/giu)].map(idFrom).filter(Boolean))];
  const multiReference = /УПД\s*№\s*[\w-]+(?: *[,/] *| *и +)(?:№ *|УПД\s*№? *)?[\w-]+/iu.test(text);
  return [{
    group, id: idFrom(shipmentTitle || paymentTitle || returnTitle),
    shipmentId: numbers.length === 1 && !multiReference ? numbers[0] : null,
    amountKopecks: new Set(amounts).size === 1 ? amounts[0] : null,
    excerpt: text.slice(0, 950),
  }];
}

export function draftFromDocuments(fragments) {
  const result = {
    schemaVersion: 1, title: 'Черновик сверки поставок', sources: [],
    contracts: [], shipments: [], payments: [], returns: [],
  };
  const skipped = [];
  let capped = false;

  function addSource(title, location, excerpt) {
    if (result.sources.length >= 200) { capped = true; return null; }
    const id = `source-${result.sources.length + 1}`;
    result.sources.push({ id, title, location, excerpt });
    return id;
  }
  for (const fragment of fragments) {
    const title = fragment.title.slice(0, 140);
    const location = fragment.location;
    const cleaned = fragment.text.replaceAll('\u0000', '');
    const text = fragment.csv ? cleaned.trimEnd() : cleaned.trim();
    if (!text.trim()) {
      const excerpt = 'Текст не извлечён. Для скана нужен читаемый текстовый слой или ручная сверка.';
      if (!addSource(title, location, excerpt)) break;
      skipped.push({ title, location, reason: excerpt });
      continue;
    }
    const rows = fragment.csv ? csvCells({ ...fragment, text }) : textCells({ ...fragment, text });
    if (!rows.length) {
      const sourceId = addSource(title, location, text.slice(0, 950));
      if (!sourceId) break;
      const isContract = !fragment.csv && /^\s*договор\s+(?:поставки|№)/iu.test(text);
      if (isContract && result.contracts.length < 20) {
        result.contracts.push({ sourceId, status: 'unconfirmed' });
      } else {
        skipped.push({ title, location, reason: 'Проверьте вид документа и ключевые поля вручную.' });
      }
      continue;
    }
    for (const row of rows) {
      const loc = row.line ? `строка ${row.line}` : location;
      if (!row.group) {
        if (!addSource(title, loc, row.excerpt)) break;
        skipped.push({ title, location: loc, reason: 'Проверьте вид операции, кавычки и количество столбцов.' });
        continue;
      }
      if (result[row.group].length >= 100) { capped = true; break; }
      const sourceId = addSource(title, loc, row.excerpt);
      if (!sourceId) break;
      result[row.group].push({
        id: row.id || `draft-${sourceId}`, sourceId, currency: 'RUB', status: 'unconfirmed',
        amountKopecks: row.amountKopecks,
        ...(row.group !== 'shipments' ? { shipmentId: row.shipmentId } : {}),
      });
    }
    if (capped) break;
  }
  return { input: result, skipped, capped };
}

export const sampleStatement = [
  'вид;номер;сумма;упд;примечание',
  'Платёж;14;75000;101;Оплата по УПД № 101',
  'Платёж;27;40000;;Назначение «За товар»',
].join('\n');
