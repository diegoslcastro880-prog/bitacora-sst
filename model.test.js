'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const B = require('./model.js');
const today = '2026-12-13';
const sample = {
  id: 1, title: 'Demarcación desgastada', site: 'Obra A', place: 'Piso 3',
  date: '2026-12-10', due: today, owner: 'Equipo A', priority: 'Media',
  state: 'En curso', action: 'Verificar el estado de la demarcación.',
  closed: '', evidence: '', verifier: ''
};
const late = { ...sample, id: 2, due: '2026-12-12', priority: 'Alta' };
const closed = {
  ...late, id: 3, state: 'Cerrado', closed: today, site: 'Obra B',
  verifier: 'Equipo de prueba', evidence: 'Inspección ficticia 03.'
};

test('El día límite todavía cuenta como en plazo', () => {
  assert.equal(B.status(sample, today), 'En curso');
  assert.equal(B.status(late, today), 'Vencido');
});
test('El cierre prevalece sobre el vencimiento', () => {
  assert.equal(B.status(closed, today), 'Cerrado');
  assert.deepEqual(B.stats([sample, late, closed], today), [3, 1, 1, 1]);
  assert.deepEqual(B.stats([], today), [0, 0, 0, 0]);
});
test('Ordena los pendientes por plazo, seguidos de los cierres', () => {
  assert.deepEqual(B.filter([closed, sample, late], {}, today), [late, sample, closed]);
});
test('Combina búsqueda sin tilde, obra, prioridad y estado', () => {
  const f = { q: 'demarcacion', site: 'Obra A', priority: 'Alta', state: 'Vencido' };
  assert.deepEqual(B.filter([sample, late, closed], f, today), [late]);
  assert.deepEqual(B.filter([sample, late, closed], { q: 'h-003' }, today), [closed]);
});
test('Rechaza fechas inexistentes, invertidas y futuras', () => {
  for (const date of ['2026-02-29', '2026-04-31', '2026-12-14', ''])
    assert.throws(() => B.validate({ ...sample, date }, today));
  assert.throws(() => B.validate({ ...sample, due: '2026-12-01' }, today));
});
test('Un cierre exige fecha válida, evidencia y verificador', () => {
  for (const f of ['evidence', 'verifier', 'closed'])
    assert.throws(() => B.validate({ ...closed, [f]: ' ' }, today));
  for (const date of ['2026-12-09', '2026-12-14'])
    assert.throws(() => B.validate({ ...closed, closed: date }, today));
  assert.deepEqual(B.validate(closed, today), closed);
});
test('Solo acepta registros completos y categorías válidas', () => {
  for (const input of [{ site: ' ' }, { id: -1 }, { priority: '?' }, { state: 'Vencido' }, { owner: 'x'.repeat(71) }, { verifier: 'A' }])
    assert.throws(() => B.validate({ ...sample, ...input }, today));
});
test('Las copias se pueden restaurar sin perder información', () => {
  const data = [closed, sample, late];
  assert.deepEqual(B.readBackup(B.serialize(data), today), data);
});
test('Rechaza copias desconocidas o con códigos duplicados', () => {
  for (const raw of ['{}', 'texto', B.serialize([late, late]), B.serialize([null])])
    assert.throws(() => B.readBackup(raw, today));
});
test('El CSV marca los ejemplos, protege fórmulas y duplica las comillas', () => {
  const csv = B.csv([{ ...sample, title: '=1+2', place: 'Zona "A"; B' }], true, today);
  assert.ok(csv.includes('Ejemplo'));
  assert.ok(csv.includes("'=1+2"));
  assert.ok(csv.includes('Zona ""A""; B'));
  assert.equal(csv.split('\r\n').length, 2);
});
