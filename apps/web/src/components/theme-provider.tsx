"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import { AutoThemeByTime } from "./auto-theme-by-time";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider attribute="class" defaultTheme="light">
      <AutoThemeByTime />
      {children}
    </NextThemesProvider>
  );
}
