import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import AiSettings from '../components/AiSettings.jsx';
import Attendance from '../components/Attendance.jsx';
import { checkDeadline, courseStore, currentIndex } from '../services/course.js';
import { isChanged, lawArticles } from '../services/generated.js';
import { useStore } from '../services/store.js';
import { articleColor } from '../utils/color.js';

export default function Course() {
  const s = useStore(courseStore);
  useEffect(() => { checkDeadline(); }, []);
  const current = currentIndex(s);
  const done = Object.values(s.mastered).filter((m) => !m.skipped).length;

  return (
    <div className="stack">
      <p className="muted center">O‘zlashtirildi: <b>{done}</b> / {lawArticles.length} modda</p>
      <div className="progress"><i style={{ width: `${(current / lawArticles.length) * 100}%` }} /></div>
      {lawArticles[current] && (
        <Link className="btn gold" to={`/study/${encodeURIComponent(lawArticles[current].number)}`}>Davom etish: {lawArticles[current].number}-modda</Link>
      )}
      <AiSettings />
      <Attendance />
      {lawArticles.map((a, i) => {
        const m = s.mastered[a.number];
        const body = (
          <>
            <span className="num">{i > current ? '🔒' : a.number}</span>
            <span>
              <b>{a.number}-modda. {a.title}</b>
              <small>
                {m ? (m.skipped ? 'O‘tkazib yuborilgan' : `✓ Test va yozma o‘tildi · ${new Date(m.at).toLocaleDateString('ru-RU')}`)
                  : i === current ? `Test: ${s.testPassed ? '✓' : '✗'} · Yozma: ${s.writtenPassed ? '✓' : '✗'}` : 'Yopiq'}
                {isChanged(a.number) && ' · ⚠ o‘zgargan'}
              </small>
            </span>
          </>
        );
        return i > current
          ? <div key={a.number} className="tile locked">{body}</div>
          : <Link key={a.number} className="tile tinted" style={articleColor(i)} to={`/study/${encodeURIComponent(a.number)}`}>{body}</Link>;
      })}
    </div>
  );
}
