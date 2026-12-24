// O‘zbekcha apostrof turlarini (‘ ’ ʻ ʼ ' `) bir xil ko‘rinishga keltiradi.
// Faqat QIDIRUV va solishtirish uchun: saqlangan matn hech qachon o‘zgarmaydi.
export const normalize = (s) =>
  String(s).toLowerCase().replace(/[‘’ʻʼ`´]/g, "'").replace(/\s+/g, ' ').trim();

export function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Variantlarni aralashtiradi va to‘g‘ri javob indeksini saqlab qoladi.
export function shuffleOptions(q) {
  const order = shuffle(q.options.map((_, i) => i));
  return { ...q, options: order.map((i) => q.options[i]), correct: order.indexOf(q.correct) };
}
