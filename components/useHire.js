'use client';
import { useEffect, useState } from 'react';

// Reads the HIRE ME status once and shares it between everything on the page (the sign, the hero line).
// null = still loading. If the API is unreachable the site simply says "open".
let cache = null;
const subs = new Set();
const OPEN = { open: true, note: '' };

export function setHire(v) { cache = v; subs.forEach((f) => f(v)); }

export default function useHire() {
  const [s, setS] = useState(cache);
  useEffect(() => {
    subs.add(setS);
    if (!cache) {
      fetch('/api/status', { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : OPEN))
        .catch(() => OPEN)
        .then((j) => setHire({ open: j.open !== false, note: typeof j.note === 'string' ? j.note : '' }));
    } else setS(cache);
    return () => subs.delete(setS);
  }, []);
  return s;
}
