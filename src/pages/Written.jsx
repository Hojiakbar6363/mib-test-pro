import { useState } from 'react';
import { Citation, Badge } from '../components/ui.jsx';
import { gradeAnswer } from '../services/grading.js';
import { useQuestions } from '../services/questions.js';
import { recordWritten } from '../services/stats.js';
import { courseStore, isOpen } from '../services/course.js';
import { generateWritten } from '../services/generated.js';
import { articleColor } from '../utils/color.js';
import { shuffle } from '../utils/text.js';

const GRADES = [['full', 'To‘g‘ri'], ['partial', 'Qisman'], ['none', 'Noto‘g‘ri']];
const draftKey = (id) => `mtp.draft.${id}`;

function Task({ q }) {
  const [answer, setAnswer] = useState(() => localStorage.getItem(draftKey(q.id)) ?? '');
  const [result, setResult] = useState(null);
  const [grade, setGrade] = useState(null);
  const [busy, setBusy] = useState(false);
  const [shown, setShown] = useState(false);

  const type = (v) => { setAnswer(v); setResult(null); setGrade(null); try { localStorage.setItem(draftKey(q.id), v); } catch { /* joy yo‘q */ } };
  const check = async () => { setBusy(true); setResult(await gradeAnswer(answer, q)); setBusy(false); };

  return (
    <div className="stack">
      <div className={`card question ${q.color >= 0 ? 'tinted' : ''}`} style={q.color >= 0 ? articleColor(q.color) : undefined}>
        <Badge q={q} />
        <h2>{q.text}</h2>
        <textarea rows="7" value={answer} onChange={(e) => type(e.target.value)} placeholder="Javobingizni shu yerga yozing…" />
        <button className="btn gold" onClick={check} disabled={busy || answer.trim().length < 3}>{busy ? 'Tekshirilmoqda…' : 'Javobni tekshirish'}</button>
        <button className="link" onClick={() => setShown(!shown)}>{shown ? 'Javobni yashirish' : 'Javobni ko‘rsatish'}</button>
        {shown && !result && <div><p className="pre">{q.modelAnswer}</p><Citation source={q.source} /></div>}
      </div>
      {result && (
        <div className="card feedback">
          {result.score !== null && <h3>{result.method === 'ai' ? 'AI bahosi' : 'Kalit so‘zlar qamrovi'}: {result.score}%</h3>}
          {result.comment && <p>{result.comment}</p>}
          <div className="tags">
            {result.found.map((k) => <span key={k} className="tag ok">✓ {k}</span>)}
            {result.missing.map((k) => <span key={k} className="tag bad">✗ {k}</span>)}
          </div>
          <h4>Namunaviy javob</h4>
          <p className="pre">{q.modelAnswer}</p>
          <Citation source={q.source} />
          <p className="muted small">{result.method === 'ai' ? 'AI xato qilishi mumkin.' : 'Bu tekshiruv ma’noni baholamaydi.'} Javobingizni solishtirib, o‘zingiz baholang:</p>
          <div className="chips">
            {GRADES.map(([v, label]) => (
              <button key={v} className={grade === v ? 'on' : ''} onClick={() => { setGrade(v); recordWritten(q.id, v); }}>{label}</button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function Written() {
  const { written: ready } = useQuestions();
  const [auto] = useState(generateWritten);
  const written = [...ready, ...auto].filter((q) => q.source.docId !== 'ijro-qonuni' || isOpen(courseStore.get(), q.source.article));
  // Har kirganda yangi tartib
  const [order, setOrder] = useState(() => shuffle(written.map((q) => q.id)));
  const [i, setI] = useState(0);
  const list = order.map((id) => written.find((q) => q.id === id)).filter(Boolean);
  const q = list[i] ?? list[0];

  return (
    <div className="stack">
      <div className="row between muted">
        <span>Savol {list.indexOf(q) + 1} / {list.length}</span>
        <button className="link" onClick={() => { setOrder(shuffle(order)); setI(0); }}>Aralashtirish</button>
      </div>
      <Task key={q.id} q={q} />
      <div className="grid2">
        <button className="btn outline" disabled={i === 0} onClick={() => setI(i - 1)}>Oldingi</button>
        <button className="btn outline" disabled={i >= list.length - 1} onClick={() => setI(i + 1)}>Keyingi</button>
      </div>
    </div>
  );
}
