import { useState } from 'react';
import { Link } from 'react-router-dom';
import { POINTS_PER_QUESTION } from '../config.js';
import { percent, recordAnswer, recordSession } from '../services/stats.js';
import { articleColor } from '../utils/color.js';
import { Citation, Badge, Stat } from './ui.jsx';

export default function Quiz({ questions, title, onExit, onFinish, onAnswer, track = true }) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null);
  const [right, setRight] = useState(0);
  const [done, setDone] = useState(false);
  const q = questions[index];
  const total = questions.length;

  const choose = (i) => {
    if (picked !== null) return;
    setPicked(i);
    if (i === q.correct) setRight((r) => r + 1);
    recordAnswer(q.id, i === q.correct, track);
    onAnswer?.(i === q.correct);
  };

  const next = () => {
    if (index + 1 < total) { setIndex(index + 1); setPicked(null); window.scrollTo(0, 0); return; }
    recordSession({ title, total, correct: right });
    if (onFinish) { onFinish(right, total); return; }
    setDone(true);
  };

  if (done) {
    const p = percent(right, total);
    return (
      <div className="stack">
        <div className="card center">
          <div className="ring" style={{ '--p': p }}><b>{p}%</b></div>
          <h2>{p >= 86 ? 'A’lo natija' : p >= 71 ? 'Yaxshi natija' : p >= 56 ? 'Qoniqarli' : 'Takrorlash kerak'}</h2>
          <p className="muted">Ball: <b>{right * POINTS_PER_QUESTION}</b> / {total * POINTS_PER_QUESTION}</p>
        </div>
        <div className="grid2">
          <Stat label="To‘g‘ri" value={right} tone="ok" />
          <Stat label="Noto‘g‘ri" value={total - right} tone="bad" />
        </div>
        <button className="btn gold" onClick={onExit}>Yangi test</button>
        {right < total && <Link className="btn outline" to="/mistakes">Xatolar ustida ishlash</Link>}
      </div>
    );
  }

  const isRight = picked === q.correct;
  return (
    <div className="stack">
      <div className="row between muted"><span>Savol {index + 1} / {total}</span><button className="link" onClick={onExit}>Yakunlash</button></div>
      <div className="progress"><i style={{ width: `${((index + (picked !== null ? 1 : 0)) / total) * 100}%` }} /></div>
      <div className={`card question ${q.color >= 0 ? 'tinted' : ''}`} style={q.color >= 0 ? articleColor(q.color) : undefined} key={q.id}>
        <Badge q={q} />
        <h2>{q.text}</h2>
        <div className="stack">
          {q.options.map((opt, i) => {
            const state = picked === null ? '' : i === q.correct ? 'right' : i === picked ? 'wrong' : 'dim';
            return (
              <button key={i} className={`option ${state}`} onClick={() => choose(i)} disabled={picked !== null}>
                <span>{'ABCD'[i]}</span>{opt}
              </button>
            );
          })}
        </div>
      </div>
      {picked !== null && (
        <>
          <div className={`card feedback ${isRight ? 'ok' : 'bad'}`} role="status">
            <h3>{isRight ? '✓ To‘g‘ri javob' : '✗ Noto‘g‘ri javob'}</h3>
            {!isRight && <p>To‘g‘ri javob: <b>{q.options[q.correct]}</b></p>}
            {!isRight && q.explanation && <p>{q.explanation}</p>}
            <Citation source={q.source} />
          </div>
          <button className="btn gold" onClick={next}>{index + 1 < total ? 'Keyingi savol' : 'Natijani ko‘rish'}</button>
        </>
      )}
    </div>
  );
}
