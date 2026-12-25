import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import AutoPractice from '../components/AutoPractice.jsx';
import QuestionForm from '../components/QuestionForm.jsx';
import { Empty } from '../components/ui.jsx';
import { DEFAULT_KEYWORDS } from '../config.js';
import { getDocument } from '../services/documents.js';
import { createStore, useStore } from '../services/store.js';
import { extractArticles, matchedKeywords } from '../utils/articles.js';
import { normalize } from '../utils/text.js';
import { articleColor } from '../utils/color.js';
import { useDocuments } from './useDocuments.js';

// MIB moduli sozlamalari: kalit so‘zlar va qo‘lda belgilangan moddalar
const mibStore = createStore('mtp.mib', { keywords: DEFAULT_KEYWORDS.join(', '), manual: {}, read: {} });

export default function Articles() {
  const { docId, number } = useParams();
  const { docs } = useDocuments();
  const navigate = useNavigate();
  const [doc, setDoc] = useState(null);

  const id = docId ?? docs?.[0]?.id;
  useEffect(() => { if (id) getDocument(id).then((d) => setDoc(d ?? false)); }, [id]);
  const articles = useMemo(() => (doc ? extractArticles(doc.text) : []), [doc]);

  if (doc === false) return <Empty>Hujjat topilmadi. U o‘chirilgan yoki boshqa qurilmada saqlangan.</Empty>;
  if (!doc || doc.id !== id) return <p className="muted">Yuklanmoqda…</p>;
  // Ichki qonun moddalari faqat tartib bilan ochiladi
  if (doc.builtin) return number ? <Navigate replace to={`/study/${encodeURIComponent(number)}`} /> : (
    <div className="stack">
      <Link className="btn gold" to="/course">Qonun moddalari — bosqichma-bosqich</Link>
      {docs?.filter((d) => !d.builtin).map((d) => <Link key={d.id} className="btn outline" to={`/articles/${d.id}`}>{d.name}</Link>)}
    </div>
  );
  if (number) return <Article doc={doc} articles={articles} number={number} />;

  return (
    <div className="stack">
      <label>Hujjat
        <select value={doc.id} onChange={(e) => navigate(`/articles/${e.target.value}`, { replace: true })}>
          {(docs ?? [doc]).map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
      </label>
      <ArticleList doc={doc} articles={articles} />
    </div>
  );
}

const isMib = (state, doc, a, keys) => state.manual[`${doc.id}:${a.number}`] ?? matchedKeywords(a, keys).length > 0;

function ArticleList({ doc, articles }) {
  const state = useStore(mibStore);
  const [onlyMib, setOnlyMib] = useState(false);
  const [search, setSearch] = useState('');
  const keys = state.keywords.split(',').map((k) => k.trim()).filter(Boolean);
  const query = normalize(search);
  const shown = articles.filter((a) =>
    (!onlyMib || isMib(state, doc, a, keys)) && (!query || normalize(a.body).includes(query)));

  if (!articles.length) return <Empty>Bu hujjatda “1-modda.” ko‘rinishidagi sarlavhalar topilmadi.</Empty>;
  return (
    <>
      <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Moddalar ichidan qidirish" />
      <div className="chips">
        <button className={!onlyMib ? 'on' : ''} onClick={() => setOnlyMib(false)}>Barcha moddalar</button>
        <button className={onlyMib ? 'on' : ''} onClick={() => setOnlyMib(true)}>MIBga tegishli</button>
      </div>
      {onlyMib && (
        <details className="card">
          <summary>Saralash kalit so‘zlari</summary>
          <textarea rows="4" value={state.keywords} onChange={(e) => mibStore.set((s) => ({ ...s, keywords: e.target.value }))} />
          <p className="muted small">Vergul bilan ajrating. Saralash avtomatik — har bir moddani o‘zingiz tekshiring.</p>
        </details>
      )}
      <p className="muted">{shown.length} ta modda</p>
      {shown.map((a, i) => (
        <Link key={`${a.number}-${i}`} className="tile tinted" style={articleColor(articles.indexOf(a))} to={`/articles/${doc.id}/${encodeURIComponent(a.number)}`}>
          <span className="num">{a.number}</span>
          <span><b>{a.title || `${a.number}-modda`}</b>
            <small>{state.read[`${doc.id}:${a.number}`] ? '✓ O‘rganilgan' : 'O‘rganilmagan'}{isMib(state, doc, a, keys) && ' · MIB'}{doc.changed?.includes(a.number) && ' · ⚠ o‘zgargan'}</small>
          </span>
        </Link>
      ))}
    </>
  );
}

function Article({ doc, articles, number }) {
  const state = useStore(mibStore);
  const [adding, setAdding] = useState(false);
  useEffect(() => { setAdding(false); }, [number]);
  const i = articles.findIndex((a) => a.number === number);
  const a = articles[i];
  if (!a) return <Empty>{number}-modda bu hujjatda topilmadi.</Empty>;

  const key = `${doc.id}:${a.number}`;
  const keys = state.keywords.split(',').filter((k) => k.trim());
  const toggle = (field, value) => mibStore.set((s) => ({ ...s, [field]: { ...s[field], [key]: value } }));
  const mib = isMib(state, doc, a, keys);
  const go = (n) => `/articles/${doc.id}/${encodeURIComponent(n)}`;

  return (
    <div className="stack">
      <div className="citation"><small>{doc.name}</small><strong>{a.number}-modda</strong></div>
      {doc.note && <p className="offline">{doc.note}</p>}
      <article className="card tinted" style={articleColor(i)}><pre className="lawtext">{a.body}</pre></article>
      <label className="check"><input type="checkbox" checked={!!state.read[key]} onChange={(e) => toggle('read', e.target.checked)} />O‘rganildi</label>
      <label className="check"><input type="checkbox" checked={mib} onChange={(e) => toggle('manual', e.target.checked)} />MIBga tegishli</label>
      {doc.changed?.includes(a.number) && <p className="error">⚠ Bu modda keyin o‘zgartirilgan. Amaldagi matnni lex.uz dan o‘qing.</p>}
      {doc.builtin && <Link className="btn gold" to={`/test?modda=${encodeURIComponent(a.number)}`}>Shu moddani mashq qilish</Link>}
      <AutoPractice key={key} doc={doc} number={a.number} />
      {adding
        ? <QuestionForm source={{ docId: doc.id, lawName: doc.name, article: a.number }} onDone={() => setAdding(false)} />
        : <button className="link" onClick={() => setAdding(true)}>O‘zim savol yozib qo‘shaman</button>}
      <div className="grid2">
        {i > 0 ? <Link className="btn outline" replace to={go(articles[i - 1].number)}>← Oldingi</Link> : <span />}
        {i < articles.length - 1 && <Link className="btn outline" replace to={go(articles[i + 1].number)}>Keyingi →</Link>}
      </div>
    </div>
  );
}
