import { Link } from 'react-router-dom';
import Attendance from '../components/Attendance.jsx';
import DailyReport from '../components/DailyReport.jsx';
import { Empty, Stat } from '../components/ui.jsx';
import { POINTS_PER_QUESTION } from '../config.js';
import { percent, resetStats, statsStore } from '../services/stats.js';
import { useStore } from '../services/store.js';

export default function Results() {
  const s = useStore(statsStore);
  const p = percent(s.correct, s.answered);
  const written = Object.values(s.written);
  return (
    <div className="stack">
      <div className="card center">
        <div className="ring" style={{ '--p': p }}><b>{p}%</b></div>
        <p className="muted">O‘zlashtirish foizi</p>
      </div>
      <Stat label="Jami ishlangan test savollari" value={s.answered} />
      <div className="grid2">
        <Stat label="To‘g‘ri javoblar" value={s.correct} tone="ok" />
        <Stat label="Noto‘g‘ri javoblar" value={s.wrong} tone="bad" />
      </div>
      <Link className="btn gold" to="/mistakes">Xatolarni qayta ishlash ({Object.keys(s.mistakes).length})</Link>
      <div className="card">
        <h3>Yozma savollar (o‘z bahoyingiz)</h3>
        <p>Ishlangan: {written.length} · To‘g‘ri: {written.filter((g) => g === 'full').length} · Qisman: {written.filter((g) => g === 'partial').length} · Noto‘g‘ri: {written.filter((g) => g === 'none').length}</p>
      </div>
      <Attendance />
      <DailyReport />
      <h3>Tugatilgan testlar</h3>
      {!s.sessions.length && <Empty>Hali test tugatilmagan. <Link to="/test">Birinchi testni boshlang</Link></Empty>}
      {s.sessions.map((r) => (
        <div className="tile" key={r.date}>
          <span className="num">{percent(r.correct, r.total)}%</span>
          <span><b>{r.title}</b><small>{new Date(r.date).toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' })} · {r.correct}/{r.total} · {r.correct * POINTS_PER_QUESTION} ball</small></span>
        </div>
      ))}
      {(s.answered > 0 || written.length > 0) && (
        <button className="btn danger" onClick={() => window.confirm('Barcha natijalar o‘chirilsinmi?') && resetStats()}>Statistikani tozalash</button>
      )}
    </div>
  );
}
