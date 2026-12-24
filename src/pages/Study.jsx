import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import QuestionForm from '../components/QuestionForm.jsx';
import Quiz from '../components/Quiz.jsx';
import { Empty } from '../components/ui.jsx';
import { COURSE } from '../config.js';
import { checkDeadline, courseStore, currentIndex, isOpen, logAnswers, pass, saveSession, startClock } from '../services/course.js';
import { isChanged, lawArticles, lawMeta } from '../services/generated.js';
import { customStore } from '../services/questions.js';
import { useStore } from '../services/store.js';
import { articleColor } from '../utils/color.js';
import { courseTests, courseWritten, gradeText } from '../utils/course.js';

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
    setTests(courseTests(a, lawArticles, lawMeta, customStore.get().tests));
    setMessage(''); setMode('test');
  };
  const startWritten = () => {
    if (current) startClock();
    if (courseStore.get().session?.number !== number) saveSession({ number, items: courseWritten(a, lawMeta), at: 0, ok: 0 });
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
    return <Written color={index} onExit={() => setMode('read')} onFinish={(ok, total) => { saveSession(null); finish('writtenPassed', ok, total); }} />;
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
      <button className="btn gold" onClick={startTests}>{current && s.testPassed ? '✓ Test topshirildi (mashq qilish)' : `${COURSE.questions} talik test`}</button>
      <button className="btn gold" onClick={startWritten}>{current && s.writtenPassed ? '✓ Yozma topshirildi (mashq qilish)' : `${COURSE.questions} talik yozma savol`}</button>
      {current && isChanged(number) && <button className="btn outline" onClick={() => pass('testPassed', number, true)}>O‘tkazib yuborish (eski matn)</button>}
      {adding
        ? <QuestionForm source={{ ...lawMeta, article: number }} onDone={() => setAdding(false)} />
        : <button className="btn outline" onClick={() => setAdding(true)}>Shu moddaga savol qo‘shish</button>}
      <Link className="btn outline" to="/course">Moddalar ro‘yxati</Link>
    </div>
  );
}

function Written({ color, onFinish, onExit }) {
  const { session } = useStore(courseStore);
  const [answer, setAnswer] = useState('');
  const [result, setResult] = useState(null);
  if (!session) return null;
  const q = session.items[session.at];
  const total = session.items.length;

  // Natija darhol saqlanadi: ilova yopilsa ham, qayta javob berib bo‘lmaydi
  const check = () => {
    const r = gradeText(answer, q);
    logAnswers('written', r.ok);
    setResult({ ...r, expected: q.expected });
    saveSession({ ...session, at: session.at + 1, ok: session.ok + (r.ok ? 1 : 0), last: q });
  };
  const shown = result ? session.last : q;
  const number = result ? session.at : session.at + 1;
  const advance = () => {
    if (session.at >= total) return onFinish(session.ok, total);
    setAnswer(''); setResult(null);
  };
  if (!shown) return <button className="btn gold" onClick={() => onFinish(session.ok, total)}>Natijani ko‘rish</button>;

  return (
    <div className="stack">
      <div className="row between muted"><span>Yozma savol {number} / {total}</span><button className="link" onClick={onExit}>Moddaga qaytish</button></div>
      <div className="card question tinted" style={articleColor(color)}>
        <h2>{shown.text}</h2>
        <textarea rows="5" value={answer} disabled={!!result} onChange={(e) => setAnswer(e.target.value)} placeholder="Javobingizni yozing…" />
        {!result && <button className="btn gold" onClick={check} disabled={answer.trim().length < 2}>Tekshirish</button>}
      </div>
      {result && (
        <>
          <div className={`card feedback ${result.ok ? 'ok' : 'bad'}`} role="status">
            <h3>{result.ok ? '✓ Qabul qilindi' : '✗ Yetarli emas'} · {result.score}%</h3>
            <p className="pre">Matnda: {result.expected}</p>
          </div>
          <button className="btn gold" onClick={advance}>{session.at < total ? 'Keyingi savol' : 'Natijani ko‘rish'}</button>
        </>
      )}
    </div>
  );
}
