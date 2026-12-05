"use client";

export function ThemeToggle() {
  function toggle() {
    const dark = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("fluently.theme", dark ? "dark" : "light");
  }
  return (
    <button onClick={toggle} aria-label="Alternar tema claro e escuro" className="rounded-full border border-line p-2 text-muted hover:text-ink">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
      </svg>
    </button>
  );
}

/** Inline script: applies the saved or system theme before paint. */
export const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem('fluently.theme');var d=t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches;if(d)document.documentElement.classList.add('dark')}catch(e){}})()`;
