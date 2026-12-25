import { useState } from 'react';
import { gradeText } from '../utils/course.js';
import { articleColor } from '../utils/color.js';

/** Yozma savollar to‘plami. Holat tashqarida saqlanadi (session), natija har javobda yoziladi. */
export default function WrittenSet({ session, color, onSave, onAnswer, onFinish, onExit }) {
  const [answer, setAnswer] = useState('');
  const [result, setResult] = useState(null);
  const total = session.items.length;
  const shown = result ? session.last : session.items[session.at];
  if (!shown) return <button className="btn gold" onClick={() => onFinish(session.ok, total)}>Natijani ko‘rish</button>;

  const check = () => {
    const r = gradeText(answer, shown);
    onAnswer?.(r.ok);
    setResult({ ...r, expected: shown.expected });
    onSave({ ...session, at: session.at + 1, ok: session.ok + (r.ok ? 1 : 0), last: shown });
  };
  const advance = () => {
    if (session.at >= total) return onFinish(session.ok, total);
    setAnswer(''); setResult(null);
  };

  return (
    <div className="stack">
      <div className="row between muted"><span>Yozma savol {result ? session.at : session.at + 1} / {total}</span><button className="link" onClick={onExit}>Moddaga qaytish</button></div>
      <div className={`card question ${color >= 0 ? 'tinted' : ''}`} style={color >= 0 ? articleColor(color) : undefined}>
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
