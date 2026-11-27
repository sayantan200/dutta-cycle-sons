"use client";

import { useEffect } from "react";

const STORAGE_KEY = "dcs-theme";

function applyTheme(theme: "light" | "dark") {
  if (theme === "light") document.documentElement.dataset.theme = "light";
  else delete document.documentElement.dataset.theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", theme === "light" ? "#F7F3EC" : "#0B0B0F");
}

export function ThemeSync() {
  useEffect(() => {
    applyTheme(localStorage.getItem(STORAGE_KEY) === "light" ? "light" : "dark");
  }, []);
  return null;
}

export function ThemeToggle({ className = "" }: { className?: string }) {
  function toggle() {
    const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    localStorage.setItem(STORAGE_KEY, next);
    applyTheme(next);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Switch between light and dark view"
      className={`inline-flex items-center gap-1.5 ${className}`}
    >
      <span className="theme-when-dark inline-flex items-center gap-1.5">
        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <circle cx="12" cy="12" r="4" />
          <path strokeLinecap="round" d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" />
        </svg>
        <span className="hidden sm:inline">Light</span>
      </span>
      <span className="theme-when-light items-center gap-1.5">
        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path strokeLinecap="round" strokeLinejoin="round" d="M20 15.5A8.5 8.5 0 1 1 8.5 4 7 7 0 0 0 20 15.5z" />
        </svg>
        <span className="hidden sm:inline">Dark</span>
      </span>
    </button>
  );
}
