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

/**
 * Javobni baholash. VITE_API_URL berilsa, o‘z serveringizdagi POST /grade chaqiriladi
 * (AI kaliti faqat serverda turadi). Server javobi: { score: 0..100, comment: string }.
 */
export async function gradeAnswer(answer, question) {
  const local = keywordCheck(answer, question);
  if (!API_URL) return local;
  try {
    const res = await fetch(`${API_URL}/grade`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answer, question: question.text, modelAnswer: question.modelAnswer, source: question.source }),
    });
    if (!res.ok) throw new Error(String(res.status));
    const data = await res.json();
    return { ...local, method: 'ai', score: data.score, comment: data.comment };
  } catch {
    return { ...local, comment: 'Server javob bermadi, qurilmadagi tekshiruv ko‘rsatildi.' };
  }
}
