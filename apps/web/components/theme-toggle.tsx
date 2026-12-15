'use client';

import { useEffect, useState } from 'react';
import { IconMoon, IconSun } from './icons';

type Theme = 'light' | 'dark';

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    setTheme(document.documentElement.classList.contains('dark') ? 'dark' : 'light');
  }, []);

  function toggle() {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.classList.toggle('dark', next === 'dark');
    try {
      localStorage.setItem('nextask-theme', next);
    } catch {
      // Trình duyệt chặn localStorage: chỉ đổi trong phiên này.
    }
    setTheme(next);
  }

  const label = theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối';

  return (
    <button type="button" onClick={toggle} className="btn-icon" aria-label={label} title={label}>
      {theme === 'dark' ? <IconSun className="size-4" /> : <IconMoon className="size-4" />}
    </button>
  );
}
