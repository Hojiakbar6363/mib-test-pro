import { courseStore } from '../services/course.js';
import { useStore } from '../services/store.js';

export default function DailyReport() {
  const { days } = useStore(courseStore);
  const list = Object.entries(days).sort(([a], [b]) => b.localeCompare(a));
  return (
    <>
      <h3>Kunlik hisobot</h3>
      {!list.length && <p className="muted">Hali hisobot yo‘q. “Bosqichma-bosqich” bo‘limida mashqni boshlang.</p>}
      {list.map(([date, d]) => (
        <div className="card" key={date}>
          <h3>{date.split('-').reverse().join('.')}</h3>
          <p>Test: {d.testsOk} / {d.tests} to‘g‘ri · Yozma: {d.writtenOk} / {d.written} qabul qilindi</p>
          {d.mastered.map((n) => <p key={n} className="tag ok">✓ {n}-modda o‘zlashtirildi</p>)}
          {d.resets.map((n, i) => <p key={i} className="tag bad">↻ {n}-modda: muddat o‘tdi, qaytadan boshlandi</p>)}
        </div>
      ))}
    </>
  );
}
