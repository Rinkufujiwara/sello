// The e-mail that books an appointment at the Consular Section of the Embassy of Spain in Tokyo.
// What it must contain comes from the embassy's notice: name, passport number, the procedure, the preferred weekday,
// to emb.tokio.sc@maec.es, one booking per procedure and per person.
// https://www.exteriores.gob.es/Embajadas/tokio/ja/Comunicacion/Noticias/Paginas/Articulos/20240708_NOT03.aspx
// The text is made in the browser; the user's own mail app sends it.

export const CITA_TO = 'emb.tokio.sc@maec.es';
export const DAYS = [['lunes', '月'], ['martes', '火'], ['miércoles', '水'], ['jueves', '木'], ['viernes', '金']];

const up = s => String(s || '').trim().toUpperCase();

export function citaMail(a, days = []) {
  const name = [up(a.given_roman), up(a.surname_roman)].filter(Boolean).join(' ') || '（名前）';
  const pass = up(a.pp_number) || '（パスポート番号）';
  const es = DAYS.filter(([d]) => days.includes(d)).map(([d]) => d);
  const ja = DAYS.filter(([d]) => days.includes(d)).map(([, j]) => `${j}曜日`);
  const subject = `Cita previa - Visado nacional de estudios - ${name}`;
  const body = [
    'Estimados señores:',
    '',
    'Me gustaría solicitar cita previa en la Sección Consular para el siguiente trámite.',
    '',
    `- Nombre y apellidos: ${name}`,
    `- Número de pasaporte: ${pass}`,
    '- Trámite: Visado nacional (estudios)',
    `- Día(s) preferido(s): ${es.join(', ') || '(cualquier día)'}`,
    '',
    'Muchas gracias.',
    name,
    '',
    '----',
    '在日スペイン大使館 領事部 御中',
    '',
    '下記の手続きの予約をお願いいたします。',
    `・氏名：${name}`,
    `・パスポート番号：${pass}`,
    '・手続き：留学のナショナルビザ（visado nacional de estudios）',
    `・希望の曜日：${ja.join('、') || '特になし'}`,
    '',
    'よろしくお願いいたします。',
  ].join('\n');
  const missing = [];
  if (!a.given_roman || !a.surname_roman) missing.push('名前（ローマ字）');
  if (!a.pp_number) missing.push('パスポート番号');
  if (!days.length) missing.push('希望の曜日');
  return { to: CITA_TO, subject, body, missing, mailto: `mailto:${CITA_TO}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}` };
}
