const str = (v) => typeof v === 'string' && v.trim().length > 0;

/** Import qilinadigan savollar faylini tekshiradi. Xato bo‘lsa, hech narsa saqlanmaydi. */
export function parseQuestionFile(json) {
  const data = JSON.parse(json.replace(/^\uFEFF/, ''));
  const tests = data.tests ?? [];
  const written = data.written ?? [];
  const errors = [];
  if (!Array.isArray(tests) || !Array.isArray(written)) throw new Error('"tests" va "written" ro‘yxat bo‘lishi kerak.');
  const checkSource = (q, label) => {
    if (!str(q?.source?.lawName) || !str(String(q?.source?.article ?? '')))
      errors.push(`${label}: qonun nomi va modda raqami ko‘rsatilmagan`);
  };
  tests.forEach((q, i) => {
    const label = `Test ${i + 1}`;
    if (!str(q?.text)) errors.push(`${label}: savol matni yo‘q`);
    if (!Array.isArray(q?.options) || q.options.length !== 4 || !q.options.every(str))
      errors.push(`${label}: aniq 4 ta variant bo‘lishi kerak`);
    else if (new Set(q.options.map((o) => o.trim())).size !== 4) errors.push(`${label}: variantlar takrorlangan`);
    if (!Number.isInteger(q?.correct) || q.correct < 0 || q.correct > 3)
      errors.push(`${label}: "correct" 0, 1, 2 yoki 3 bo‘lishi kerak`);
    checkSource(q, label);
  });
  written.forEach((q, i) => {
    const label = `Yozma ${i + 1}`;
    if (!str(q?.text) || !str(q?.modelAnswer)) errors.push(`${label}: savol yoki namunaviy javob yo‘q`);
    checkSource(q, label);
  });
  if (errors.length) throw new Error(errors.slice(0, 5).join('; '));
  if (!tests.length && !written.length) throw new Error('Faylda savol topilmadi.');
  return { tests, written };
}
