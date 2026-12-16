'use client';

export default function ThemeToggle() {
  const toggle = () => {
    const root = document.documentElement;
    const dark = root.dataset.theme
      ? root.dataset.theme === 'dark'
      : matchMedia('(prefers-color-scheme: dark)').matches;
    const next = dark ? 'light' : 'dark';
    root.classList.add('tx');
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (_) {}
    setTimeout(() => root.classList.remove('tx'), 450);
  };
  return (
    <button className="ic" onClick={toggle} aria-label="Switch between paper and chalkboard">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z" />
      </svg>
    </button>
  );
}
