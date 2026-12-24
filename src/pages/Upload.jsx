import { useState } from 'react';
import { Link } from 'react-router-dom';
import { saveDocument } from '../services/documents.js';
import { importDocument } from '../services/importFile.js';
import { addQuestions, clearCustomQuestions, customStore } from '../services/questions.js';
import { useStore } from '../services/store.js';
import { parseQuestionFile } from '../utils/validate.js';

const TEMPLATE = {
  tests: [{ text: 'Savol matni', options: ['A variant', 'B variant', 'C variant', 'D variant'], correct: 0, explanation: 'Tushuntirish', source: { lawName: 'Qonun nomi', article: '1' } }],
  written: [{ text: 'Yozma savol', modelAnswer: 'Namunaviy javob', keywords: ['kalit so‘z'], source: { lawName: 'Qonun nomi', article: '1' } }],
};

function download(name, data) {
  // Android ilovasida fayl tizim oynasi orqali saqlanadi
  if (window.AndroidBridge) { window.AndroidBridge.save(name, JSON.stringify(data, null, 2)); return; }
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function TextForm() {
  const [name, setName] = useState('');
  const [text, setText] = useState('');
  const [saved, setSaved] = useState(null);
  const save = async () => {
    const id = `d${Date.now().toString(36)}`;
    try {
      await saveDocument({ id, name: name.trim(), type: 'txt', text, added: Date.now() });
      setSaved({ id }); setName(''); setText('');
    } catch { setSaved({ error: true }); }
  };
  return (
    <div className="card stack">
      <h2>Matn kiritish</h2>
      <label>Nomi<input value={name} onChange={(e) => setName(e.target.value)} /></label>
      <label>Matn<textarea rows="6" value={text} onChange={(e) => setText(e.target.value)} placeholder="Yangi ma’lumotni yozing yoki joylashtiring…" /></label>
      <button className="btn gold" disabled={!name.trim() || !text.trim()} onClick={save}>Saqlash</button>
      {saved?.id && <Link to={`/laws/${saved.id}`}>Saqlandi. Ochish →</Link>}
      {saved?.error && <p className="error">Saqlab bo‘lmadi.</p>}
    </div>
  );
}

export default function Upload() {
  const custom = useStore(customStore);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  const handle = async (e, action) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true); setMessage(null);
    try { setMessage({ ok: true, ...(await action(file)) }); }
    catch (err) { setMessage({ ok: false, text: err.message || 'Faylni o‘qib bo‘lmadi.' }); }
    setBusy(false);
  };

  const doc = async (file) => {
    const d = await importDocument(file);
    return { text: d.text.trim() ? `“${d.name}” saqlandi.` : `“${d.name}” saqlandi, lekin matn topilmadi (skanerlangan PDF bo‘lishi mumkin).`, link: `/laws/${d.id}` };
  };
  const bank = async (file) => {
    const data = parseQuestionFile(await file.text());
    addQuestions(data);
    return { text: `${data.tests.length} ta test va ${data.written.length} ta yozma savol qo‘shildi.` };
  };

  return (
    <div className="stack">
      <TextForm />
      <div className="card stack">
        <h2>Qonun hujjati</h2>
        <label className="drop">
          <input type="file" accept=".pdf,.txt,application/pdf,text/plain" disabled={busy} onChange={(e) => handle(e, doc)} />
          <b>PDF yoki TXT faylni tanlang</b><small>30 MB gacha. Fayl faqat telefoningizda saqlanadi.</small>
        </label>
      </div>
      <div className="card stack">
        <h2>Savollar bazasi</h2>
        <p className="muted">Qo‘shilgan: {custom.tests.length} ta test, {custom.written.length} ta yozma.</p>
        <label className="drop">
          <input type="file" accept=".json,application/json" disabled={busy} onChange={(e) => handle(e, bank)} />
          <b>Savollar faylini (JSON) tanlang</b><small>Har savolda qonun nomi va modda raqami shart.</small>
        </label>
        <button className="btn outline" onClick={() => download('savollar-shablon.json', TEMPLATE)}>Shablonni yuklab olish</button>
        {(custom.tests.length > 0 || custom.written.length > 0) && (
          <>
            <button className="btn outline" onClick={() => download('mening-savollarim.json', custom)}>Zaxira nusxa olish</button>
            <button className="btn danger" onClick={() => window.confirm('Qo‘shgan savollaringiz o‘chirilsinmi?') && clearCustomQuestions()}>Qo‘shilgan savollarni o‘chirish</button>
          </>
        )}
      </div>
      {busy && <p className="muted center">Fayl o‘qilmoqda…</p>}
      {message && (
        <div className={`card feedback ${message.ok ? 'ok' : 'bad'}`} role="status">
          <p>{message.text}</p>
          {message.link && <Link to={message.link}>Hujjatni ochish →</Link>}
        </div>
      )}
    </div>
  );
}
