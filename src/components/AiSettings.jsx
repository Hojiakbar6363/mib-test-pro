import { useState } from 'react';
import { askAi, getAiPassword, setAiPassword } from '../services/grading.js';

/** AI parolini kiritish va ulanishni tekshirish. Parol faqat shu qurilmada saqlanadi. */
export default function AiSettings() {
  const [value, setValue] = useState('');
  const [saved, setSaved] = useState(() => Boolean(getAiPassword()));
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  const connect = async (e) => {
    e.preventDefault();
    setAiPassword(value.trim());
    setBusy(true); setStatus('Tekshirilmoqda…');
    try {
      await askAi({ answer: 'Toshkent', question: 'O‘zbekiston poytaxti qaysi shahar?', modelAnswer: 'Toshkent' });
      setSaved(true); setValue(''); setStatus('✓ Sun’iy intellekt ulandi.');
    } catch (err) {
      setAiPassword(''); setSaved(false); setStatus(err.message);
    }
    setBusy(false);
  };

  return (
    <div className="card">
      <h3>Sun’iy intellekt {saved ? '✓ ulangan' : ''}</h3>
      {saved ? (
        <button className="link" onClick={() => { setAiPassword(''); setSaved(false); setStatus(''); }}>Uzish</button>
      ) : (
        <form onSubmit={connect} className="stack">
          <input type="password" value={value} onChange={(e) => setValue(e.target.value)} placeholder="AI paroli (APP_PASSWORD)" autoComplete="off" />
          <button className="btn gold" disabled={busy || !value.trim()}>Ulash</button>
        </form>
      )}
      {status && <p role="status">{status}</p>}
      <p className="muted small">Yozma javobingiz Google Gemini xizmatiga yuboriladi. Xizmat sirlari va fuqarolar ma’lumotini yozmang. AI xato qilishi mumkin — modda matni bilan solishtiring.</p>
    </div>
  );
}
