import { createStore } from './store.js';

const EMPTY = { answered: 0, correct: 0, wrong: 0, mistakes: {}, sessions: [], written: {} };
export const statsStore = createStore('mtp.stats', EMPTY);

/** Har bir javob darhol yoziladi. Xato savol to‘g‘ri yechilsa, xatolar ro‘yxatidan chiqadi. */
export function recordAnswer(id, isCorrect, track = true) {
  statsStore.set((s) => {
    const mistakes = { ...s.mistakes };
    if (isCorrect) delete mistakes[id];
    else if (track) mistakes[id] = (mistakes[id] || 0) + 1;
    return {
      ...s, mistakes,
      answered: s.answered + 1,
      correct: s.correct + (isCorrect ? 1 : 0),
      wrong: s.wrong + (isCorrect ? 0 : 1),
    };
  });
}

export const recordSession = (session) =>
  statsStore.set((s) => ({ ...s, sessions: [{ ...session, date: Date.now() }, ...s.sessions].slice(0, 50) }));

export const recordWritten = (id, grade) =>
  statsStore.set((s) => ({ ...s, written: { ...s.written, [id]: grade } }));

export const resetStats = () => statsStore.set(EMPTY);
export const percent = (part, total) => (total ? Math.round((part / total) * 100) : 0);
