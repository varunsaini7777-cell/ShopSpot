import { useSyncExternalStore } from 'react';
import type { Product } from '../types/api-types';

function read(): Product[] {
  try {
    const data = JSON.parse(localStorage.getItem('shopspot.saved') || '[]');
    return Array.isArray(data) ? data.filter(p => typeof p?._id === 'string' && typeof p.price === 'number') : [];
  } catch { return []; }
}
let saved = read();
const listeners = new Set<() => void>();
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
export const useSaved = () => useSyncExternalStore(subscribe, () => saved);
export function toggleSaved(product: Product) {
  saved = saved.some(p => p._id === product._id) ? saved.filter(p => p._id !== product._id) : [product, ...saved];
  try { localStorage.setItem('shopspot.saved', JSON.stringify(saved)); } catch { /* In-memory only */ }
  listeners.forEach(fn => fn());
}
