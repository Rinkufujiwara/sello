// Tips from students who went before: experience, not rules. Shown inside the item they are about, apart from the
// official steps, and always marked as not official. Keyed by the item id (plans.js / plans_more.js).
// Each tip: text (what helped, in plain words), who (country and year, never a name). Add one only when the person
// agreed to share it; the official steps stay as they are (a tip adds, it never replaces).
// How to add one: docs/tips.md.
export const TIPS = {
  es_criminal: [{ text: '学生のビザでは、アポスティーユは要らないと大使館に言われた。公式ページには「要る」とある。費用をかける前に、大使館にメールで聞くとよい', who: 'スペインに留学した学生' }],
  es_medical: [{ text: '学生のビザでは、アポスティーユは要らないと大使館に言われた。公式ページには「要る」とある。費用をかける前に、大使館にメールで聞くとよい', who: 'スペインに留学した学生' }],
  es_funds: [{ text: '学生のビザでは、アポスティーユは要らないと大使館に言われた。公式ページには「要る」とある。費用をかける前に、大使館にメールで聞くとよい', who: 'スペインに留学した学生' }],
};
export const tipsFor = id => TIPS[id] || [];
