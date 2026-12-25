// Kurs mantiqi: savollar, yozma javobni tekshirish, muddat. Toza funksiyalar (sinov uchun qulay).
import { questionsFor } from './generate.js';
import { normalize, shuffle } from './text.js';
import { COURSE } from '../config.js';

const WORD = /[\p{L}\p{N}‘’ʻʼ'-]+/gu;
const wordsOf = (s) => [...s.matchAll(WORD)].map((m) => ({ w: m[0], i: m.index }));
const isContent = (w) => w.replace(/[‘’ʻʼ'-]/g, '').length >= 4;
const stem = (w) => normalize(w).slice(0, 5);

function wordBank(articles) {
  const bank = new Map(); // qo‘shimchasi bir xil so‘zlar ishonarli variant bo‘ladi
  for (const a of articles) for (const s of a.sentences) for (const { w } of wordsOf(s)) {
    if (!isContent(w)) continue;
    const low = w.toLowerCase();
    const key = low.slice(-3);
    if (!bank.has(key)) bank.set(key, new Set());
    bank.get(key).add(low);
  }
  return bank;
}

const banks = new WeakMap();
const bankOf = (articles) => banks.get(articles) ?? banks.set(articles, wordBank(articles)).get(articles);

/** Bitta moddadan n ta test. Har chaqiriqda boshqa tanlov. */
export function courseTests(a, articles, meta, custom = [], n = COURSE.questions, seen = new Set()) {
  const bank = bankOf(articles);
  const all = [...bank.values()].flatMap((s) => [...s]);
  const source = { docId: meta.docId, lawName: meta.lawName, article: a.number };
  const gaps = [];
  a.sentences.forEach((s, si) => wordsOf(s).forEach(({ w, i }, wi) => {
    if (isContent(w)) gaps.push({ s, si, w, i, wi });
  }));
  const made = [];
  const used = new Set();
  // Yaqinda berilgan savollar oxiriga suriladi, qolganlari aralash
  const fresh = (list, key) => shuffle(list).sort((x, y) => seen.has(key(x)) - seen.has(key(y)));
  for (const g of fresh(gaps, (g) => `c-${a.number}-${g.si}-${g.wi}`)) {
    if (made.length >= n) break;
    const low = g.w.toLowerCase();
    if (used.has(low)) continue;
    const near = shuffle([...(bank.get(low.slice(-3)) ?? [])]).filter((x) => stem(x) !== stem(low));
    const wrong = [...new Set([...near, ...shuffle(all).slice(0, 8).filter((x) => stem(x) !== stem(low))])].slice(0, 3);
    if (wrong.length < 3) continue;
    used.add(low);
    const upper = g.w[0] !== g.w[0].toLowerCase();
    const options = shuffle([g.w, ...wrong.map((x) => (upper ? x[0].toUpperCase() + x.slice(1) : x))]);
    made.push({
      id: `c-${a.number}-${g.si}-${g.wi}`,
      text: `${a.number}-modda. Bo‘sh joyni to‘ldiring:\n“${g.s.slice(0, g.i)}_____${g.s.slice(g.i + g.w.length)}”`,
      options, correct: options.indexOf(g.w), explanation: `${a.number}-moddadan: “${g.s}”`,
      source, auto: true, color: a.index,
    });
  }
  const general = questionsFor(a, articles, meta).filter((q) => !q.id.includes('-gap'));
  const own = custom.filter((q) => q.source.docId === meta.docId && q.source.article === a.number);
  const ready = [...own, ...general];
  let first = shuffle(ready.filter((q) => !seen.has(q.id))).slice(0, n);
  // Yangi savollar yetmasa, avval berilganlari bilan to‘ldiriladi
  const missing = n - first.length - made.length;
  if (missing > 0) first = [...first, ...shuffle(ready.filter((q) => seen.has(q.id))).slice(0, missing)];
  return shuffle([...first, ...made.slice(0, n - first.length)]);
}

/** Bitta moddadan n ta yozma savol. */
export function courseWritten(a, meta, n = COURSE.questions, seen = new Set()) {
  const title = { kind: 'title', text: `${a.number}-moddaning nomini yozing.`, expected: a.title, min: 0.65 };
  const cont = [];
  const miss = [];
  for (const s of a.sentences) {
    const words = wordsOf(s);
    if (words.length >= 6) {
      for (const part of [0.5, 0.35, 0.65]) {
        const cut = words[Math.max(3, Math.round(words.length * part))]?.i;
        if (cut) cont.push({ kind: 'cont', text: `Gapni davom ettiring:\n“${s.slice(0, cut).trim()} …”`, expected: s.slice(cut).trim(), min: 0.5 });
      }
    }
    for (let k = 0; k + 2 <= words.length; k += 2) {
      const part = words.slice(k, k + 2);
      if (!part.some((x) => isContent(x.w))) continue;
      const from = part[0].i;
      const to = part.at(-1).i + part.at(-1).w.length;
      miss.push({ kind: 'miss', text: `Tushib qolgan so‘zlarni yozing:\n“${s.slice(0, from)}_____${s.slice(to)}”`, expected: s.slice(from, to), min: 0.65 });
    }
  }
  const unique = (list) => [...new Map(list.map((q) => [q.text, q])).values()];
  const fresh = (list) => shuffle(unique(list)).sort((x, y) => seen.has(x.text) - seen.has(y.text));
  const t = seen.has(title.text) ? [] : [title];
  const c = fresh(cont).slice(0, 5);
  const m = fresh(miss).slice(0, n - t.length - c.length);
  const set = [...t, ...c, ...m];
  if (set.length < n) set.push(...fresh([title, ...cont]).filter((q) => !set.some((x) => x.text === q.text)).slice(0, n - set.length));
  return shuffle(set);
}

/** Javobdagi so‘zlar kutilgan matnni qanchalik qamraydi (ma’noni emas, so‘zlarni tekshiradi). */
export function gradeText(answer, question) {
  const given = new Set(wordsOf(answer).map((x) => stem(x.w)));
  const need = [...new Set(wordsOf(question.expected).map((x) => stem(x.w)))];
  const score = need.length ? need.filter((x) => given.has(x)).length / need.length : 0;
  return { score: Math.round(score * 100), ok: score >= question.min };
}

/** Muddat o‘tgan bo‘lsa, joriy modda natijalari bekor qilinadi. */
export function expire(state, now = Date.now()) {
  if (!state.startedAt || now - state.startedAt < COURSE.days * 86400000) return state;
  return { ...state, startedAt: null, testPassed: false, writtenPassed: false, session: null };
}

export const dayKey = (t = Date.now()) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/**
 * Bir oylik davomat: har kun uchun 'yes' (kirilgan), 'no' (kirilmagan)
 * yoki '' (hisob boshlanishidan oldin / hali kelmagan).
 */
export function monthDays(year, month, visited, today = dayKey()) {
  const first = [...visited].sort()[0] ?? today;
  const offset = (new Date(year, month, 1).getDay() + 6) % 7; // hafta dushanbadan boshlanadi
  const count = new Date(year, month + 1, 0).getDate();
  const days = Array.from({ length: count }, (_, i) => {
    const key = dayKey(new Date(year, month, i + 1).getTime());
    let status = '';
    if (visited.has(key)) status = 'yes';
    else if (key >= first && key < today) status = 'no';
    return { day: i + 1, key, status, today: key === today };
  });
  return { offset, days, first };
}
