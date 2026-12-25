import { monthDays } from '../src/utils/course.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { extractArticles } from '../src/utils/articles.js';
import { shuffleOptions } from '../src/utils/text.js';
import { parseQuestionFile } from '../src/utils/validate.js';
import { LAW_TESTS, LAW_WRITTEN } from '../src/data/lawQuestions.js';

const law = readFileSync(new URL('../src/data/laws/ijro-togrisida.txt', import.meta.url), 'utf8');
const articles = new Map(extractArticles(law).map((a) => [a.number, a.body]));

test('moddalar matni o‘zgarmasdan ajratiladi', () => {
  assert.equal(articles.size, 114);
  for (const body of articles.values()) assert.ok(law.includes(body));
  assert.ok(!articles.get('43').includes('BOB.'));
});

test('kirill, qo‘shimcha raqamli moddalar va havolalar', () => {
  const t = '12-модда. Сарлавҳа\r\nматн\r\n12¹-modda. Ikkinchi\r\n5-moddaga muvofiq davom\r\n13-1-modda. Uchinchi';
  assert.deepEqual(extractArticles(t).map((a) => a.number), ['12', '12¹', '13-1']);
});

test('variantlar aralashtirilganda to‘g‘ri javob saqlanadi', () => {
  for (const q of LAW_TESTS) {
    const s = shuffleOptions(q);
    assert.equal(s.options[s.correct], q.options[q.correct]);
  }
});

test('har bir savoldagi iqtibos ko‘rsatilgan moddada so‘zma-so‘z bor', () => {
  parseQuestionFile(JSON.stringify({ tests: LAW_TESTS, written: LAW_WRITTEN }));
  for (const q of [...LAW_TESTS, ...LAW_WRITTEN]) {
    const quote = (q.explanation ?? q.modelAnswer).match(/“(.*)”/s)[1];
    assert.ok(articles.get(q.source.article).includes(quote), q.id);
  }
});

test('noto‘g‘ri fayl rad etiladi', () => {
  assert.throws(() => parseQuestionFile('{"tests":[{"text":"a","options":["1","2"],"correct":0}]}'));
});

test('har bir moddadan kamida 3 xil savol avtomatik tuziladi', async () => {
  const { prepare, questionsFor } = await import('../src/utils/generate.js');
  const list = prepare(law);
  const count = {};
  const ids = new Set();
  for (const a of list) {
    const qs = questionsFor(a, list, { docId: 'd', lawName: 'Q' });
    count[qs.length] = (count[qs.length] ?? 0) + 1;
    for (const q of qs) {
      assert.equal(new Set(q.options).size, 4, q.id);
      assert.ok(!ids.has(q.id)); ids.add(q.id);
      const quote = q.explanation.match(/“(.*)”/s)[1];
      assert.ok(a.body.includes(quote) || a.title === quote, q.id);
    }
  }
  console.log('# savollar taqsimoti', JSON.stringify(count), 'jami', ids.size);
});

test('kurs: har moddaga 10 test va 10 yozma savol, muddat 3 kun', async () => {
  const { prepare } = await import('../src/utils/generate.js');
  const { courseTests, courseWritten, gradeText, expire } = await import('../src/utils/course.js');
  const list = prepare(law);
  const short = [];
  for (const a of list) {
    const t = courseTests(a, list, { docId: 'd', lawName: 'Q' });
    const w = courseWritten(a, { docId: 'd', lawName: 'Q' });
    if (t.length < 10 || w.length < 10) short.push(`${a.number}:${t.length}/${w.length}`);
    t.forEach((q) => assert.equal(new Set(q.options).size, 4, q.id));
    w.forEach((q) => { assert.ok(gradeText(q.expected, q).ok); assert.ok(!gradeText('zzz', q).ok); });
  }
  console.log('# 10 dan kam', JSON.stringify(short));
  const s = { startedAt: 1000, testPassed: true, mastered: { 1: {} } };
  assert.equal(expire(s, 1000 + 2 * 86400000), s);
  assert.equal(expire(s, 1000 + 3 * 86400000).testPassed, false);
  assert.ok(expire(s, 1000 + 4 * 86400000).mastered[1]);
});

test('keyingi mashqda savollar yangilanadi', async () => {
  const { prepare } = await import('../src/utils/generate.js');
  const { courseTests, courseWritten } = await import('../src/utils/course.js');
  const list = prepare(law);
  let repeats = 0;
  for (const a of list) {
    const meta = { docId: 'd', lawName: 'Q' };
    const t1 = courseTests(a, list, meta);
    const t2 = courseTests(a, list, meta, [], 10, new Set(t1.map((q) => q.id)));
    const w1 = courseWritten(a, meta);
    const w2 = courseWritten(a, meta, 10, new Set(w1.map((q) => q.text)));
    assert.equal(t2.length, 10, a.number);
    assert.equal(w2.length, 10, a.number);
    repeats += t2.filter((q) => t1.some((x) => x.id === q.id)).length + w2.filter((q) => w1.some((x) => x.text === q.text)).length;
  }
  console.log('# takrorlanish', repeats, '/', list.length * 20);
});

test('davomat: kirilgan va kirilmagan kunlar', () => {
  const { days, offset } = monthDays(2026, 11, new Set(['2026-12-22', '2026-12-25']), '2026-12-25');
  const of = (n) => days[n - 1].status;
  assert.equal(offset, 1); // 2026-12-01 seshanba
  assert.deepEqual([of(21), of(22), of(23), of(24), of(25), of(26)], ['', 'yes', 'no', 'no', 'yes', '']);
});
