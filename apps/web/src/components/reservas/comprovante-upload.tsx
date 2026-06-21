"use client";

import { useState } from "react";
import { FileText, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const TIPOS_COMPROVANTE_ACEITOS = ["image/jpeg", "image/jpg", "image/png", "image/webp", "application/pdf"];
export const TAMANHO_MAXIMO_COMPROVANTE = 5 * 1024 * 1024;

export function validarComprovante(arquivo: File): string | null {
  if (!TIPOS_COMPROVANTE_ACEITOS.includes(arquivo.type)) {
    return "Formato não aceito. Envie uma imagem ou PDF.";
  }
  if (arquivo.size > TAMANHO_MAXIMO_COMPROVANTE) {
    return "Arquivo muito grande (máximo 5MB).";
  }
  return null;
}

export function ComprovanteUpload({
  arquivo,
  onSelecionar,
  disabled,
  ajuda,
  progresso,
}: {
  arquivo: File | null;
  onSelecionar: (arquivo: File | null) => void;
  disabled?: boolean;
  ajuda?: string;
  /** 0–100 durante o envio; undefined/null quando não está enviando. */
  progresso?: number | null;
}) {
  const [erro, setErro] = useState("");
  const [arrastando, setArrastando] = useState(false);

  function selecionar(file: File | null) {
    setErro("");
    if (!file) {
      onSelecionar(null);
      return;
    }
    const mensagemErro = validarComprovante(file);
    if (mensagemErro) {
      setErro(mensagemErro);
      return;
    }
    onSelecionar(file);
  }

  if (arquivo) {
    const preview = arquivo.type === "application/pdf" ? null : URL.createObjectURL(arquivo);
    const enviando = progresso !== undefined && progresso !== null;
    return (
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-3 rounded-lg border border-border/70 px-3 py-2.5">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="" className="size-10 shrink-0 rounded-md border border-border/70 object-cover" />
          ) : (
            <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
              <FileText className="size-5" />
            </span>
          )}
          <p className="min-w-0 flex-1 truncate text-sm text-foreground">{arquivo.name}</p>
          {!enviando && (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              disabled={disabled}
              onClick={() => selecionar(null)}
            >
              <X />
              <span className="sr-only">Remover arquivo selecionado</span>
            </Button>
          )}
        </div>
        {enviando && (
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${progresso}%` }}
            />
          </div>
        )}
      </div>
    );
  }

  return (
    <div>
      <label
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setArrastando(true);
        }}
        onDragLeave={() => setArrastando(false)}
        onDrop={(e) => {
          e.preventDefault();
          setArrastando(false);
          if (!disabled) selecionar(e.dataTransfer.files[0] ?? null);
        }}
        className={cn(
          "flex cursor-pointer flex-col items-center gap-1.5 rounded-lg border border-dashed px-4 py-5 text-center transition-colors",
          arrastando ? "border-primary bg-primary/5" : "border-border/70 hover:bg-muted/50",
          disabled && "pointer-events-none opacity-50",
        )}
      >
        <Upload className="size-4 text-muted-foreground" />
        <span className="text-sm text-foreground">Arraste o arquivo ou clique para selecionar</span>
        <span className="text-xs text-muted-foreground">{ajuda ?? "Imagem (JPG, PNG) ou PDF, até 5MB"}</span>
        <input
          type="file"
          accept={TIPOS_COMPROVANTE_ACEITOS.join(",")}
          className="sr-only"
          disabled={disabled}
          onChange={(e) => selecionar(e.target.files?.[0] ?? null)}
        />
      </label>
      {erro && <p className="mt-1.5 text-xs text-destructive">{erro}</p>}
    </div>
  );
}
