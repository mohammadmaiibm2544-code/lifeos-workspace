'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export type MeridianThemeId = 'ocean' | 'emerald' | 'violet' | 'sunset';

export interface MeridianTheme {
  id: MeridianThemeId;
  name: string;
  description: string;
  swatchPrimary: string;
  swatchSidebar: string;
  swatchBg: string;
}

export const MERIDIAN_THEMES: MeridianTheme[] = [
  {
    id: 'ocean',
    name: 'Ocean Cobalt',
    description: 'Midnight navy sidebar with royal blue & cool porcelain canvas',
    swatchPrimary: '#2563eb',
    swatchSidebar: '#0f172a',
    swatchBg: '#f4f7fb',
  },
  {
    id: 'emerald',
    name: 'Forest Emerald',
    description: 'Deep pine sidebar with emerald green & crisp mint-white canvas',
    swatchPrimary: '#059669',
    swatchSidebar: '#09221e',
    swatchBg: '#f2f8f5',
  },
  {
    id: 'violet',
    name: 'Royal Plum',
    description: 'Deep indigo-plum sidebar with violet accents & soft lavender tint',
    swatchPrimary: '#7c3aed',
    swatchSidebar: '#1a1333',
    swatchBg: '#f6f4fc',
  },
  {
    id: 'sunset',
    name: 'Terracotta Amber',
    description: 'Warm espresso sidebar with coral-amber accents & cream paper',
    swatchPrimary: '#d97706',
    swatchSidebar: '#231612',
    swatchBg: '#fbf6f1',
  },
];

interface ThemeContextType {
  theme: MeridianThemeId;
  setTheme: (id: MeridianThemeId) => void;
  activeTheme: MeridianTheme;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: 'ocean',
  setTheme: () => {},
  activeTheme: MERIDIAN_THEMES[0],
});

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const [theme, setThemeState] = useState<MeridianThemeId>('ocean');

  useEffect(() => {
    const saved = localStorage.getItem('meridian_theme') as MeridianThemeId | null;
    if (saved && MERIDIAN_THEMES.some((t) => t.id === saved)) {
      setThemeState(saved);
      document.documentElement.setAttribute('data-theme', saved);
    } else {
      document.documentElement.setAttribute('data-theme', 'ocean');
    }
  }, []);

  const setTheme = (id: MeridianThemeId) => {
    setThemeState(id);
    localStorage.setItem('meridian_theme', id);
    document.documentElement.setAttribute('data-theme', id);
  };

  const activeTheme = MERIDIAN_THEMES.find((t) => t.id === theme) || MERIDIAN_THEMES[0];

  return (
    <ThemeContext.Provider value={{ theme, setTheme, activeTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
