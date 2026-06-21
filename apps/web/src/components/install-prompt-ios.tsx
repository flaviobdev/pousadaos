"use client";

import { useState, useSyncExternalStore } from "react";
import { Share, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LogoMark } from "@/components/layout/logo";
import { isIOSDevice } from "@/lib/use-is-ios";

const DISMISS_KEY = "install-prompt-ios-dismissed-at";
const DISMISS_DIAS = 7;

const semInscricao = () => () => {};

function estaInstalado(): boolean {
  const standaloneIOS = (window.navigator as { standalone?: boolean }).standalone === true;
  return window.matchMedia("(display-mode: standalone)").matches || standaloneIOS;
}

function foiDispensadoRecentemente(): boolean {
  const ate = Number(localStorage.getItem(DISMISS_KEY) ?? 0);
  return Date.now() < ate;
}

// Safari no iOS não inclui "CriOS"/"FxiOS"/"EdgiOS"/"OPiOS" no user agent — todo navegador
// alternativo no iOS injeta sua própria marca ali, mesmo rodando sobre o motor do WebKit por
// baixo. É assim que dá pra saber se é seguro dizer "toque em compartilhar" ou se precisa avisar
// pra abrir no Safari primeiro.
function ehSafari(): boolean {
  return /safari/i.test(window.navigator.userAgent) && !/crios|fxios|edgios|opios/i.test(window.navigator.userAgent);
}

function podeMostrarSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return isIOSDevice() && !estaInstalado() && !foiDispensadoRecentemente();
}

/** Banner discreto de instalação para iOS — o WebKit não dispara `beforeinstallprompt`, então o
 * único jeito de "instalar" é o usuário seguir o passo a passo manual de "Adicionar à Tela de
 * Início" pelo menu de compartilhar do Safari. */
export function InstallPromptIOS() {
  const podeMostrar = useSyncExternalStore(semInscricao, podeMostrarSnapshot, () => false);
  const [dispensadoAgora, setDispensadoAgora] = useState(false);

  function dispensar() {
    localStorage.setItem(DISMISS_KEY, String(Date.now() + DISMISS_DIAS * 24 * 60 * 60 * 1000));
    setDispensadoAgora(true);
  }

  if (!podeMostrar || dispensadoAgora) return null;

  const safari = ehSafari();

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 flex justify-center px-4 pb-4 lg:justify-start lg:pl-[19.5rem]">
      <div className="flex w-full max-w-sm items-start gap-3 rounded-2xl border border-border/70 bg-card px-4 py-3 shadow-lg">
        <LogoMark className="mt-0.5 size-8 shrink-0" />
        <div className="flex-1">
          <p className="text-sm font-medium text-foreground">Instale o PousadaOS</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Toque em <Share className="inline size-3.5 shrink-0 align-text-bottom text-foreground" /> e
            depois em <span className="font-medium text-foreground">&quot;Adicionar à Tela de Início&quot;</span>
            .
          </p>
          {!safari && (
            <p className="mt-1.5 text-xs font-medium text-amber-700 dark:text-amber-400">
              Abra este link no Safari para instalar.
            </p>
          )}
        </div>
        <Button variant="ghost" size="icon-sm" aria-label="Dispensar aviso de instalação" onClick={dispensar}>
          <X className="size-4" />
        </Button>
      </div>
    </div>
  );
}
