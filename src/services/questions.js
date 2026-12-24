import { createStore, useStore } from './store.js';
import { LAW_TESTS, LAW_WRITTEN } from '../data/lawQuestions.js';

export const customStore = createStore('mtp.questions', { tests: [], written: [] });
const newId = () => `u${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

export function useQuestions() {
  const custom = useStore(customStore);
  return { tests: [...custom.tests, ...LAW_TESTS], written: [...custom.written, ...LAW_WRITTEN], custom };
}

export function addQuestions({ tests = [], written = [] }) {
  const clean = (q) => ({ ...q, id: newId(), sample: Boolean(q.sample), source: { ...q.source, article: String(q.source.article) } });
  customStore.set((c) => ({ tests: [...c.tests, ...tests.map(clean)], written: [...c.written, ...written.map(clean)] }));
}

export const clearCustomQuestions = () => customStore.set({ tests: [], written: [] });
