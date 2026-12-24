import { useEffect, useRef, useState } from 'react';
import { loadPdf } from '../services/pdf.js';

// Android brauzerlari PDF’ni sahifa ichida ko‘rsatmaydi, shuning uchun canvas’ga chizamiz.
export default function PdfViewer({ blob }) {
  const canvas = useRef(null);
  const [pdf, setPdf] = useState(null);
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [error, setError] = useState('');

  useEffect(() => {
    let loaded, gone = false;
    loadPdf(blob).then((p) => { loaded = p; if (gone) p.loadingTask.destroy(); else setPdf(p); })
      .catch(() => setError('PDF faylni ochib bo‘lmadi.'));
    return () => { gone = true; loaded?.loadingTask.destroy(); };
  }, [blob]);

  useEffect(() => {
    if (!pdf) return;
    let task, gone = false;
    pdf.getPage(page).then((p) => {
      if (gone) return;
      const el = canvas.current;
      const width = el.parentElement.clientWidth * zoom;
      const view = p.getViewport({ scale: width / p.getViewport({ scale: 1 }).width });
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      el.width = view.width * ratio; el.height = view.height * ratio;
      el.style.width = `${view.width}px`;
      task = p.render({ canvas: el, viewport: view, transform: [ratio, 0, 0, ratio, 0, 0] });
      task.promise.catch(() => {});
    });
    return () => { gone = true; task?.cancel(); };
  }, [pdf, page, zoom]);

  if (error) return <p className="error">{error}</p>;
  if (!pdf) return <p className="muted">PDF ochilmoqda…</p>;
  return (
    <div>
      <div className="pager">
        <button disabled={page <= 1} onClick={() => setPage(page - 1)}>‹</button>
        <span>{page} / {pdf.numPages}</span>
        <button disabled={page >= pdf.numPages} onClick={() => setPage(page + 1)}>›</button>
        <button disabled={zoom <= 1} onClick={() => setZoom(zoom - 0.5)}>−</button>
        <button disabled={zoom >= 2.5} onClick={() => setZoom(zoom + 0.5)}>+</button>
      </div>
      <div className="pdfbox"><canvas ref={canvas} /></div>
    </div>
  );
}
