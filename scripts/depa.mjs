#!/usr/bin/env node
// Terminal helper for the downloaded archive. No network or assistant access.
import { readFile } from 'node:fs/promises';
import { catalog, formatName, searchLibrary } from '../src/features/legalAi/library.mjs';
import { promptText } from '../src/features/legalAi/materials.mjs';
import { buildSupplyReport } from '../src/features/legalAi/workflows.mjs';

const [command, ...args] = process.argv.slice(2);
const help = `DEPALAW · Локальная библиотека
  node scripts/depa.mjs search "протокол разногласий"
  node scripts/depa.mjs prompt protocol
  node scripts/depa.mjs example protocol
  node scripts/depa.mjs check protocol
  node scripts/depa.mjs reconcile examples/supply-partial.json
Числа во входном JSON и в отчёте указаны в копейках. Команда reconcile читает один явно указанный файл и печатает результат без текста источников.`;
try {
  if (!command || command === '--help') console.log(help);
  else if (command === 'search' && args.length) {
    const rows = searchLibrary(args.join(' '));
    if (!rows.length) throw new Error('В базе нет подходящего материала. Попробуйте другое название документа.');
    for (const row of rows) console.log([row.id, formatName[row.kind], row.label].join('\t'));
  } else if (command === 'reconcile' && args.length === 1) {
    const data = await readFile(args[0], 'utf8');
    const { lines, totals, review } = buildSupplyReport(JSON.parse(data.replace(/^\uFEFF/, '')));
    console.log(JSON.stringify({ unit: 'копейки', lines, totals, review }, null, 2));
  } else if (['prompt', 'example', 'check'].includes(command) && args.length === 1) {
    const row = catalog.find((item) => item.id === args[0] && item.kind === 'prompt');
    if (!row) throw new Error('Укажите код промпта из search.');
    console.log(command === 'check' ? row.expected + '\n\n' + row.verify : promptText(row, command === 'example'));
  } else throw new Error(help);
} catch (error) {
  console.error(error instanceof SyntaxError ? 'Проверьте синтаксис файла JSON.' : error.message);
  process.exitCode = 1;
}
