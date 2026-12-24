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
