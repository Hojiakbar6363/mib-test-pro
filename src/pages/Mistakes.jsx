import { useState } from 'react';
import Quiz from '../components/Quiz.jsx';
import { Citation, Empty, Badge } from '../components/ui.jsx';
import { generateTests } from '../services/generated.js';
import { useQuestions } from '../services/questions.js';
import { statsStore } from '../services/stats.js';
import { useStore } from '../services/store.js';
import { shuffle, shuffleOptions } from '../utils/text.js';

export default function Mistakes() {
  const { tests: ready } = useQuestions();
  const [auto] = useState(generateTests);
  const tests = [...ready, ...auto];
  const { mistakes } = useStore(statsStore);
  const [run, setRun] = useState(null);
  const list = tests.filter((q) => mistakes[q.id]);

  if (run) return <Quiz questions={run} title="Xatolar ustida ishlash" onExit={() => setRun(null)} />;
  if (!list.length) return <Empty>Hozircha xato savol yo‘q. Xato javob bergan savollaringiz shu yerda to‘planadi.</Empty>;
  return (
    <div className="stack">
      <button className="btn gold" onClick={() => setRun(shuffle(list).map(shuffleOptions))}>Qayta ishlash ({list.length} ta)</button>
      {list.map((q) => (
        <div className="card" key={q.id}>
          <Badge q={q} />
          <h3 className="pre">{q.text}</h3>
          <p className="muted small">Xato qilingan: {mistakes[q.id]} marta</p>
          <Citation source={q.source} />
        </div>
      ))}
    </div>
  );
}
