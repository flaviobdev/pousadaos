"use client";

import { useEffect } from "react";
import { useTheme } from "next-themes";
import { isNoiteEmSaoPaulo, THEME_OVERRIDE_KEY } from "@/lib/theme-time";

/** Segue o relógio de São Paulo (claro de dia, escuro a partir das 18h) até o usuário escolher um tema na mão. */
export function AutoThemeByTime() {
  const { setTheme } = useTheme();

  useEffect(() => {
    function aplicarConformeHorario() {
      if (localStorage.getItem(THEME_OVERRIDE_KEY)) return;
      setTheme(isNoiteEmSaoPaulo() ? "dark" : "light");
    }

    aplicarConformeHorario();
    const id = setInterval(aplicarConformeHorario, 60_000);
    return () => clearInterval(id);
  }, [setTheme]);

  return null;
}
