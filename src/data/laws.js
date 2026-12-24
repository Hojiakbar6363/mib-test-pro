// Ilova ichiga qo‘shilgan qonun matni. Matn o‘zgartirilmaydi.
import text from './laws/ijro-togrisida.txt?raw';

export const BUILTIN_DOCS = [{
  id: 'ijro-qonuni',
  name: 'Sud hujjatlari va boshqa organlar hujjatlarini ijro etish toʻgʻrisida',
  type: 'txt',
  builtin: true,
  // Shu matndan keyin o‘zgartirilgani aniqlangan moddalar (ro‘yxat to‘liq bo‘lmasligi mumkin)
  changed: ['11', '34', '38', '43¹', '43²', '56', '66', '83'],
  note: 'Diqqat: bu eski tahrir (masalan, 2025-yil 19-avgustda qo‘shilgan 33¹-modda yo‘q). Amaldagi matnni lex.uz dan tekshiring.',
  text,
}];
