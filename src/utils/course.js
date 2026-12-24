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
export function courseTests(a, articles, meta, custom = [], n = COURSE.questions) {
  const bank = bankOf(articles);
  const all = [...bank.values()].flatMap((s) => [...s]);
  const source = { docId: meta.docId, lawName: meta.lawName, article: a.number };
  const gaps = [];
  a.sentences.forEach((s, si) => wordsOf(s).forEach(({ w, i }, wi) => {
    if (isContent(w)) gaps.push({ s, si, w, i, wi });
  }));
  const made = [];
  const used = new Set();
  // Avval har xil so‘zlar, gaplar bo‘yicha aralash
  for (const g of shuffle(gaps)) {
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
  const first = shuffle([...own, ...general]).slice(0, n);
  return shuffle([...first, ...made.slice(0, n - first.length)]);
}

/** Bitta moddadan n ta yozma savol. */
export function courseWritten(a, meta, n = COURSE.questions) {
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
  const c = shuffle(unique(cont)).slice(0, 5);
  const m = shuffle(unique(miss)).slice(0, n - 1 - c.length);
  return shuffle([title, ...c, ...m]);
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
