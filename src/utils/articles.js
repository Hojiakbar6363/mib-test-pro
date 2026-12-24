import { normalize } from './text.js';

// "12-modda." / "12¹-modda." / "12-1-modda." / "12-модда." ko‘rinishidagi sarlavhalar (qator boshida).
const HEADING = /^[ \t]*(\d+(?:[¹²³⁴⁵⁶⁷⁸⁹⁰]+|[-.]\d+)?)[ \t]?[-–‑][ \t]?(?:modda|модда)(?=[.:]|[ \t]*\r?$)[.:]?[ \t]*(.*?)\r?$/gimu;
// Bob va bo‘lim sarlavhasi moddaning davomi emas.
const BOUNDARY = /^[ \t]*(?:[IVXL]+|\d+[¹²³⁴⁵⁶⁷⁸⁹]*)[ \t]*[-–]?[ \t]*(?:bob|bo[‘’ʻ']lim|боб|бўлим)(?=[. \t\r]|$).*$/imu;

/** Matnni moddalarga ajratadi. `body` asl matndan kesib olinadi — o‘zgartirilmaydi. */
export function extractArticles(text) {
  const heads = [...text.matchAll(HEADING)];
  return heads.map((m, i) => {
    let body = text.slice(m.index, i + 1 < heads.length ? heads[i + 1].index : text.length);
    const cut = body.search(BOUNDARY);
    if (cut > 0) body = body.slice(0, cut);
    return { number: m[1], title: m[2].trim(), body: body.trimEnd() };
  });
}

export function matchedKeywords(article, keywords) {
  const hay = normalize(article.body);
  return keywords.filter((k) => k.trim() && hay.includes(normalize(k)));
}
