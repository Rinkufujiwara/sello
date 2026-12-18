import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { romanize, accepted } from '../public/lib/hepburn.js';
import { check, nieOk } from '../public/lib/checks.js';
import { ROUTES, DOCS, OFFICIAL, NU, PURPOSES, COUNTRIES, routeOf } from '../public/lib/catalog.js';
import { PRIVATE } from '../public/lib/private.js';
import { FIELDS, BY_ID, view, relevant, docsFor } from '../public/lib/fields.js';
import { nextCard, cleanContext } from '../public/lib/agent.js';
import { SAMPLE } from '../public/sample.js';

const TODAY = new Date(2027, 5, 1);
const codes = (a, st = {}, t = TODAY) => new Set(check(a, st, t).map(x => x.code));
const done = a => Object.fromEntries(Object.keys(a).map(k => [k, a[k] === '' ? 'skipped' : 'done']));

// ---------------------------------------------------------------- the catalog: official sources only
test('every step and requirement links to an official page', () => {
  const official = u => { const h = new URL(u).hostname; return OFFICIAL.some(d => h === d || h.endsWith(`.${d}`)); };
  for (const r of ROUTES) {
    assert.ok(r.steps.length, `${r.id} has steps`);
    for (const [t, src] of [...r.steps, ...r.needs]) assert.ok(official(src), `${r.id}: "${t}" → ${src}`);
    for (const k of ['funds', 'passport']) if (r.rules[k]) assert.ok(official(r.rules[k].src), `${r.id} ${k} rule source`);
    for (const d of r.docs) assert.ok(DOCS[d], `${r.id}: unknown doc ${d}`);
  }
  for (const d of Object.values(DOCS)) for (const [, s] of d.needs || []) assert.ok(official(s));
  for (const list of Object.values(NU)) for (const [, s] of list) assert.ok(official(s));
  for (const [c, list] of Object.entries(PRIVATE)) { assert.ok(COUNTRIES[c]); for (const [t, s] of list) assert.ok(official(s), `private ${c}: "${t}" → ${s}`); }
});

test('every Nihon University exchange country has a study route', () => {
  for (const c of ['us', 'ca', 'uk', 'ie', 'au', 'de', 'fr', 'es', 'hu', 'at', 'ch', 'se', 'fi', 'sg', 'cn', 'hk', 'tw', 'kr', 'th', 'ph'])
    assert.ok(ROUTES.some(r => r.id === `${c}-study`), c);
});

// ---------------------------------------------------------------- Hepburn and NIE
test('passport Hepburn', () => {
  const cases = { サトウ: 'SATO', オオノ: 'ONO', ユウコ: 'YUKO', サンポ: 'SAMPO', シンバシ: 'SHIMBASHI', ナンバ: 'NAMBA', ケンタ: 'KENTA',
    ハッチ: 'HATCHI', ハットリ: 'HATTORI', イッペイ: 'IPPEI', ジュンイチロウ: 'JUNICHIRO', キョウコ: 'KYOKO', ちひろ: 'CHIHIRO', メーコ: 'MEKO' };
  for (const [k, r] of Object.entries(cases)) assert.equal(romanize(k), r, k);
  assert.deepEqual([...accepted('サトウ')].sort(), ['SATO', 'SATOH', 'SATOU']);
  assert.ok(!accepted('ユウコ').has('YUHKO'));
});
test('NIE check letter', () => {
  assert.ok(nieOk('X1234567L') && nieOk('Y1234567X') && nieOk('y-1234567-x'));
  assert.ok(!nieOk('Y1234567A') && !nieOk('A1234567L'));
});

// ---------------------------------------------------------------- checks
test('the sample has no errors', () => {
  assert.deepEqual(check(SAMPLE, done(SAMPLE), TODAY).filter(x => x.level === 'error'), []);
});
test('romaji not in passport Hepburn', () => {
  const a = { ...SAMPLE, c_passport: 'none', c_need_passport: 'yes', surname_roman: 'SATTO' };
  const f = check(a, done(a), TODAY).find(x => x.code === 'hepburn');
  assert.equal(f.level, 'error'); assert.match(f.msg, /SATO/);
  assert.equal(check({ ...SAMPLE, surname_roman: 'SATTO' }, done(SAMPLE), TODAY).find(x => x.code === 'hepburn').level, 'warn');
});
test('Spain: passport, money, postcode', () => {
  assert.ok(codes({ ...SAMPLE, pp_expiry: '2028-01-01' }, done(SAMPLE)).has('pp_short'));
  assert.ok(codes({ ...SAMPLE, pp_issue: '2017-01-01', pp_expiry: '2029-01-01' }, done(SAMPLE)).has('pp_old'));
  assert.ok(codes({ ...SAMPLE, funds: 450 }, done(SAMPLE)).has('funds'));
  assert.ok(!codes({ ...SAMPLE, funds: 600 }, done(SAMPLE)).has('funds'));
  assert.ok(codes({ ...SAMPLE, es_zip: '28013' }, done(SAMPLE)).has('zip_province'));
  assert.ok(!codes({ ...SAMPLE, es_zip: '14003', es_province: 'Córdoba' }, done(SAMPLE)).has('zip_province'));
  assert.ok(codes({ ...SAMPLE, es_city: 'コルドバ' }, done(SAMPLE)).has('not_latin'));
});
test('Sello is for study abroad only', () => {
  assert.deepEqual(Object.keys(PURPOSES), ['study']);
  assert.ok(ROUTES.every(r => r.purpose === 'study'));
  for (const c of Object.keys(COUNTRIES)) assert.ok(routeOf({ c_country: c }), `${c} has a study route`);
  assert.ok(!FIELDS.some(f => f.id === 'c_purpose' || f.id === 'leave_date'));
  assert.equal(routeOf({ c_country: 'nz' }), null);
});
test('a route without an official amount does not check money', () => {
  const ph = { ...SAMPLE, c_country: 'ph', funds: 1 };
  assert.ok(!relevant(ph).some(f => f.id === 'funds'));
  assert.ok(!codes(ph, done(ph)).has('funds'));
});
test('missing and skipped answers', () => {
  const a = { ...SAMPLE }; delete a.email;
  assert.ok(codes(a, done(a)).has('missing'));
  const c = codes(a, { ...done(a), email: 'skipped' });
  assert.ok(!c.has('missing') && c.has('skipped'));
});
test('documents follow the route', () => {
  assert.deepEqual(docsFor(SAMPLE), ['es_visa', 'es_tie']);
  assert.deepEqual(docsFor({ ...SAMPLE, c_stay_months: 5 }), ['es_visa']);
  assert.deepEqual(docsFor({ ...SAMPLE, c_country: 'ca', c_need_passport: 'yes' }), ['jp_passport', 'sheet']);
  assert.ok(relevant({ ...SAMPLE, c_age: 'minor' }).some(f => f.id === 'guardian_name'));
});

// ---------------------------------------------------------------- the agent sees only the context
test('only coarse context reaches the server, and it calls no AI', async () => {
  const context = { ...cleanContext(SAMPLE), surname_roman: 'SATO', pp_number: 'TR1234567' };
  assert.ok(!('surname_roman' in cleanContext(context)) && !('pp_number' in cleanContext(context)));
  const status = { c_country: 'done', c_kind: 'done', c_age: 'done', c_passport: 'done', c_need_passport: 'done', c_stay_months: 'done' };
  for (const id of ['surname_kana', 'given_kana', 'surname_roman', 'given_roman', 'surname_birth', 'birth_date', 'sex', 'birth_city', 'marital', 'father_name', 'mother_name',
    'postal_jp', 'address_jp_roman', 'phone', 'email', 'occupation', 'school_jp', 'pp_number', 'pp_issue', 'pp_expiry']) status[id] = 'done';
  const r = await nextCard(context, status);
  assert.equal(r.engine, 'rules');
  assert.ok(!JSON.stringify(r).includes('SATO') && !JSON.stringify(r).includes('TR1234567'));
  const comps = r.a2ui[1].updateComponents.components;
  assert.ok(comps.every(c => ['Column', 'Row', 'Text', 'TextField', 'DateTimeInput', 'ChoicePicker', 'Button'].includes(c.component)));
  for (const f of ['public/lib/agent.js']) {
    const src = readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
    assert.ok(!/fetch\(|generativelanguage|GEMINI_API_KEY|console\.log/.test(src), `${f} calls nothing outside and logs nothing`);
  }
});
test('the first card asks where to study; then the plan', async () => {
  const first = await nextCard({}, {});
  assert.deepEqual(first.fields, FIELDS.filter(f => f.group === 'start').map(f => f.id));
  const r = await nextCard({ c_country: 'ie', c_kind: 'exchange', c_age: 'adult', c_passport: 'valid' }, { c_country: 'done', c_kind: 'done', c_age: 'done', c_passport: 'done' });
  assert.equal(r.engine, 'rules'); assert.equal(r.fields[0], 'c_need_passport');
});

// ---------------------------------------------------------------- romaji suggestions (Japan Post data, in the browser)
test('address romaji from the postcode and the kanji address', async () => {
  const real = globalThis.fetch;
  globalThis.fetch = async u => new Response(readFileSync(new URL(`../public${u}`, import.meta.url)));
  const { suggestAddress, blockAndBuilding } = await import('../public/lib/romaji.js');
  assert.equal(await suggestAddress('530-0001', '大阪府大阪市北区梅田1-2-3'), '1-2-3 UMEDA, KITA-KU, OSAKA-SHI, OSAKA');
  assert.equal(await suggestAddress('1600022', '新宿区新宿2-3-4'), '2-3-4 SHINJUKU, SHINJUKU-KU, TOKYO');
  assert.deepEqual(blockAndBuilding('３丁目５番地２号'), { block: '3-5-2', building: '' });
  assert.equal(await suggestAddress('9999999', '東京都'), '');
  globalThis.fetch = real;
});

// ---------------------------------------------------------------- the overview (goals → documents → how to get them)
test('every line of the Spain overview links to an official page', async () => {
  const { allSources, goalsFor } = await import('../public/lib/plans.js');
  const official = u => { const h = new URL(u).hostname; return OFFICIAL.some(d => h === d || h.endsWith(`.${d}`)); };
  const all = allSources();
  assert.ok(all.length > 40);
  for (const [t, u] of all) assert.ok(official(u), `"${t}" → ${u}`);
  assert.deepEqual(goalsFor(SAMPLE).map(x => x.id), ['jp_passport', 'es_visa', 'jp_leave', 'es_tie']);
  assert.ok(goalsFor(SAMPLE)[0].held);
  assert.equal(goalsFor({ ...SAMPLE, c_need_passport: 'yes' })[0].id, 'jp_passport');
  assert.ok(!goalsFor({ ...SAMPLE, c_need_passport: 'yes' })[0].held);
  const items = a => goalsFor(a).find(x => x.id === 'es_visa').items.map(i => i.id);
  assert.ok(items(SAMPLE).includes('es_criminal') && !items({ ...SAMPLE, c_stay_months: 5 }).includes('es_criminal'));
});
test('a paper chosen in the overview asks only its own questions', async () => {
  const st = {};
  for (const k of ['c_country', 'c_age', 'c_passport', 'c_need_passport', 'c_stay_months', 'surname_kana', 'given_kana',
    'surname_roman', 'given_roman', 'surname_birth', 'birth_date', 'sex', 'birth_city', 'marital']) st[k] = 'done';
  const r = await nextCard(SAMPLE, st, { doc: 'es_tie' });
  assert.deepEqual(r.fields, ['father_name', 'mother_name']);
});
test('Spain: the visa is applied for at least two months before the course starts', () => {
  assert.ok(codes(SAMPLE, done(SAMPLE), new Date(2027, 7, 1)).has('visa_two_months'));   // course starts 2027-09-13
  assert.ok(!codes(SAMPLE, done(SAMPLE), new Date(2027, 2, 1)).has('visa_two_months'));
});
test('the embassy booking e-mail carries what the embassy asks for', async () => {
  const { citaMail } = await import('../public/lib/mail.js');
  const m = citaMail(SAMPLE, ['martes', 'jueves']);
  assert.equal(m.to, 'emb.tokio.sc@maec.es');
  assert.match(m.body, /YOKO SATO/); assert.match(m.body, /TR1234567/); assert.match(m.body, /Visado nacional/); assert.match(m.body, /martes, jueves/); assert.match(m.body, /火曜日、木曜日/);
  assert.deepEqual(m.missing, []);
  assert.ok(m.mailto.startsWith('mailto:emb.tokio.sc@maec.es?subject='));
  assert.deepEqual(citaMail({}, []).missing, ['名前（ローマ字）', 'パスポート番号', '希望の曜日']);
});
test('the prefectural police list has all 47 and reads the prefecture from an address', async () => {
  const { POLICE, prefOf, policeFor } = await import('../public/lib/police.js');
  assert.equal(POLICE.length, 47);
  assert.equal(prefOf('大阪府大阪市北区梅田1-2-3'), '大阪府');
  assert.equal(policeFor('東京都')[1], '警視庁');
  for (const [, , u] of POLICE) assert.match(new URL(u).hostname, /(pref\.[a-z]+\.(lg\.)?jp|metro\.tokyo\.lg\.jp)$/);
});
test('each step\'s deadline comes from the user\'s dates and an official rule', async () => {
  const { goalsFor, dueOf } = await import('../public/lib/plans.js');
  const due = (a, id) => { const g = goalsFor(a).find(x => x.id === id); const d = dueOf(g, a); return d && d.date.toISOString().slice(0, 10); };
  assert.equal(due(SAMPLE, 'es_visa'), '2027-07-13');      // course starts 2027-09-13: two months before
  assert.equal(due(SAMPLE, 'es_tie'), '2027-10-01');       // entry 2027-09-01: one month after
  const hu = { ...SAMPLE, c_country: 'hu' };
  assert.equal(due(hu, 'hu_visa'), '2027-07-28');          // five weeks before entry
  assert.equal(due(hu, 'hu_rp'), '2027-10-01');            // 30 days after entry
  assert.equal(due({ ...SAMPLE, course_start: '' }, 'es_visa'), null);
});

test('a follow-up that depends on an answer\'s value is still asked (the server sees only "answered")', async () => {
  const { pending, forDoc } = await import('../public/lib/fields.js');
  const ctx = { c_country: 'hu', c_purpose: 'study', c_age: 'adult', c_passport: 'valid', c_need_passport: 'no', c_stay_months: 6 };
  const answers = { ...ctx, means_family: 'yes' };
  const status = {};
  for (const f of FIELDS.filter(f => forDoc(f, 'hu_visa', view(ctx).docs))) if (!['family_name', 'family_rel'].includes(f.id)) status[f.id] = 'done';
  for (const id of Object.keys(ctx)) status[id] = 'done';
  assert.ok((await nextCard(ctx, status, { doc: 'hu_visa' })).done, 'the server cannot see means_family = yes');
  for (const id of Object.keys(status)) if (!(id in answers)) answers[id] = 'X';
  const left = pending(answers, status).filter(f => forDoc(f, 'hu_visa', view(ctx).docs)).map(f => f.id);
  assert.deepEqual(left.sort(), ['family_name', 'family_rel']);
  const card = await nextCard(ctx, status, { only: left, follow: true });
  assert.equal(card.engine, 'edit');
  assert.ok(!JSON.stringify(card.a2ui).includes('回答を直す'), 'asked as a normal question, not as an edit');
  assert.ok(pending({ ...answers, means_family: 'no' }, status).every(f => f.id !== 'family_name'));
});

test('Hungary letters: listed when they apply, every answer they use is asked, and the PDF is made', async () => {
  const { docsFor, BY_ID } = await import('../public/lib/fields.js');
  const { letterText, buildLetter } = await import('../public/lib/fill.js');
  const base = { c_country: 'hu', c_purpose: 'study', c_age: 'adult', c_parent_account: 'self' };
  assert.deepEqual(docsFor(base), ['hu_visa']);
  assert.deepEqual(docsFor({ ...base, c_parent_account: 'parent', c_age: 'minor' }), ['hu_visa', 'hu_guarantee', 'hu_consent']);
  const uses = {
    hu_guarantee: ['given_roman', 'surname_roman', 'birth_date', 'pp_number', 'school_abroad', 'entry_date', 'course_end', 'family_name', 'family_rel', 'guarantor_pp', 'guarantor_address', 'guarantor_phone'],
    hu_consent: ['given_roman', 'surname_roman', 'birth_date', 'pp_number', 'school_abroad', 'entry_date', 'course_end', 'guardian_name', 'guardian2_name'],
  };
  for (const [doc, ids] of Object.entries(uses)) for (const id of ids) assert.ok(BY_ID[id].forms[doc], `${id} is asked for ${doc}`);
  const a = { given_roman: 'Hanako', surname_roman: 'Fujiwara', birth_date: '2008-08-21', pp_number: 'TK1234567', school_abroad: 'Corvinus University of Budapest',
    entry_date: '2027-02-01', course_end: '2027-07-31', family_name: 'Fujiwara Taro', family_rel: 'father', guarantor_pp: 'TR7654321', guarantor_address: '2-1-1 Komaba, Meguro-ku, Tokyo',
    guardian_name: 'Fujiwara Taro', guardian2_name: 'Fujiwara Yoko' };
  const g = letterText('hu_guarantee', a).body.join(' ');
  assert.match(g, /I, FUJIWARA TARO, the father of HANAKO FUJIWARA \(date of birth: 21 August 2008, passport no\. TK1234567\)/);
  assert.match(g, /CORVINUS UNIVERSITY OF BUDAPEST from 1 February 2027 to 31 July 2027/);
  const c = letterText('hu_consent', a);
  assert.match(c.body[0], /^We, the undersigned parents of HANAKO FUJIWARA/);
  assert.equal(c.sign.filter(([k]) => k.startsWith('Signature')).length, 2);
  assert.match(letterText('hu_consent', { ...a, guardian2_name: '' }).body[0], /^I, the undersigned parent \/ legal guardian/);
  assert.match(letterText('hu_guarantee', {}).body[0], /____/, 'a missing answer leaves a blank to write in');
  const fontkit = (await import('@pdf-lib/fontkit')).default;
  const { PDFDocument } = await import('../public/vendor/pdf-lib.esm.min.js');
  const fontBytes = readFileSync(new URL('../public/fonts/ipaexg.ttf', import.meta.url));
  for (const doc of Object.keys(uses)) assert.equal((await PDFDocument.load(await buildLetter(doc, a, { fontkit, fontBytes }))).getPageCount(), 1);
});

// ---------------------------------------------------------------- answers asked once
test('a person or an address already given is offered with "same as", and the 本籍 romaji is suggested', async () => {
  const { cardMessages } = await import('../public/lib/cards.js');
  const { suggestPref } = await import('../public/lib/romaji.js');
  assert.equal(suggestPref('大阪府'), 'OSAKA'); assert.equal(suggestPref('東京都'), 'TOKYO'); assert.equal(suggestPref('北海道'), 'HOKKAIDO'); assert.equal(suggestPref('京都府'), 'KYOTO');
  for (const id of ['guardian_name', 'guardian2_name', 'family_name', 'emg_name_roman', 'guarantor_address', 'guarantor_phone', 'emg_phone', 'emg_address'])
    for (const [ids] of BY_ID[id].same) for (const x of ids.split('+')) assert.ok(BY_ID[x], `${id}: same as unknown "${x}"`);
  const msgs = cardMessages([BY_ID.guardian_name], { title: 't', view: view(SAMPLE) });
  const tf = msgs[1].updateComponents.components.find(c => c.id === 'f_guardian_name');
  assert.ok(tf.same.some(o => o.paths[0] === '/answers/father_full'));
});

// Every question the checks need is asked by some paper's questions: answering each paper in turn leaves nothing
// unanswered (end-to-end tests found questions that no card asked, then reported as missing).
test('answering every paper leaves no question unasked, on every route', async () => {
  const { pending, forDoc } = await import('../public/lib/fields.js');
  const val = f => (SAMPLE[f.id] != null ? SAMPLE[f.id] : Array.isArray(f.options) && f.options.length ? f.options[0][0]
    : ({ date: '2027-09-01', number: '10', email: 'taro@example.com', tel: '090-1234-5678', zip_jp: '231-0021', zip_es: '14003' })[f.type] || 'YAMADA');
  for (const r of ROUTES) {
    for (const need of ['no', 'yes']) {
      const a = { c_country: r.id.split('-')[0], c_age: 'adult', c_passport: 'valid', c_need_passport: need, c_stay_months: '10' };
      for (let round = 0; round < 6; round++) {
        for (const doc of view(a).docs) for (const f of pending(a, {}).filter(f => forDoc(f, doc, view(a).docs))) a[f.id] = val(f);
      }
      const left = pending(a, {}).filter(f => !f.optional).map(f => f.id);
      assert.deepEqual(left, [], `${r.id} (passport ${need}): never asked ${left.join(', ')}`);
      const missing = check(a, {}, TODAY).filter(x => x.code === 'missing').map(x => x.field);
      assert.deepEqual(missing, [], `${r.id}: reported missing ${missing.join(', ')}`);
    }
  }
});

test('the roman-letter check accepts the hints Sello gives', () => {
  for (const id of Object.keys(BY_ID).filter(id => BY_ID[id].type === 'roman' && /例：/.test(BY_ID[id].hint || ''))) {
    const ex = BY_ID[id].hint.split('例：')[1].split(/[、。（]/)[0].trim();
    const a = { ...SAMPLE, [id]: ex };
    assert.ok(!check(a, {}, TODAY).some(x => x.code === 'not_latin' && x.field === id), `${id}: hint "${ex}" rejected`);
  }
});

test('researched country plans: official sources, Sello documents kept, UK route by stay length', async () => {
  const { goalsFor } = await import('../public/lib/plans.js');
  const { MORE_PLANS } = await import('../public/lib/plans_more.js');
  for (const [id, p] of Object.entries(MORE_PLANS)) {
    assert.ok(ROUTES.some(r => r.id === id), id);
    const urls = JSON.stringify(p).match(/https?:\/\/[^"]+/g) || [];
    for (const u of urls) assert.ok(OFFICIAL.some(d => new URL(u).hostname.endsWith(d)), `${id}: ${u}`);
    for (const d of ROUTES.find(r => r.id === id).docs) assert.ok(p.goals.some(g => g.items.some(i => i.doc === d)), `${id} keeps ${d}`);
  }
  const uk = m => goalsFor({ ...SAMPLE, c_country: 'uk', c_stay_months: String(m) }).map(g => g.id);
  assert.ok(uk(4).includes('uk_short') && !uk(4).includes('uk_visa'));
  assert.ok(uk(10).includes('uk_visa') && !uk(10).includes('uk_short'));
});

test('each Sello document shows once in the plan, for every country and stay length', async () => {
  const { goalsFor } = await import('../public/lib/plans.js');
  for (const r of ROUTES.filter(x => x.purpose === 'study')) for (const m of [2, 4, 8, 12]) {
    const ids = goalsFor({ ...SAMPLE, c_country: r.country, c_stay_months: String(m) }).flatMap(g => g.items.map(i => i.id));
    assert.equal(new Set(ids).size, ids.length, `${r.id} ${m} months: ${ids.filter((x, k) => ids.indexOf(x) !== k)}`);
  }
});

test('tips: each is about an item that exists, says whose experience, and names no one', async () => {
  const { goalsFor } = await import('../public/lib/plans.js');
  const { TIPS } = await import('../public/lib/tips.js');
  const ids = new Set();
  for (const r of ROUTES.filter(x => x.purpose === 'study')) for (const m of [2, 4, 8, 12]) for (const np of ['yes', 'no'])
    goalsFor({ ...SAMPLE, c_country: r.country, c_stay_months: String(m), c_need_passport: np }).forEach(g => g.items.forEach(i => ids.add(i.id)));
  for (const [id, list] of Object.entries(TIPS)) {
    assert.ok(ids.has(id), `tip for unknown item ${id}`);
    for (const t of list) { assert.ok(t.text && t.who, id); assert.ok(!/@|\d{3}-\d{4}/.test(t.who + t.text), `${id}: no contact details`); }
  }
});

test('tips: links are https, carry a date, and the university switch exists', async () => {
  const { TIPS, SHOW_TIPS, tipsFor } = await import('../public/lib/tips.js');
  assert.equal(typeof SHOW_TIPS, 'boolean');
  for (const [id, list] of Object.entries(TIPS)) for (const t of list) if (t.url) {
    assert.ok(/^https:\/\//.test(t.url), id); assert.ok(t.date, `${id}: a linked post needs its date`);
  }
  assert.ok(Array.isArray(tipsFor('no_such_item')));
});

test('contact e-mail in the HTML pages is kept out of Cloudflare e-mail obfuscation (its decoder is blocked by our CSP)', () => {
  for (const f of ['public/privacy.html', 'public/terms.html']) {
    const html = readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
    for (const m of html.matchAll(/[\w.+-]+@[\w-]+\.[\w.]+/g)) {
      const before = html.lastIndexOf('<!--email_off-->', m.index), after = html.indexOf('<!--/email_off-->', m.index);
      assert.ok(before >= 0 && after > m.index && html.lastIndexOf('<!--/email_off-->', m.index) < before, `${f}: ${m[0]} not inside email_off`);
    }
  }
});
