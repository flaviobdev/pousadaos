import { ThemeProvider } from "@/components/theme-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";

// O tema claro/escuro automático por horário (AutoThemeByTime, dentro de ThemeProvider) é só do
// sistema logado — escopado aqui, em vez do layout raiz, para que a landing page pública em "/"
// nunca herde o tema escuro do painel.
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <TooltipProvider delay={200}>{children}</TooltipProvider>
      <Toaster />
    </ThemeProvider>
  );
}
