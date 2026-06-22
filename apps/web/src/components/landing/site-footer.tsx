import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { formatarTelefone } from "@/lib/mock-data";
import { WHATSAPP_NUMERO } from "@/lib/whatsapp";

const ANO_ATUAL = new Date().getFullYear();
const TELEFONE_EXIBICAO = formatarTelefone(WHATSAPP_NUMERO.slice(2));

export function SiteFooter() {
  return (
    <footer className="border-t border-border/60 px-5 py-8 sm:px-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 text-center sm:flex-row sm:justify-between sm:text-left">
        <Logo />
        <p className="text-sm text-muted-foreground">
          © {ANO_ATUAL} PousadaOS · <Link href="/sobre" className="hover:underline">Sobre</Link> ·{" "}
          contato@pousadaos.com.br · WhatsApp {TELEFONE_EXIBICAO}
        </p>
      </div>
    </footer>
  );
}
