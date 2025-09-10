
"use client"

import { createContext, useContext, useEffect, useState } from "react"
import type { ThemeProviderProps } from "next-themes/dist/types"
import { ThemeProvider as NextThemesProvider, useTheme as useNextTheme } from "next-themes"

const THEMES = [
    'theme-default-blue',
    'theme-rose-quartz',
    'theme-emerald-green',
    'theme-golden-sand',
    'theme-amethyst-purple',
    'theme-slate-gray',
    'theme-ruby-red',
    'theme-forest-green',
    'theme-cinnamon-brown',
];

type CustomThemeContextType = {
  color: string
  setColor: (color: string) => void
}

const CustomThemeContext = createContext<CustomThemeContextType | undefined>(undefined)

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  const [color, setColorState] = useState("theme-slate-gray");

  useEffect(() => {
    const storedColor = localStorage.getItem("color-theme");
    const initialColor = (storedColor && THEMES.includes(storedColor)) ? storedColor : "theme-slate-gray";
    setColorState(initialColor);
    
    THEMES.forEach(t => document.documentElement.classList.remove(t));
    document.documentElement.classList.add(initialColor);
  }, []);

  const setColor = (newColor: string) => {
    if (THEMES.includes(newColor)) {
      THEMES.forEach(t => document.documentElement.classList.remove(t));
      document.documentElement.classList.add(newColor);
      localStorage.setItem("color-theme", newColor);
      setColorState(newColor);
    }
  };

  return (
    <NextThemesProvider {...props}>
        <CustomThemeContext.Provider value={{ color, setColor }}>
            {children}
        </CustomThemeContext.Provider>
    </NextThemesProvider>
  )
}

export const useTheme = () => {
  const context = useContext(CustomThemeContext)
  const nextThemeContext = useNextTheme();

  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider")
  }

  return { ...nextThemeContext, color: context.color, setColor: context.setColor };
}
