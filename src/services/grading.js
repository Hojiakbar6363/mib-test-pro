import { API_URL } from '../config.js';
import { normalize } from '../utils/text.js';

/** Qurilmada ishlaydigan oddiy tekshiruv: kalit so‘zlar qamrovi (ma’noni baholamaydi). */
export function keywordCheck(answer, question) {
  const a = normalize(answer);
  const keys = question.keywords ?? [];
  const found = keys.filter((k) => a.includes(normalize(k)));
  return {
    method: 'keywords', found, missing: keys.filter((k) => !found.includes(k)),
    score: keys.length ? Math.round((found.length / keys.length) * 100) : null,
  };
}

const PASSWORD_KEY = 'mtp.ai.password';
export const getAiPassword = () => { try { return localStorage.getItem(PASSWORD_KEY) ?? ''; } catch { return ''; } };
export const setAiPassword = (v) => { try { v ? localStorage.setItem(PASSWORD_KEY, v) : localStorage.removeItem(PASSWORD_KEY); } catch { /* joy yo‘q */ } };
export const aiEnabled = () => Boolean(API_URL && getAiPassword());

/** Server orqali AI bahosi: { score: 0..100, comment }. Xatoda tushunarli sabab bilan Error. */
export async function askAi({ answer, question, modelAnswer, source }) {
  let res;
  try {
    res = await fetch(`${API_URL}/grade`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-App-Password': getAiPassword() },
      body: JSON.stringify({ answer, question, modelAnswer, source }),
      signal: AbortSignal.timeout?.(60000),
    });
  } catch (e) {
    throw new Error(e.name === 'TimeoutError' ? 'Server javobi kechikdi, birozdan keyin urinib ko‘ring.' : 'Serverga ulanib bo‘lmadi (internetni tekshiring).');
  }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) throw new Error('AI paroli noto‘g‘ri.');
  if (data.error === 'key_format') throw new Error('Cloudflare’dagi GEMINI_API_KEY noto‘g‘ri kiritilgan.');
  if (data.status === 429) throw new Error('AI bepul limiti vaqtincha tugadi.');
  if (!res.ok || typeof data.score !== 'number') throw new Error(`AI javob bermadi (kod ${data.status ?? res.status}). ${data.detail ?? ''}`.trim());
  return data;
}

/** Javobni baholash: AI paroli kiritilgan bo‘lsa serverda, aks holda kalit so‘zlar bo‘yicha. */
export async function gradeAnswer(answer, question) {
  const local = keywordCheck(answer, question);
  if (!aiEnabled()) return local;
  try {
    const data = await askAi({ answer, question: question.text, modelAnswer: question.modelAnswer, source: question.source });
    return { ...local, method: 'ai', score: data.score, comment: data.comment };
  } catch (e) {
    return { ...local, comment: `${e.message} Qurilmadagi tekshiruv ko‘rsatildi.` };
  }
}
