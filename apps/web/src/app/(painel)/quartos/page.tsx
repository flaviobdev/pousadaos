"use client";

import { useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { QuartoCard } from "@/components/quartos/quarto-card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { quartos } from "@/lib/mock-data";
import type { StatusQuarto } from "@/lib/types";

const filtros: { value: StatusQuarto | "todos"; label: string }[] = [
  { value: "todos", label: "Todos" },
  { value: "livre", label: "Livres" },
  { value: "ocupado", label: "Ocupados" },
  { value: "limpeza", label: "Limpeza" },
  { value: "manutencao", label: "Manutenção" },
];

export default function QuartosPage() {
  const [filtro, setFiltro] = useState<StatusQuarto | "todos">("todos");

  const lista = filtro === "todos" ? quartos : quartos.filter((q) => q.status === filtro);

  return (
    <div>
      <PageHeader
        title="Quartos"
        description={`${quartos.length} quartos cadastrados na pousada`}
      />

      <Tabs
        value={filtro}
        onValueChange={(v) => setFiltro(v as StatusQuarto | "todos")}
        className="mb-5"
      >
        <TabsList className="h-auto flex-wrap justify-start gap-1 bg-transparent p-0">
          {filtros.map((f) => (
            <TabsTrigger
              key={f.value}
              value={f.value}
              className="rounded-full border border-border/70 bg-card px-3.5 py-1.5 data-active:border-transparent data-active:bg-primary data-active:text-primary-foreground"
            >
              {f.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {lista.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nenhum quarto encontrado para este filtro.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {lista.map((quarto) => (
            <QuartoCard key={quarto.id} quarto={quarto} />
          ))}
        </div>
      )}
    </div>
  );
}
