'use client';
import { useEffect } from 'react';

// Adds a "copy" button to every code block inside an article, and a "copy link" button under the title.
export default function CopyCode() {
  useEffect(() => {
    const blocks = [...document.querySelectorAll('.ar-body pre')];
    const made = blocks.map((pre) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'ar-copy mono'; b.textContent = 'copy';
      b.onclick = async () => {
        try { await navigator.clipboard.writeText(pre.innerText.replace(/\ncopy$/, '')); b.textContent = 'copied ✓'; } catch (_) { b.textContent = 'press Ctrl+C'; }
        setTimeout(() => { b.textContent = 'copy'; }, 1600);
      };
      pre.style.position = 'relative'; pre.appendChild(b); return b;
    });
    const link = document.querySelector('.ar-sharelink');
    const onLink = async () => {
      try { await navigator.clipboard.writeText(location.href.split('#')[0]); link.textContent = 'link copied ✓'; } catch (_) { link.textContent = location.href; }
      setTimeout(() => { link.textContent = 'copy link'; }, 1600);
    };
    if (link) link.addEventListener('click', onLink);
    return () => { made.forEach((b) => b.remove()); if (link) link.removeEventListener('click', onLink); };
  }, []);
  return null;
}
