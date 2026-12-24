import { useCallback, useEffect, useState } from 'react';
import { listDocuments } from '../services/documents.js';

export function useDocuments() {
  const [docs, setDocs] = useState(null);
  const [error, setError] = useState('');
  const reload = useCallback(() => {
    listDocuments().then(setDocs).catch(() => setError('Brauzer xotirasini ochib bo‘lmadi.'));
  }, []);
  useEffect(reload, [reload]);
  return { docs, error, reload };
}
