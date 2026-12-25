// Yuklangan hujjat moddasidan avtomatik mashq (kurs natijalariga ta’sir qilmaydi).
import { useMemo, useState } from 'react';
import Quiz from './Quiz.jsx';
import WrittenSet from './WrittenSet.jsx';
import { remember, seenOf } from '../services/course.js';
import { courseTests, courseWritten } from '../utils/course.js';
import { prepare } from '../utils/generate.js';
import { customStore } from '../services/questions.js';

export default function AutoPractice({ doc, number }) {
  const articles = useMemo(() => prepare(doc.text), [doc]);
  const [tests, setTests] = useState(null);
  const [session, setSession] = useState(null);
  const [message, setMessage] = useState('');
  const a = articles.find((x) => x.number === number);
  if (!a) return null;
  const key = `${doc.id}:${number}`;
  const meta = { docId: doc.id, lawName: doc.name };

  const startTest = () => {
    const set = courseTests(a, articles, meta, customStore.get().tests, undefined, seenOf(key, 't'));
    if (!set.length) return setMessage('Bu moddada savol tuzish uchun matn yetarli emas.');
    remember(key, 't', set.map((q) => q.id));
    setTests(set); setMessage('');
  };
  const startWritten = () => {
    const items = courseWritten(a, meta, undefined, seenOf(key, 'w'));
    remember(key, 'w', items.map((q) => q.text));
    setSession({ items, at: 0, ok: 0 }); setMessage('');
  };

  if (tests) return <Quiz questions={tests} title={`${number}-modda`} track={false} onExit={() => setTests(null)} />;
  if (session) {
    return <WrittenSet session={session} color={-1} onSave={setSession} onExit={() => setSession(null)}
      onFinish={(ok, total) => { setSession(null); setMessage(`Yozma mashq: ${ok} / ${total}`); }} />;
  }
  return (
    <div className="card stack">
      <h3>Shu moddadan savol tuzish (avtomatik)</h3>
      <button className="btn gold" onClick={startTest}>Yangi test tuzish</button>
      <button className="btn gold" onClick={startWritten}>Yangi yozma savollar tuzish</button>
      {message && <p>{message}</p>}
    </div>
  );
}
