// Question cards as A2UI v0.9 messages (basic catalog), built from the fixed field types.
// The agent only picks question ids and words a title, a lead and tips; the card itself is built here.
import { labelOf } from './fields.js';

export const VERSION = 'v0.9';
export const CATALOG = 'https://a2ui.org/specification/v0_9/basic_catalog.json';
const PLACEHOLDER = { kana: 'カタカナで', roman: 'ローマ字（大文字）で', zip_jp: '例：231-0021', zip_es: '例：14003',
  email: 'name@example.com', tel: '例：090-1234-5678', nie: '例：Y1234567X', number: '数字で' };

function field(f, tip, v) {
  const value = { path: `/answers/${f.id}` }, label = labelOf(f, v), out = [];
  if (f.type === 'choice') out.push({ id: `f_${f.id}`, component: 'ChoicePicker', label, variant: 'mutuallyExclusive', ...(f.options.length > 6 ? { displayStyle: 'dropdown' } : {}), options: f.options.map(([value_, l, kw]) => ({ label: l, value: value_, ...(kw ? { keywords: kw } : {}) })), value });
  else if (f.type === 'date') out.push({ id: `f_${f.id}`, component: 'DateTimeInput', label, enableDate: true, enableTime: false, value });
  else out.push({ id: `f_${f.id}`, component: 'TextField', label, textFieldType: f.type === 'number' ? 'number' : 'shortText', placeholder: PLACEHOLDER[f.type] || '', value, ...(f.suggest ? { suggest: f.suggest } : {}), ...(f.same ? { same: f.same.map(([ids, label]) => ({ paths: ids.split('+').map(id => `/answers/${id}`), label })) } : {}) });
  const note = tip || f.hint;
  if (note) out.push({ id: `h_${f.id}`, component: 'Text', text: note, variant: 'caption' });
  return out;
}

export function cardMessages(fields, { title, lead = '', tips = {}, who, editing = false, view = null, surfaceId = 'sello-q' }) {
  const children = ['who', 'title'], comps = [];
  if (lead) { children.push('lead'); comps.push({ id: 'lead', component: 'Text', text: lead, variant: 'body' }); }
  for (const f of fields) { const part = field(f, tips[f.id] || '', view); children.push(...part.map(c => c.id)); comps.push(...part); }
  children.push('actions');
  const skippable = fields.filter(f => f.group !== 'start').map(f => f.id), buttons = ['send'];
  if (skippable.length && !editing) {
    buttons.unshift('later');
    comps.push({ id: 'later', component: 'Button', child: 'later_t', variant: 'borderless', action: { event: { name: 'later', context: { fields: skippable } } } },
      { id: 'later_t', component: 'Text', text: 'あとで書く' });
  }
  comps.push(
    { id: 'root', component: 'Column', children },
    { id: 'who', component: 'Text', text: who, variant: 'caption' },
    { id: 'title', component: 'Text', text: title, variant: 'h3' },
    { id: 'actions', component: 'Row', children: buttons },
    { id: 'send', component: 'Button', child: 'send_t', variant: 'primary', action: { event: { name: 'answer', context: { answers: { path: '/answers' }, fields: fields.map(f => f.id) } } } },
    { id: 'send_t', component: 'Text', text: editing ? '保存する' : '次へ' },
  );
  const m = body => ({ version: VERSION, ...body });
  return [
    m({ createSurface: { surfaceId, catalogId: CATALOG } }),
    m({ updateComponents: { surfaceId, components: comps } }),
    m({ updateDataModel: { surfaceId, path: '/', value: { answers: Object.fromEntries(fields.map(f => [f.id, ''])) } } }),
  ];
}
