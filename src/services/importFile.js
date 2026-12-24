import { saveDocument } from './documents.js';
import { extractPdfText } from './pdf.js';

const MAX_MB = 30;

async function readTxt(file) {
  const buf = await file.arrayBuffer();
  try { return new TextDecoder('utf-8', { fatal: true }).decode(buf); }
  catch { return new TextDecoder('windows-1251').decode(buf); } // eski kirill fayllar
}

export async function importDocument(file) {
  const ext = file.name.split('.').pop().toLowerCase();
  if (ext !== 'pdf' && ext !== 'txt') throw new Error('Faqat PDF yoki TXT fayl yuklash mumkin.');
  if (file.size > MAX_MB * 1024 * 1024) throw new Error(`Fayl ${MAX_MB} MB dan katta.`);
  const text = ext === 'txt' ? await readTxt(file) : await extractPdfText(file);
  const doc = {
    id: `d${Date.now().toString(36)}`,
    name: file.name.replace(/\.(pdf|txt)$/i, ''),
    type: ext, text, blob: file, added: Date.now(),
  };
  await saveDocument(doc);
  return doc;
}
