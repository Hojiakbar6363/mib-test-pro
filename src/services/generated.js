import { BUILTIN_DOCS } from '../data/laws.js';
import { prepare, questionsFor, writtenFor } from '../utils/generate.js';

const law = BUILTIN_DOCS[0];
export const lawMeta = { docId: law.id, lawName: '“Sud hujjatlari va boshqa organlar hujjatlarini ijro etish toʻgʻrisida”gi Qonun' };
export const lawArticles = prepare(law.text);
export const isChanged = (number) => law.changed.includes(number);
export const colorIndex = (docId, number) =>
  docId === law.id ? lawArticles.findIndex((a) => a.number === number) : -1;

/** Har chaqirilganda yangidan tuziladi (variantlar boshqacha bo‘ladi). */
export const generateTests = () => lawArticles.flatMap((a) => questionsFor(a, lawArticles, lawMeta));
export const generateWritten = () => lawArticles.map((a) => writtenFor(a, lawMeta));
