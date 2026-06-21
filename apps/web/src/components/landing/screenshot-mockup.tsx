import Image, { type StaticImageData } from "next/image";
import { cn } from "@/lib/utils";

// Moldura de "janela de navegador" em volta de um screenshot real do sistema (capturado com dados
// de exemplo da pousada seed). A URL na barra é fictícia de propósito — não expõe a rota real.
export function ScreenshotMockup({
  src,
  alt,
  className,
  priority,
}: {
  src: StaticImageData;
  alt: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border border-border/70 bg-card shadow-2xl shadow-black/15",
        className,
      )}
    >
      <div className="flex items-center gap-2 border-b border-border/60 bg-muted/60 px-4 py-2.5">
        <div className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-status-ocupado" />
          <span className="size-2.5 rounded-full bg-status-limpeza" />
          <span className="size-2.5 rounded-full bg-status-livre" />
        </div>
        <p className="ml-2 flex-1 truncate rounded-md bg-background/80 px-3 py-1 text-center text-[0.7rem] text-muted-foreground">
          minhapousada.pousadaos.app
        </p>
      </div>
      <Image
        src={src}
        alt={alt}
        className="h-auto w-full"
        sizes="(min-width: 1024px) 560px, 100vw"
        priority={priority}
      />
    </div>
  );
}
