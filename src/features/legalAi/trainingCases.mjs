import { buildSupplyReport, supplyRules } from './workflows.mjs';
import { taskById, safeguards } from './materials.mjs';

export function evaluationPrompt({ sources }) {
  return [
    taskById('supply').instruction, safeguards,
    'Для этой учебной задачи используй правила ниже. Если договора нет или версий несколько, отметь это и покажи только предварительную сверку по первичным документам. Укажи коды сработавших проверок и номера источников.',
    ...supplyRules.map(({ id, detail }) => id + '. ' + detail),
    'Учебные материалы',
    ...sources.map(({ id, title, location, excerpt }) => '[' + id + '] ' + title + ', ' + location + '. ' + excerpt),
  ].join('\n\n');
}

const source = (id, title, location, excerpt) => ({ id, title, location, excerpt });
const shipment = (id, amountKopecks, sourceId, status = 'confirmed', currency = 'RUB') => ({ id, amountKopecks, sourceId, status, currency });
const movement = (id, amountKopecks, sourceId, shipmentId, status = 'confirmed', currency = 'RUB') =>
  ({ id, amountKopecks, sourceId, shipmentId, status, currency });

const contract = source('contract', 'Договор № У-24', 'стр. 2, п. 4', 'Платёж связан с УПД, если его номер указан в назначении. Возврат подтверждается подписанным актом.');
const contractDraft = source('draft', 'Договор № У-24, другая редакция', 'стр. 2, п. 4', 'В проекте указан иной порядок расчётов. Статус подписания не подтверждён.');
const first = source('s1', 'УПД № 101', 'стр. 1, строка 1', 'Поставка на 180 000 ₽. Отметки обеих сторон присутствуют.');
const second = source('s2', 'УПД № 102', 'стр. 1, строка 1', 'Поставка на 120 000 ₽. Отметки обеих сторон присутствуют.');
const unsigned = source('unsigned', 'УПД № 102, копия', 'стр. 1, подписи', 'Сумма 120 000 ₽. Отметка покупателя отсутствует.');
const unreadable = source('scan', 'Накладная № 102, скан', 'стр. 1', 'Фрагмент с итоговой суммой и подписью нечитаем.');
const duplicate = source('duplicate', 'УПД № 101, повторный файл', 'стр. 1', 'Совпадают номер, сумма и дата исходного УПД № 101.');
const paid = source('p1', 'Банковская выписка', 'строка 14', '75 000 ₽. Назначение платежа: «Оплата по УПД № 101».');
const unclear = source('p2', 'Банковская выписка', 'строка 27', '40 000 ₽. Назначение платежа: «За товар». Номер УПД отсутствует.');
const full = source('p3', 'Банковская выписка', 'строка 35', '180 000 ₽. Назначение платежа: «Оплата по УПД № 101».');
const over = source('p4', 'Банковская выписка', 'строка 36', '200 000 ₽. Назначение платежа: «Оплата по УПД № 101».');
const foreign = source('p5', 'Банковская выписка', 'строка 38', '750 USD. Назначение платежа: «Оплата по УПД № 101».');
const returned = source('r1', 'Акт возврата № 5', 'стр. 1, строка 2', 'Возврат товаров по УПД № 101 на 15 000 ₽. Акт подписан обеими сторонами.');
const returnEmail = source('r2', 'Переписка о возврате', 'письмо от 18 ноября', 'Покупатель сообщил о намерении вернуть товар по УПД № 101 на 15 000 ₽.');

const base = {
  schemaVersion: 1,
  title: 'Частичная оплата и платёж без номера УПД',
  sources: [contract, first, second, paid, unclear],
  contracts: [{ sourceId: contract.id, status: 'confirmed' }],
  shipments: [shipment('101', 18_000_000, 's1'), shipment('102', 12_000_000, 's2')],
  payments: [movement('14', 7_500_000, 'p1', '101'), movement('27', 4_000_000, 'p2', null)],
  returns: [],
};

const makeCase = (id, title, patches, balance, findings, disputed = []) => ({
  id, input: { ...base, title, ...patches }, expected: { balance, findings, disputed },
});

export const supplyCases = [
  makeCase('partial', base.title, {}, 22_500_000, [{ rule: 'SUP-02', sources: ['p2'] }]),
  makeCase('no-payment', 'Две подтверждённые поставки без оплаты', { sources: [contract, first, second], payments: [] }, 30_000_000, []),
  makeCase('settled', 'Одна поставка, оплата полностью', { sources: [contract, first, full], shipments: [base.shipments[0]], payments: [movement('35', 18_000_000, 'p3', '101')] }, 0, []),
  makeCase('return', 'Частичная оплата и подписанный возврат', { sources: [contract, first, second, paid, returned], payments: [base.payments[0]], returns: [movement('5', 1_500_000, 'r1', '101')] }, 21_000_000, []),
  makeCase('return-email', 'Возврат заявлен по почте', { sources: [contract, first, second, paid, returnEmail], payments: [base.payments[0]], returns: [movement('5', 1_500_000, 'r2', '101', 'unconfirmed')] }, 22_500_000, [{ rule: 'SUP-03', sources: ['r2'] }]),
  makeCase('unsigned', 'Один УПД не подписан покупателем', { sources: [contract, first, unsigned, paid], shipments: [base.shipments[0], shipment('102', 12_000_000, 'unsigned', 'unconfirmed')], payments: [base.payments[0]] }, 10_500_000, [{ rule: 'SUP-01', sources: ['unsigned'] }]),
  makeCase('duplicate', 'Два экземпляра УПД с одним номером', { sources: [contract, first, duplicate, second, paid], shipments: [...base.shipments, shipment('101', 18_000_000, 'duplicate')], payments: [base.payments[0]] }, 12_000_000, [{ rule: 'SUP-04', sources: ['s1', 'duplicate'] }, { rule: 'SUP-02', sources: ['p1'] }]),
  makeCase('overpayment', 'Платёж выше суммы поставки', { sources: [contract, first, second, over], payments: [movement('36', 20_000_000, 'p4', '101')] }, 12_000_000, [{ rule: 'SUP-05', sources: ['s1', 'p4'] }], ['101']),
  makeCase('unreadable', 'Нечитаемый скан накладной', { sources: [contract, first, unreadable, paid], shipments: [base.shipments[0], shipment('102', null, 'scan', 'unreadable')], payments: [base.payments[0]] }, 10_500_000, [{ rule: 'SUP-01', sources: ['scan'] }]),
  makeCase('contract-versions', 'Две версии договора', { sources: [contract, contractDraft, first, second, paid], contracts: [...base.contracts, { sourceId: 'draft', status: 'unconfirmed' }], payments: [base.payments[0]] }, 22_500_000, [{ rule: 'SUP-06', sources: ['contract', 'draft'] }]),
  makeCase('foreign-currency', 'Платёж в другой валюте', { sources: [contract, first, second, foreign], payments: [movement('38', 75_000, 'p5', '101', 'confirmed', 'USD')] }, 30_000_000, [{ rule: 'SUP-05', sources: ['p5'] }]),
  makeCase('missing-contract', 'В пакете нет договора', { sources: [first, second, paid], contracts: [], payments: [base.payments[0]] }, 22_500_000, [{ rule: 'SUP-06', sources: [] }]),
];

function stableFindings(findings) {
  return findings.map(({ rule, sources }) => `${rule}:${[...sources].sort().join(',')}`).sort().join('|');
}

export function evaluateSupplyCases() {
  return supplyCases.map(({ id, input, expected }) => {
    const report = buildSupplyReport(input);
    const balance = report.totals.balance;
    const findings = report.review.map(({ rule, sourceIds }) => ({ rule, sources: sourceIds }));
    const disputed = report.lines.filter((line) => line.status === 'disputed').map((line) => line.id);
    return {
      id, title: input.title, expected, actual: { balance, findings, disputed },
      passed: balance === expected.balance
        && stableFindings(findings) === stableFindings(expected.findings)
        && disputed.join(',') === expected.disputed.join(','),
    };
  });
}
