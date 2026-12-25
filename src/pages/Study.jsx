import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import QuestionForm from '../components/QuestionForm.jsx';
import Quiz from '../components/Quiz.jsx';
import WrittenSet from '../components/WrittenSet.jsx';
import { Empty } from '../components/ui.jsx';
import { COURSE } from '../config.js';
import { checkDeadline, courseStore, currentIndex, isOpen, logAnswers, pass, remember, saveSession, seenOf, startClock } from '../services/course.js';
import { isChanged, lawArticles, lawMeta } from '../services/generated.js';
import { customStore } from '../services/questions.js';
import { useStore } from '../services/store.js';
import { articleColor } from '../utils/color.js';
import { courseTests, courseWritten } from '../utils/course.js';

export default function Study() {
  const { number } = useParams();
  return <Article key={number} number={number} />;
}

function Article({ number }) {
  const s = useStore(courseStore);
  const [mode, setMode] = useState('read');
  const [tests, setTests] = useState(null);
  const [message, setMessage] = useState('');
  const [adding, setAdding] = useState(false);
  useEffect(() => { checkDeadline(); }, []);
  useEffect(() => { window.scrollTo(0, 0); }, [mode]);

  const index = lawArticles.findIndex((a) => a.number === number);
  const a = lawArticles[index];
  if (!a) return <Empty>Modda topilmadi.</Empty>;
  if (!isOpen(s, number)) return <Empty>🔒 Avval oldingi moddani o‘zlashtiring. <Link to="/course">Ro‘yxatga qaytish</Link></Empty>;

  const current = index === currentIndex(s);
  const next = lawArticles[index + 1];
  const hours = s.startedAt ? Math.max(0, Math.ceil((s.startedAt + COURSE.days * 86400000 - Date.now()) / 3600000)) : null;

  const startTests = () => {
    if (current) startClock();
    const set = courseTests(a, lawArticles, lawMeta, customStore.get().tests, undefined, seenOf(number, 't'));
    remember(number, 't', set.map((q) => q.id));
    setTests(set);
    setMessage(''); setMode('test');
  };
  // Tugallanmagan to‘plam bo‘lsa davom etadi, aks holda yangisi tuziladi
  const pending = s.session?.number === number && s.session.at > 0 ? s.session : null;
  const startWritten = (renew) => {
    if (current) startClock();
    if (renew || !pending) {
      const items = courseWritten(a, lawMeta, undefined, seenOf(number, 'w'));
      remember(number, 'w', items.map((q) => q.text));
      saveSession({ number, items, at: 0, ok: 0 });
    }
    setMessage(''); setMode('written');
  };
  const finish = (kind, ok, total) => {
    const need = Math.min(total, kind === 'testPassed' ? COURSE.passTests : COURSE.passWritten);
    const passed = ok >= need;
    if (passed && current) pass(kind, number);
    setMessage(passed ? `✓ ${ok} / ${total} — bu bosqichdan o‘tdingiz.` : `${ok} / ${total}. O‘tish uchun kamida ${need} ta kerak. Moddani qayta o‘qib, yana urinib ko‘ring.`);
    setMode('read');
  };

  if (mode === 'test') {
    return <Quiz questions={tests} title={`${number}-modda`} track={false} onAnswer={(ok) => logAnswers('tests', ok)}
      onFinish={(ok, total) => finish('testPassed', ok, total)} onExit={() => setMode('read')} />;
  }
  if (mode === 'written') {
    if (!s.session) return null;
    return <WrittenSet session={s.session} color={index} onSave={saveSession} onAnswer={(ok) => logAnswers('written', ok)}
      onExit={() => setMode('read')} onFinish={(ok, total) => { saveSession(null); finish('writtenPassed', ok, total); }} />;
  }

  const mastered = s.mastered[number];
  return (
    <div className="stack">
      {message && <div className="card" role="status">{message}</div>}
      {mastered && !mastered.skipped && (
        <div className="card feedback ok"><h3>✓ O‘zlashtirildi</h3><p>{new Date(mastered.at).toLocaleDateString('ru-RU')}</p>
          {next && <Link className="btn gold" to={`/study/${encodeURIComponent(next.number)}`}>Keyingi modda: {next.number}</Link>}
        </div>
      )}
      {isChanged(number) && <p className="error">⚠ Bu modda keyin o‘zgartirilgan. lex.uz dagi amaldagi matnni o‘qing.</p>}
      <article className="card tinted" style={articleColor(index)}><pre className="lawtext">{a.body}</pre></article>
      {current && <p className="muted center">{hours === null ? `Boshlaganingizdan so‘ng ${COURSE.days} kun vaqt beriladi.` : `Qolgan vaqt: ${Math.floor(hours / 24)} kun ${hours % 24} soat`}</p>}
      <h3 className="center">Shu moddadan savol tuzish (avtomatik)</h3>
      <button className="btn gold" onClick={startTests}>Yangi test tuzish ({COURSE.questions} ta){current && s.testPassed && ' ✓'}</button>
      {pending && <button className="btn gold" onClick={() => startWritten(false)}>Yozmani davom ettirish ({pending.at} / {pending.items.length})</button>}
      <button className="btn gold" onClick={() => startWritten(true)}>Yangi yozma savollar tuzish ({COURSE.questions} ta){current && s.writtenPassed && ' ✓'}</button>
      {current && isChanged(number) && <button className="btn outline" onClick={() => pass('testPassed', number, true)}>O‘tkazib yuborish (eski matn)</button>}
      {adding
        ? <QuestionForm source={{ ...lawMeta, article: number }} onDone={() => setAdding(false)} />
        : <button className="link" onClick={() => setAdding(true)}>O‘zim savol yozib qo‘shaman</button>}
      <Link className="btn outline" to="/course">Moddalar ro‘yxati</Link>
    </div>
  );
}
