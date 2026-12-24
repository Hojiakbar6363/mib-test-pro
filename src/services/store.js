// localStorage ustidagi kichik reaktiv ombor.
// Server ulanganda faqat shu qatlam (va documents.js) almashtiriladi.
import { useSyncExternalStore } from 'react';

export function createStore(key, initial) {
  let value = initial;
  try {
    const raw = localStorage.getItem(key);
    if (raw) value = Array.isArray(initial) ? JSON.parse(raw) : { ...initial, ...JSON.parse(raw) };
  } catch { /* buzilgan ma’lumot: boshlang‘ich qiymat */ }
  const listeners = new Set();
  return {
    get: () => value,
    set(next) {
      const v = typeof next === 'function' ? next(value) : next;
      try { localStorage.setItem(key, JSON.stringify(v)); }
      catch { alert('Telefon xotirasiga saqlab bo‘lmadi. Joy yetarli emas bo‘lishi mumkin.'); }
      value = v;
      listeners.forEach((l) => l());
    },
    subscribe(l) { listeners.add(l); return () => listeners.delete(l); },
  };
}

export const useStore = (s) => useSyncExternalStore(s.subscribe, s.get);
