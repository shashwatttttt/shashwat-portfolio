'use client';
import { useEffect } from 'react';

// Tells the page "my JavaScript started". If this never runs, the banner from the layout's
// inline script explains what went wrong (see app/layout.jsx).
export default function Boot() {
  useEffect(() => {
    document.documentElement.dataset.alive = '1';
    const b = document.getElementById('js-diag');
    if (b) b.remove();
  }, []);
  return null;
}
