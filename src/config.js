export const POINTS_PER_QUESTION = 2; // har bir to‘g‘ri javob uchun ball

// Baholash serveri (server/worker.js). Kalit va parol faqat serverda; parolni foydalanuvchi ilovaga o‘zi kiritadi.
export const API_URL = import.meta.env?.VITE_API_URL || 'https://mib.xojiakbar6363.workers.dev';
export const AI_PASS_SCORE = 70;

export const DEFAULT_KEYWORDS = [
  'majburiy ijro', 'ijro hujjat', 'davlat ijrochi', 'ijro ish', 'ijro harakat',
  'undiruv', 'qarzdor', 'xatlash', 'ijro yig‘im',
  'мажбурий ижро', 'ижро ҳужжат', 'давлат ижрочи', 'ундирув', 'қарздор',
];

export const OFFICIAL_SOURCE_URL = 'https://lex.uz';

// Bosqichma-bosqich o‘rganish qoidalari (shu yerdan o‘zgartiriladi)
export const COURSE = { questions: 10, passTests: 8, passWritten: 8, days: 3 };
