import { IBM_Plex_Mono } from "next/font/google";
import { PainelInternoThemeScope } from "@/components/painel-interno/painel-interno-theme-scope";
import "./theme.css";

// Assinatura tipográfica deste painel: todo dado operacional (datas, contagens, ids) é
// renderizado em monoespaçada — separa visualmente "prosa" de "dado", e marca essa tela como um
// console de operação, não como o produto. Carregada só aqui, não no layout raiz do produto.
const plexMono = IBM_Plex_Mono({
  variable: "--font-painel-interno-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata = {
  title: "PousadaOS — operação",
  robots: { index: false, follow: false },
};

export default function PainelInternoLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* Aplica a classe de tema em <html> antes da primeira pintura — sem isso, a página
          renderiza com a paleta clara do produto por um instante até o efeito do client
          component rodar (FOUC). O mesmo truque que next-themes usa pra evitar flash de tema. */}
      <script
        dangerouslySetInnerHTML={{
          __html: `document.documentElement.classList.add("painel-interno","${plexMono.variable}")`,
        }}
      />
      <PainelInternoThemeScope fontVariableClass={plexMono.variable}>{children}</PainelInternoThemeScope>
    </>
  );
}
