"use client";

import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LogoMark } from "@/components/layout/logo";

const DISMISS_KEY = "pousadaos-install-dismissed-until";
const DISMISS_DIAS = 7;

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

function estaInstalado(): boolean {
  const standaloneIOS = (window.navigator as { standalone?: boolean }).standalone === true;
  return window.matchMedia("(display-mode: standalone)").matches || standaloneIOS;
}

function foiDispensadoRecentemente(): boolean {
  const ate = Number(localStorage.getItem(DISMISS_KEY) ?? 0);
  return Date.now() < ate;
}

/** Banner discreto de instalação — escuta `beforeinstallprompt` e dispara o prompt nativo do navegador. */
export function InstallPrompt() {
  const [deferredEvent, setDeferredEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [visivel, setVisivel] = useState(false);

  useEffect(() => {
    if (estaInstalado() || foiDispensadoRecentemente()) return;

    function aoFicarInstalavel(e: Event) {
      e.preventDefault();
      setDeferredEvent(e as BeforeInstallPromptEvent);
      setVisivel(true);
    }

    function aoInstalar() {
      setVisivel(false);
      setDeferredEvent(null);
    }

    window.addEventListener("beforeinstallprompt", aoFicarInstalavel);
    window.addEventListener("appinstalled", aoInstalar);
    return () => {
      window.removeEventListener("beforeinstallprompt", aoFicarInstalavel);
      window.removeEventListener("appinstalled", aoInstalar);
    };
  }, []);

  function dispensar() {
    localStorage.setItem(DISMISS_KEY, String(Date.now() + DISMISS_DIAS * 24 * 60 * 60 * 1000));
    setVisivel(false);
  }

  async function instalar() {
    if (!deferredEvent) return;
    await deferredEvent.prompt();
    await deferredEvent.userChoice;
    setVisivel(false);
    setDeferredEvent(null);
  }

  if (!visivel) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 flex justify-center px-4 pb-4 lg:justify-start lg:pl-[19.5rem]">
      <div className="flex w-full max-w-sm items-center gap-3 rounded-2xl border border-border/70 bg-card px-4 py-3 shadow-lg">
        <LogoMark className="size-8 shrink-0" />
        <div className="flex-1">
          <p className="text-sm font-medium text-foreground">Instale o PousadaOS</p>
          <p className="text-xs text-muted-foreground">Acesso rápido direto da sua tela inicial.</p>
        </div>
        <Button size="sm" onClick={instalar}>
          <Download />
          Instalar
        </Button>
        <Button variant="ghost" size="icon-sm" aria-label="Dispensar aviso de instalação" onClick={dispensar}>
          <X className="size-4" />
        </Button>
      </div>
    </div>
  );
}
