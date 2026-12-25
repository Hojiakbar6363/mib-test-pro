import { useState } from 'react';
import { courseStore } from '../services/course.js';
import { useStore } from '../services/store.js';
import { dayKey, monthDays } from '../utils/course.js';

const MONTHS = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'];

/** Qaysi kuni ilovaga kirilgan va qaysi kuni kirilmaganini ko‘rsatadi. */
export default function Attendance() {
  const s = useStore(courseStore);
  const [shift, setShift] = useState(0);
  // Eski hisobotdagi kunlar ham kirilgan kun hisoblanadi
  const visited = new Set([...Object.keys(s.visits ?? {}), ...Object.keys(s.days)]);
  const now = new Date();
  const date = new Date(now.getFullYear(), now.getMonth() + shift, 1);
  const { offset, days, first } = monthDays(date.getFullYear(), date.getMonth(), visited);
  const yes = days.filter((d) => d.status === 'yes').length;
  const no = days.filter((d) => d.status === 'no').length;

  return (
    <div className="card">
      <h3 className="center">Davomat</h3>
      <div className="pager">
        <button onClick={() => setShift(shift - 1)} disabled={dayKey(date.getTime()) <= first} aria-label="Oldingi oy">‹</button>
        <b>{MONTHS[date.getMonth()]} {date.getFullYear()}</b>
        <button onClick={() => setShift(shift + 1)} disabled={shift >= 0} aria-label="Keyingi oy">›</button>
      </div>
      <div className="calendar">
        {['Du', 'Se', 'Cho', 'Pa', 'Ju', 'Sha', 'Ya'].map((w) => <small key={w}>{w}</small>)}
        {Array.from({ length: offset }, (_, i) => <span key={`b${i}`} />)}
        {days.map((d) => (
          <span key={d.key} className={`day ${d.status}${d.today ? ' today' : ''}`}
            title={d.status === 'yes' ? 'Kirilgan' : d.status === 'no' ? 'Kirilmagan' : ''}>
            {d.day}<i>{d.status === 'yes' ? '✓' : d.status === 'no' ? '✗' : ''}</i>
          </span>
        ))}
      </div>
      <p className="center"><span className="tag ok">✓ Kirilgan: {yes}</span> <span className="tag bad">✗ Kirilmagan: {no}</span></p>
    </div>
  );
}
