'use client';

import { useEffect } from 'react';

/**
 * Theme Initializer - Prevents flash of wrong theme on page load
 * Runs before React hydration via inline script
 */
export function ThemeInitializer() {
  useEffect(() => {
    try {
      const theme = localStorage.getItem('engineviz-theme');
      if (theme === 'light') {
        document.documentElement.classList.add('light');
      }
    } catch (e) {
      // localStorage might be unavailable
    }
  }, []);

  return null;
}
