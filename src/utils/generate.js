// Savollarni moddalar matnidan avtomatik tuzadi (internet va AI’siz).
// To‘g‘ri javob har doim matndan so‘zma-so‘z olinadi.
import { extractArticles } from './articles.js';
import { normalize, shuffle } from './text.js';

const NUMBERS = ['bir', 'ikki', 'uch', 'to‘rt', 'besh', 'olti', 'yetti', 'o‘n', 'o‘n besh', 'yigirma', 'o‘ttiz', 'ellik'];
const NUMBER = new RegExp(`(?<![\\p{L}\\p{N}‘’ʻʼ])(o‘n besh|o‘n|bir|ikki|uch|to‘rt|besh|olti|yetti|yigirma|o‘ttiz|ellik)(?= (?:ish kuni|kunlik|kun|oylik|oy|yillik|yil|foizi|foiz|baravari)[\\p{L}]*)`, 'iu');
const ACTORS = ['davlat ijrochisi', 'undiruvchi', 'qarzdor', 'sud', 'prokuror', 'ichki ishlar organlari', 'Majburiy ijro byurosi'];
const ACTOR = new RegExp(`(?<![\\p{L}‘’ʻʼ])(${ACTORS.join('|')})(?![\\p{L}‘’ʻʼ])`, 'iu');

function sentencesOf(article) {
  return article.body.split('\n').slice(1)
    .flatMap((line) => line.split(/(?<=\.)\s+(?=\p{Lu})/u))
    .map((s) => s.trim())
    .filter((s) => s.length >= 20 && s.length <= 600 && !s.startsWith('(') && !/:$/.test(s) && !/LexUZ|sharh/i.test(s));
}

const sameCase = (word, atStart) => (atStart ? word[0].toUpperCase() + word.slice(1) : word);
const short = (s) => (s.length > 160 ? `${s.slice(0, 157).trimEnd()}…` : s);
const pick = (list, n) => shuffle(list).slice(0, n);

/** Hujjat matnidan savollar to‘plamini tayyorlaydi. */
export function prepare(text) {
  const articles = extractArticles(text).map((a, index) => ({ ...a, index, title: a.title || `${a.number}-modda`, sentences: sentencesOf(a) }));
  // Bir necha moddada uchraydigan gap "qaysi modda" savoliga yaramaydi.
  const seen = new Map();
  articles.forEach((a) => new Set(a.sentences.map(normalize)).forEach((s) => seen.set(s, (seen.get(s) ?? 0) + 1)));
  articles.forEach((a) => { a.unique = a.sentences.filter((s) => seen.get(normalize(s)) === 1); });
  return articles;
}

/** Bitta modda uchun 3–5 xil savol. Variantlar har chaqiriqda aralashadi, id o‘zgarmaydi. */
export function questionsFor(a, articles, meta) {
  const out = [];
  const source = { docId: meta.docId, lawName: meta.lawName, article: a.number };
  const add = (kind, text, right, wrong, quote) => {
    const distinct = [...new Set(wrong)].filter((w) => normalize(w) !== normalize(right)).slice(0, 3);
    if (distinct.length < 3) return;
    const options = shuffle([right, ...distinct]);
    out.push({
      id: `g-${meta.docId}-${a.number}-${kind}`, text, options, correct: options.indexOf(right),
      explanation: `${a.number}-moddadan: “${quote}”`, source, auto: true, color: a.index,
    });
  };
  const others = articles.filter((x) => x.number !== a.number);
  const otherTitles = () => pick(others.filter((x) => normalize(x.title) !== normalize(a.title)), 6);

  add('title', `${a.number}-moddaning nomi qaysi?`, a.title, otherTitles().map((x) => x.title), a.title);

  const [first] = a.unique;
  if (first) {
    add('which', `Quyidagi qoida qaysi moddada yozilgan?\n“${first}”`,
      `${a.number}-modda. ${a.title}`, otherTitles().map((x) => `${x.number}-modda. ${x.title}`), first);
  }
  const rule = a.unique[1] ?? first;
  if (rule) {
    const foreign = pick(others.filter((x) => x.unique.length), 8)
      .map((x) => pick(x.unique, 1)[0])
      .filter((s) => !normalize(a.body).includes(normalize(s)));
    add('rule', `“${a.title}” (${a.number}-modda) bo‘yicha qaysi qoida yozilgan?`, short(rule), foreign.map(short), rule);
  }
  let blanks = 0;
  for (const [i, s] of a.sentences.entries()) {
    const num = s.match(NUMBER);
    const found = num ?? s.match(ACTOR);
    if (!found) continue;
    const word = found[1];
    const pool = (num ? NUMBERS : ACTORS).filter((x) => normalize(x) !== normalize(word));
    const gap = s.slice(0, found.index) + '_____' + s.slice(found.index + word.length);
    add(`gap${i}`, `${a.number}-modda. Bo‘sh joyni to‘ldiring:\n“${gap}”`, word, pick(pool, 3).map((w) => sameCase(w, found.index === 0)), s);
    if (++blanks === 2) break;
  }
  return out;
}

export const writtenFor = (a, meta) => ({
  id: `gw-${meta.docId}-${a.number}`,
  text: `${a.number}-modda. ${a.title} — mazmunini o‘z so‘zingiz bilan yozing.`,
  modelAnswer: a.body, keywords: [], source: { docId: meta.docId, lawName: meta.lawName, article: a.number },
  auto: true, color: a.index,
});
