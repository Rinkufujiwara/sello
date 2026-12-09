// Form blueprints: where each answer goes on an official PDF (forms/blueprints/*.json, seeded into D1).
//   always: every blueprint matches its spec, uses only known answers, and each of those is asked for its paper
//   with the official PDFs (SELLO_FORMS_DIR=<dir with <form id>.pdf>): same edition, every field exists, the fill works
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { DOCS } from '../public/lib/catalog.js';
import { BY_ID } from '../public/lib/fields.js';
import { render, holds, fillBlueprint } from '../public/lib/blueprint.js';

const dir = new URL('../forms/', import.meta.url);
const BP = Object.fromEntries(readdirSync(new URL('blueprints/', dir)).map(f => [f.replace('.json', ''), JSON.parse(readFileSync(new URL(`blueprints/${f}`, dir), 'utf8'))]));
const SPEC = id => JSON.parse(readFileSync(new URL(`specs/${id}.spec.json`, dir), 'utf8'));
const docOf = id => Object.entries(DOCS).find(([, d]) => (d.forms || []).includes(id))?.[0];
const MIG = new URL('../migrations/', import.meta.url);
const SEED = readdirSync(MIG).sort().map(f => readFileSync(new URL(f, MIG), 'utf8')).join('\n');

test('every official form a paper uses has a blueprint, and the D1 seed is up to date', () => {
  for (const [doc, d] of Object.entries(DOCS)) {
    if (d.kind !== 'pdf') continue;
    assert.ok(d.forms?.length, `${doc} lists its forms`);
    for (const id of d.forms) {
      assert.ok(BP[id], `${doc}: blueprint ${id}`);
      assert.ok(SEED.includes(`'${id}', '${BP[id].kind}', '${BP[id].sha256}'`), `${id}: run tools/seed_blueprints.py`);
    }
  }
});

test('each blueprint was built from its current spec', () => {
  for (const [id, bp] of Object.entries(BP)) {
    const spec = SPEC(id);
    assert.equal(bp.kind, spec.kind, id);
    assert.equal(bp.map.length, spec.map.length, `${id}: run tools/blueprint.py again`);
    spec.map.forEach((e, i) => {
      assert.deepEqual(bp.map[i].when, e.when, `${id} #${i}`);
      if (e.put !== 'box' && e.put !== 'bracket') assert.deepEqual(bp.map[i].value, e.value, `${id} #${i}`);
    });
  }
});

test('a blueprint uses only answers Sello asks for, and asks them in that paper\'s session', () => {
  for (const [id, bp] of Object.entries(BP)) {
    const doc = docOf(id);
    assert.ok(doc, `${id} belongs to a paper`);
    for (const k of bp.needs) {
      if (k === 'c_purpose') continue;   // always "study": the app sets it, no question asks it
      const f = BY_ID[k];
      assert.ok(f, `${id}: unknown answer "${k}"`);
      assert.ok(f.group === 'start' || f.group === 'plan' || f.forms[doc] || (f.helps || []).includes(doc), `${id}: "${k}" is not asked for ${doc}`);
    }
  }
});

test('templates and conditions', () => {
  const a = { surname_roman: ' fujiwara ', birth_date: '2004-08-21', sex: 'F', hu_funds: '4800', means_family: 'no', postal_jp: '' };
  assert.equal(render('{surname_roman|up}', a), 'FUJIWARA');
  assert.equal(render('{birth_date|y}/{birth_date|m}/{birth_date|d}', a), '2004/08/21');
  assert.equal(render('{birth_date|dmy}', a), '21/08/2004');
  assert.equal(render('{hu_funds} EUR', a), '4800 EUR');
  assert.equal(render('JAPAN {postal_jp}', a), '', 'a template whose answers are all empty prints nothing');
  assert.equal(render('{surname_birth|up}{!surname_birth:surname_roman|up}', a), 'FUJIWARA');
  assert.equal(render(['{surname_roman|up}', 'JAPAN {postal_jp}', 'X'], a, ' / '), 'FUJIWARA / X');
  assert.ok(holds('sex=F', a) && !holds('sex=M', a) && holds('sex=M|F', a));
  assert.ok(holds('hu_funds', a) && !holds('means_family', a) && holds('!means_family', a) && holds(undefined, a));
});

// ---------------------------------------------------------------- against the official PDFs
const FORMS = process.env.SELLO_FORMS_DIR;
const pdfOf = id => FORMS && `${FORMS}/${id}.pdf`;
const fontkit = (await import('@pdf-lib/fontkit')).default;
const fontBytes = readFileSync(new URL('../public/fonts/ipaexg.ttf', import.meta.url));
const SAMPLE_HU = {
  c_passport: 'valid', surname_roman: 'Fujiwara', given_roman: 'Hanako', mother_surname_birth: 'Sato', mother_given_birth: 'Yoko', sex: 'F', marital: 'S',
  birth_date: '2004-08-21', birth_city: 'Tokyo', education: 'secondary', occupation: 'student', pp_number: 'TK1234567', pp_issue: '2023-04-01',
  pp_expiry: '2033-04-01', hu_zip: '1093', hu_city: 'Budapest', hu_street: 'Fővám', hu_street_type: 'tér', hu_no: '8', housing_title: 'tenant',
  insurance: 'yes', transport: 'air', have_ticket: 'yes', hu_funds: '4800', entry_point: 'Budapest Airport', entry_date: '2027-02-01', course_end: '2027-07-31',
  decl_crime: 'no', decl_expelled: 'no', decl_disease: 'no', school_abroad: 'Corvinus University of Budapest', host_level: 'ug', means_self: 'no', means_family: 'yes',
  family_name: 'Fujiwara Taro', family_rel: 'Father', scholarship: 'no',
  // Korea
  c_purpose: 'study', c_stay_months: 12, surname_kanji: '藤原', given_kanji: '花子', multi_nat: 'no', pp_place: 'Tokyo', address_jp_roman: '2-1-1 Komaba, Meguro-ku, Tokyo',
  phone: '090-1234-5678', email: 'hanako@example.com', emg_name_roman: 'Fujiwara Taro', emg_phone: '03-1234-5678', emg_rel_en: 'Father', children: 'no',
  prev_school: 'Kokusai High School', prev_school_address: 'Meguro-ku, Tokyo', school_jp: 'Waseda University', school_jp_address: '1-6-1 Nishiwaseda, Shinjuku-ku, Tokyo',
  kr_address: '50 Yonsei-ro, Seoul', kr_visited: 'no', abroad_5y: 'yes', kr_family: 'no', kr_with_family: 'no', kr_invite: 'school', school_abroad_address: '50 Yonsei-ro, Seoul',
  kr_cost_usd: '15000', kr_payer: 'family', guarantor_phone: '090-8765-4321',
};

for (const id of Object.keys(BP)) {
  test(`${id}: the official PDF is the edition the blueprint was checked against`, { skip: !FORMS || !existsSync(pdfOf(id)) }, async () => {
    const bytes = readFileSync(pdfOf(id));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), BP[id].sha256, 'new edition: check the spec and run tools/blueprint.py');
    const { PDFDocument } = await import('../public/vendor/pdf-lib.esm.min.js');
    if (BP[id].kind === 'acroform') {
      const names = new Set((await PDFDocument.load(bytes)).getForm().getFields().map(f => f.getName()));
      for (const e of BP[id].map) assert.ok(names.has(e.field || e.check || e.radio), `${id}: field "${e.field || e.check || e.radio}"`);
    }
    const out = await PDFDocument.load(await fillBlueprint(BP[id], bytes, SAMPLE_HU, {}, { fontkit, fontBytes }));
    assert.equal(out.getPageCount(), (await PDFDocument.load(bytes)).getPageCount());
  });
}

test('the Spanish visa form gets the answers in its own fields', { skip: !FORMS || !existsSync(pdfOf('es-visado-nacional')) }, async () => {
  const { PDFDocument } = await import('../public/vendor/pdf-lib.esm.min.js');
  const { SAMPLE } = await import('../public/sample.js');
  const out = await PDFDocument.load(await fillBlueprint(BP['es-visado-nacional'], readFileSync(pdfOf('es-visado-nacional')), SAMPLE));
  const form = out.getForm();
  assert.equal(form.getTextField('1 Surnames 1').getText(), 'SATO');
  assert.equal(form.getTextField('4 Date of birth daymonthyear').getText(), '12/04/2005');
  assert.equal(form.getTextField('21 Date of intended entry into Spain').getText(), '01/09/2027');
  assert.match(form.getTextField('23 Postal address of applicant in Spain').getText(), /14001, CORDOBA/);
  assert.ok(form.getCheckBox('8 Female').isChecked() && !form.getCheckBox('8 Male').isChecked());
  assert.ok(form.getCheckBox('20 Studies').isChecked());
});

test('a Spanish floor typed as 3o is written 3º; a door letter stays', () => {
  assert.equal(render('{addr_abroad|es_addr}', { addr_abroad: 'Calle Cruz Conde 12, 3o B' }), 'CALLE CRUZ CONDE 12, 3º B');
  assert.equal(render('{addr_abroad|es_addr}', { addr_abroad: 'Calle Mayor 4, 2A' }), 'CALLE MAYOR 4, 2A');
});

test('dates as 01 APR 2023, and the age from a date of birth', () => {
  assert.equal(render('{d|dmon}', { d: '2023-04-01' }), '01 APR 2023');
  const y = new Date().getFullYear() - 20, iso = `${y}-01-01`;
  assert.equal(render('{d|age}', { d: iso }), '20');
});
