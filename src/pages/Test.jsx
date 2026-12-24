import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Quiz from '../components/Quiz.jsx';
import { generateTests, isChanged, lawArticles } from '../services/generated.js';
import { courseStore, isOpen } from '../services/course.js';
import { useStore } from '../services/store.js';
import { useQuestions } from '../services/questions.js';
import { shuffle, shuffleOptions } from '../utils/text.js';

export default function Test() {
  const { tests: ready } = useQuestions();
  const [params] = useSearchParams();
  const [article, setArticle] = useState(params.get('modda') ?? '');
  const [count, setCount] = useState(25);
  const [changed, setChanged] = useState(false);
  const [auto] = useState(generateTests); // har kirganda yangidan tuziladi
  const [run, setRun] = useState(null);

  const progress = useStore(courseStore);
  const open = (q) => q.source.docId !== 'ijro-qonuni' || isOpen(progress, q.source.article);
  const all = [...ready, ...auto].filter(open);
  const pool = article
    ? all.filter((q) => q.source.docId === 'ijro-qonuni' && q.source.article === article)
    : all.filter((q) => changed || !q.auto || !isChanged(q.source.article));

  // Har boshlaganda savollar ham, variantlar ham aralashadi
  const start = () => setRun(shuffle(pool).slice(0, count || pool.length).map(shuffleOptions));

  if (run) return <Quiz questions={run} title={article ? `${article}-modda` : 'Aralash test'} onExit={() => setRun(null)} />;
  return (
    <div className="stack">
      <div className="card stack">
        <label>Modda
          <select value={article} onChange={(e) => setArticle(e.target.value)}>
            <option value="">Barcha moddalar</option>
            {lawArticles.filter((a) => isOpen(progress, a.number)).map((a) => <option key={a.number} value={a.number}>{a.number}-modda. {a.title}</option>)}
          </select>
        </label>
        <fieldset>
          <legend>Savollar soni</legend>
          <div className="chips">
            {[10, 25, 50, 0].map((n) => (
              <button key={n} className={count === n ? 'on' : ''} onClick={() => setCount(n)}>{n || 'Hammasi'}</button>
            ))}
          </div>
        </fieldset>
        {!article && <label className="check"><input type="checkbox" checked={changed} onChange={(e) => setChanged(e.target.checked)} />O‘zgargan moddalarni ham qo‘shish</label>}
        {article && isChanged(article) && <p className="error">⚠ Bu modda keyin o‘zgartirilgan. Savollar eski matndan tuzilgan.</p>}
      </div>
      <p className="muted center">{pool.length} ta savol. Har safar tartib va variantlar aralashadi.</p>
      <button className="btn gold" onClick={start} disabled={!pool.length}>Testni boshlash</button>
    </div>
  );
}
