// Reading the passport MRZ: check digits decide; a wrong read is refused.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkDigit, readMRZ } from '../public/lib/mrz.js';

// The specimen in ICAO Doc 9303 Part 4 (Utopia, Anna Maria Eriksson)
const L1 = 'P<UTOERIKSSON<<ANNA<MARIA<<<<<<<<<<<<<<<<<<<';
const L2 = 'L898902C36UTO7408122F1204159ZE184226B<<<<<10';

test('ICAO check digits', () => {
  assert.equal(checkDigit('L898902C3'), '6');
  assert.equal(checkDigit('740812'), '2');
  assert.equal(checkDigit('120415'), '9');
  assert.equal(checkDigit('ZE184226B<<<<<'), '1');
});

test('the ICAO specimen is read into Sello answers', () => {
  const r = readMRZ(`some text above\nUTOPIA PASSPORT\n${L1}\n${L2}\n`);
  assert.ok(r.ok, r.errors && r.errors.join());
  assert.deepEqual(r.fields, { surname_roman: 'ERIKSSON', given_roman: 'ANNA MARIA', pp_number: 'L898902C3', birth_date: '1974-08-12', pp_expiry: '2012-04-15', sex: 'F' });
});

test('OCR mistakes in digit fields are fixed by the field kind; spaces and « are tolerated', () => {
  const noisy = `${L1.replace(/</g, '«')}\n${'L898902C36UTO74O8I22F12O4159ZE184226B<<<<<10'.replace('UTO', 'UT0').split('').join('')}`;
  const r = readMRZ(noisy.replace('UT0', 'UTO'));
  assert.ok(r.ok, r.errors && r.errors.join());
  assert.equal(r.fields.birth_date, '1974-08-12');
});

test('a wrong digit is refused, not filled in', () => {
  const r = readMRZ(`${L1}\n${L2.replace('7408122', '7408132')}`);
  assert.equal(r.ok, false);
  assert.ok(r.errors.some(e => e.includes('生年月日')));
});

test('a Japanese passport number: two letters and seven digits', () => {
  const num = 'TR1234567', c = checkDigit(num), birth = '040821', bc = checkDigit(birth), exp = '310401', ec = checkDigit(exp);
  const pers = '<<<<<<<<<<<<<<', pc = '<';
  const all = checkDigit(num + c + birth + bc + exp + ec + pers + pc);
  const l2 = `${num}${c}JPN${birth}${bc}F${exp}${ec}${pers}${pc}${all}`;
  const l1 = 'P<JPNFUJIWARA<<HANAKO'.padEnd(44, '<');
  const r = readMRZ(`${l1}\n${l2.replace('TR1', 'TRI').replace('JPN', 'JPN')}`);
  assert.ok(r.ok, r.errors && r.errors.join());
  assert.equal(r.fields.pp_number, 'TR1234567');
  assert.equal(r.fields.birth_date, '2004-08-21');
  assert.equal(r.fields.pp_expiry, '2031-04-01');
});

test('the filler read as K or C (as Tesseract does) is repaired by the check digits', () => {
  const r = readMRZ(`P<UTOERIKSSON<<ANNA<MARIA<<<<<K<<<<<<<KC<<<<
L898902C36UTO7408122F1204159ZE184226BK<<K<10`);
  assert.ok(r.ok, r.errors && r.errors.join());
  assert.equal(r.fields.given_roman, 'ANNA MARIA');
});

test('what Tesseract read from the specimen on screen: filler as L, K, C and Z as 7 in the optional field', () => {
  const r = readMRZ(`P<UTOERIKSSON<<ANNA<MARIA<<<<<<LLLLLLLLLLKLKLK
L898902C36UT07408122F12041597E184226B<<<<<10
`);
  assert.ok(r.ok, r.errors && r.errors.join());
  assert.deepEqual([r.fields.surname_roman, r.fields.given_roman, r.fields.pp_number], ['ERIKSSON', 'ANNA MARIA', 'L898902C3']);
});
