import { Link } from 'react-router-dom';
import { isChanged } from '../services/generated.js';

export const Badge = ({ q }) =>
  isChanged(q.source.article) && q.auto ? <span className="badge warn">MODDA O‘ZGARGAN · LEX.UZ DAN TEKSHIRING</span> :
  q.auto ? <span className="badge">AVTOMATIK · ESKI TAHRIR</span> :
  q.draft ? <span className="badge">ESKI TAHRIR · TEKSHIRING</span> : q.sample ? <span className="badge">NAMUNA</span> : null;

export function Citation({ source }) {
  const inner = (<><small>{source.lawName}</small><strong>{source.article}-modda</strong></>);
  return source.docId
    ? <Link className="citation" to={`/articles/${source.docId}/${encodeURIComponent(source.article)}`}>{inner}<em>Matnni ochish →</em></Link>
    : <div className="citation">{inner}</div>;
}

export function Stat({ label, value, tone = '' }) {
  return <div className={`stat ${tone}`}><b>{value}</b><span>{label}</span></div>;
}

export const Empty = ({ children }) => <div className="card empty">{children}</div>;
