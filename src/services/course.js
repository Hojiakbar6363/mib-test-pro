import { createStore } from './store.js';
import { lawArticles } from './generated.js';
import { dayKey, expire } from '../utils/course.js';

export const courseStore = createStore('mtp.course', {
  mastered: {}, history: {}, startedAt: null, testPassed: false, writtenPassed: false, session: null, days: {}, visits: {},
});

export const currentIndex = (s) => {
  const i = lawArticles.findIndex((a) => !s.mastered[a.number]);
  return i < 0 ? lawArticles.length : i;
};
export const isOpen = (s, number) => lawArticles.findIndex((a) => a.number === number) <= currentIndex(s);

const EMPTY_DAY = { tests: 0, testsOk: 0, written: 0, writtenOk: 0, mastered: [], resets: [] };
const withDay = (s, change) => {
  const key = dayKey();
  const day = { ...EMPTY_DAY, ...s.days[key] };
  return { ...s, days: { ...s.days, [key]: { ...day, ...change(day) } } };
};

export const logAnswers = (kind, ok) => courseStore.set((s) => withDay(s, (d) => ({
  [kind]: d[kind] + 1, [`${kind}Ok`]: d[`${kind}Ok`] + (ok ? 1 : 0),
})));

export function markVisit() {
  const key = dayKey();
  if (!courseStore.get().visits?.[key]) courseStore.set((s) => ({ ...s, visits: { ...s.visits, [key]: true } }));
}

export function checkDeadline() {
  const s = courseStore.get();
  const next = expire(s);
  if (next === s) return;
  const number = lawArticles[currentIndex(s)]?.number;
  courseStore.set(withDay(next, (d) => ({ resets: [...d.resets, number] })));
}

export const startClock = () => courseStore.set((s) => (s.startedAt ? s : { ...s, startedAt: Date.now() }));
export const saveSession = (session) => courseStore.set((s) => ({ ...s, session }));

/** Test yoki yozma bosqichdan o‘tildi. Ikkalasi ham bajarilsa, modda o‘zlashtirildi. */
export function pass(kind, number, skipped = false) {
  courseStore.set((s) => {
    const next = { ...s, [kind]: true };
    if (!skipped && !(next.testPassed && next.writtenPassed)) return next;
    const done = { ...next, mastered: { ...s.mastered, [number]: { at: Date.now(), skipped } }, startedAt: null, testPassed: false, writtenPassed: false, session: null };
    return skipped ? done : withDay(done, (d) => ({ mastered: [...d.mastered, number] }));
  });
}

// Har modda bo‘yicha oxirgi savollar eslab qolinadi, keyingi mashqda takrorlanmasligi uchun.
export const seenOf = (key, kind) => new Set(courseStore.get().history[key]?.[kind] ?? []);
export const remember = (key, kind, items) => courseStore.set((s) => ({
  ...s,
  history: { ...s.history, [key]: { ...s.history[key], [kind]: [...items, ...(s.history[key]?.[kind] ?? [])].slice(0, 30) } },
}));
