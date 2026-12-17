import assert from 'node:assert/strict';
import { practiceKits } from '../src/features/legalAi/practiceKits.mjs';
import { draftFromDocuments, sampleStatement } from '../src/features/legalAi/documentDraft.mjs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { asLibraryRecord, catalog, publicAiPages, searchKits, isFileQuery, searchLibrary, RELEASE_DATE, SITE, topics } from '../src/features/legalAi/library.mjs';
import { evaluateSupplyCases, evaluationPrompt, supplyCases } from '../src/features/legalAi/trainingCases.mjs';
import { PACK_VERSION, buildSupplyReport, buyerRules, reviewBuyerContract, supplyRules, websiteRules } from '../src/features/legalAi/workflows.mjs';

import { promptText, tasks, skillText, skillName, skills, agents, safeguards } from '../src/features/legalAi/materials.mjs';

const ids = [...supplyRules, ...buyerRules, ...websiteRules].map(({ id }) => id);
assert.equal(new Set(ids).size, ids.length, 'Unique rule IDs');
assert.equal(new Set(publicAiPages.map(({ path }) => path)).size, publicAiPages.length, 'Unique site URLs');
assert.equal(searchLibrary('Вернуть аванс')[0].id, 'supply-contract-check');
assert.equal(searchLibrary('SUP-02')[0].id, 'supply-payment-map');
assert.equal(searchLibrary('Tilda и CRM', 'website')[0].id, 'website');
assert.deepEqual(searchLibrary('вытравитор'), []);
assert.equal(searchLibrary('сравнить договор')[0].id, 'revision');
assert.equal(searchLibrary('промт договор')[0].id, 'revision');
assert.ok(searchLibrary('промты').every((item) => item.kind === 'prompt'));
assert.equal(searchLibrary('навыки').length, skills.length);
assert.equal(searchLibrary('промпты для юриста').length, tasks.length);
assert.equal(searchLibrary('база знаний для ИИ').length, catalog.length);
assert.equal(searchLibrary('агент', 'disputes')[0].id, 'case-analyst');
assert.equal(catalog.length, 52);
assert.deepEqual(searchLibrary('банкротство'), []);
assert.deepEqual(searchLibrary('расторжение договора'), []);
assert.equal(searchLibrary('претензия правообладателя')[0].id, 'ip-response');
assert.ok(isFileQuery('Таблица Excel по УПД'));
assert.ok(isFileQuery('скачать таблицу'));
assert.equal(searchKits('таблицы').length, 6);
assert.equal(searchKits('Excel по УПД')[0].id, 'supply');
assert.equal(searchKits('протокол разногласий')[0].id, 'contracts');
assert.equal(searchKits('xlsx').length, 6);
assert.equal(searchKits('Excel по УПД', 'rights').length, 0);
assert.equal(searchLibrary('протокол разногласий')[0].id, 'protocol');
assert.ok(searchLibrary('претензия правообладателя', 'rights').some((item) => item.id === 'ip-response'));
assert.equal(searchLibrary('агент', 'rights')[0].id, 'rights-analyst');
assert.equal(searchLibrary('инструкции').length, 14);
assert.equal(practiceKits.length, 6);
for (const kit of practiceKits) {
  for (const kind of ['guide', 'agent', 'skill', 'prompt']) {
    assert.ok(catalog.some((i) => i.id === kit[kind] && i.topic === kit.id && i.kind === kind), kit.id + ' ' + kind);
    assert.ok(searchLibrary('', kit.id, 100, kind).length);
  }
  assert.ok(kit.rows.length >= 2 && kit.rows.every((row) => row.length === kit.columns.length && kit.statuses.includes(row[6])));
}
assert.equal(new Set(publicAiPages.map(({ id }) => id)).size, publicAiPages.length);
for (const item of catalog) {
  const record = asLibraryRecord(item);
  assert.equal(record.url, SITE + item.path);
  assert.ok(item.label && item.title && item.description && topics.some(({ id }) => id === item.topic), item.id);
  assert.equal(record.updated, RELEASE_DATE);
  assert.equal(record.version, PACK_VERSION);
  for (const field of ['workbook', 'kit', 'download']) assert.ok(record[field].startsWith(SITE + '/ai-kit/'), item.id);
  for (const link of [item.scenario, ...(item.sections || []).map((s) => s.link)].filter(Boolean)) {
    assert.ok(publicAiPages.some((p) => p.path === link), link);
  }
  for (const id of [item.next, item.guide, ...(item.tasks || [])].filter(Boolean)) {
    assert.ok(catalog.some((p) => p.id === id), id);
  }
  if (item.kind === 'guide') assert.ok(item.sections.length);
  else assert.ok((record.prompt || record.instructions).includes(safeguards));
}
assert.deepEqual([tasks.length, skills.length, agents.length], [25, 7, 6]);
for (const task of tasks) {
  assert.ok(task.sample && task.verify && task.expected && task.input && task.control, task.id);
  assert.ok(skills.some((skill) => skill.tasks.includes(task.id)) || agents.some((agent) => agent.tasks.includes(task.id)), task.id);
  assert.ok(!promptText(task, true).includes(task.control));
  assert.ok(promptText(task).includes(task.input));
  assert.ok(!promptText(task).includes(task.sample));
  const test = promptText(task, true);
  assert.ok(test.includes(task.sample) && !test.includes(task.expected) && !test.includes(task.verify), task.id);
}
for (const skill of skills) {
  assert.ok(skillText(skill).startsWith('---\nname: ' + skillName(skill) + '\ndescription: '));
  assert.ok(skillText(skill).includes('(references/examples.md)'));
}
for (const { input } of supplyCases) {
  const test = evaluationPrompt(input);
  assert.ok(input.sources.every((source) => test.includes(source.excerpt)));
  assert.ok(!test.includes(input.title) && !test.includes('Контрольный остаток'));
}

const results = evaluateSupplyCases();
for (const row of results) assert.equal(row.passed, true, row.title);
const base = structuredClone(supplyCases[0].input);
base.payments[0].amountKopecks = 7_500_000.1;
assert.throws(() => buildSupplyReport(base), /копейках/);
base.payments[0].amountKopecks = 7_500_000;
base.payments[0].sourceId = 'absent-source';
assert.throws(() => buildSupplyReport(base), /источник/);

const payments = structuredClone(supplyCases[0].input);
payments.payments.push({ ...payments.payments[0] });
const duplicates = buildSupplyReport(payments);
assert.equal(duplicates.totals.paid, 0, 'Duplicate payments must go to review before being counted');
assert.equal(duplicates.review[0].rule, 'SUP-04');
assert.deepEqual(reviewBuyerContract({ scope: 'yes', advance: 'no' }).map(({ status }) => status), ['recorded', 'gap', 'review', 'review']);

const draft = draftFromDocuments([
  { title: 'УПД', location: 'стр. 1', text: 'УПД № 101\nИтого: 180 000,00 руб.' },
  { title: 'Банк', location: 'текст', csv: true, text: sampleStatement + '\nНеизвестно;19;200;101;за товар\nПлатёж;12' },
]);
assert.deepEqual(draft.skipped.map(({ location }) => location), ['строка 4', 'строка 5']);
assert.equal(draft.input.sources.length, 5);
assert.equal(buildSupplyReport(draft.input).totals.balance, 0);
draft.input.shipments[0].status = draft.input.payments[0].status = 'confirmed';
assert.equal(buildSupplyReport(draft.input).totals.balance, 10500000);
assert.equal(draft.input.payments[1].shipmentId, null);
const rpc = (id, method, params) => JSON.stringify({ jsonrpc: '2.0', id, method, params });
const mcpScript = fileURLToPath(new URL('./ai-library-mcp.mjs', import.meta.url));
const mcp = spawnSync(process.execPath, [mcpScript], {
  input: [
    rpc(1, 'initialize', { protocolVersion: '2025-11-25' }),
    JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }),
    rpc(2, 'tools/list', {}),
    rpc(3, 'tools/call', { name: 'search', arguments: { query: 'платежи по УПД', limit: 1 } }),
    rpc(4, 'tools/call', { name: 'fetch', arguments: { id: 'supply-payment-map' } }),
    rpc(5, 'tools/call', { name: 'fetch', arguments: { id: '../../private' } }),
    rpc(6, 'tools/call', { name: 'search', arguments: { query: 'выписка', limit: 12 } }),
    rpc(7, 'prompts/list', {}),
    rpc(8, 'prompts/get', { name: 'revision' }),
    rpc(9, 'prompts/get', { name: 'invalid' }),
    rpc(10, 'tools/call', { name: 'fetch', arguments: { id: 'case-analyst' } }),
    rpc(11, 'prompts/get', { name: 'revision', arguments: { path: 'file.txt' } }),
    ...catalog.map((item, index) => rpc(12 + index, 'tools/call', { name: 'fetch', arguments: { id: item.id } })),
    ...tasks.map((task, index) => rpc(12 + catalog.length + index, 'prompts/get', { name: task.id })),
  ].join('\n') + '\n', encoding: 'utf8', timeout: 5000,
});
assert.ifError(mcp.error);
assert.equal(mcp.status, 0, mcp.stderr);
const responses = mcp.stdout.trim().split('\n').map((line) => JSON.parse(line));
assert.equal(responses.length, 11 + catalog.length + tasks.length);
for (const [i, row] of catalog.entries()) {
  const actual = JSON.parse(responses[i + 11].result.content[0].text);
  assert.equal(actual.id, row.id);
  assert.equal(actual.url, SITE + row.path);
}
for (const [i, task] of tasks.entries()) assert.equal(responses[11 + catalog.length + i].result.messages[0].content.text, promptText(task));
assert.equal(responses[0].result.protocolVersion, '2025-11-25');
assert.deepEqual(responses[1].result.tools.map(({ name }) => name), ['search', 'fetch']);
assert.equal(JSON.parse(responses[2].result.content[0].text).results[0].id, 'supply-payment-map');
const record = JSON.parse(responses[3].result.content[0].text);
assert.equal(record.url, 'https://depalaw.ru/ai/library/supply-payment-map/');
assert.equal(record.rules[0].id, 'SUP-01');
assert.equal(responses[4].result.isError, true);
assert.equal(responses[5].result.isError, true);
assert.equal(responses[6].result.prompts.length, tasks.length);
assert.equal(responses[7].result.messages[0].content.text, promptText(tasks[0]));
assert.equal(responses[8].error.code, -32602);
assert.equal(JSON.parse(responses[9].result.content[0].text).kind, 'agent');
assert.equal(responses[10].error.code, -32602);
console.log(`${catalog.length} materials and ${results.length}/${results.length} supply scenarios passed. Rule references, search, validation and MCP verified.`);
