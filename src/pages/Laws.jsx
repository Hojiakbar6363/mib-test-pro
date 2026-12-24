import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Icon from '../components/Icons.jsx';
import PdfViewer from '../components/PdfViewer.jsx';
import { Empty } from '../components/ui.jsx';
import { OFFICIAL_SOURCE_URL } from '../config.js';
import { deleteDocument, getDocument } from '../services/documents.js';
import { useDocuments } from './useDocuments.js';

export default function Laws() {
  const { docs, error } = useDocuments();
  return (
    <div className="stack">
      <Link className="btn gold" to="/upload">+ Hujjat yuklash</Link>
      {error && <p className="error">{error}</p>}
      {docs?.map((d) => (
        <Link key={d.id} to={`/laws/${d.id}`} className="tile">
          <span className="tileicon"><Icon name="book" /></span>
          <span><b>{d.name}</b><small>{d.builtin ? 'Ilova ichida' : d.type.toUpperCase()}</small></span>
        </Link>
      ))}
      <p className="muted small">Qonunlarning amaldagi tahririni rasmiy bazadan yuklab oling: <a href={OFFICIAL_SOURCE_URL} target="_blank" rel="noreferrer">lex.uz</a></p>
    </div>
  );
}

export function DocumentView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [doc, setDoc] = useState(null);
  const [tab, setTab] = useState('file');

  useEffect(() => { getDocument(id).then((d) => setDoc(d ?? false)).catch(() => setDoc(false)); }, [id]);
  if (doc === null) return <p className="muted">Yuklanmoqda…</p>;
  if (!doc) return <Empty>Hujjat topilmadi.</Empty>;

  const remove = async () => {
    if (!window.confirm(`“${doc.name}” o‘chirilsinmi?`)) return;
    await deleteDocument(doc.id);
    navigate('/laws', { replace: true });
  };
  const isPdf = doc.type === 'pdf';

  return (
    <div className="stack">
      <h2 className="doctitle">{doc.name}</h2>
      {doc.note && <p className="offline">{doc.note}</p>}
      <Link className="btn gold" to={`/articles/${doc.id}`}>Moddalarga ajratish</Link>
      {isPdf && (
        <div className="chips">
          <button className={tab === 'file' ? 'on' : ''} onClick={() => setTab('file')}>Asl PDF</button>
          <button className={tab === 'text' ? 'on' : ''} onClick={() => setTab('text')}>Ajratilgan matn</button>
        </div>
      )}
      <div className="card">
        {isPdf && tab === 'file' ? <PdfViewer blob={doc.blob} />
          : doc.text.trim() ? <pre className="lawtext">{doc.text}</pre>
          : <p className="muted">Matn topilmadi. Bu skanerlangan (rasmli) PDF bo‘lishi mumkin.</p>}
      </div>
      {!doc.builtin && <button className="btn danger" onClick={remove}>Hujjatni o‘chirish</button>}
    </div>
  );
}
