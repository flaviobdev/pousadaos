"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CirclePlus, Search } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Pagination } from "@/components/ui/pagination";
import { PousadaStatusBadge } from "@/components/painel-interno/pousada-status-badge";
import { getPousadasAdmin, type PousadaAdmin } from "@/lib/api-painel-interno";
import { ApiError } from "@/lib/api";

const PAGE_SIZE = 20;

function formatarData(iso: string): string {
  return new Date(iso).toLocaleDateString("pt-BR");
}

export default function PainelInternoPousadasPage() {
  const [pousadas, setPousadas] = useState<PousadaAdmin[]>([]);
  const [total, setTotal] = useState(0);
  const [pagina, setPagina] = useState(1);
  const [busca, setBusca] = useState("");
  const [carregando, setCarregando] = useState(true);

  const carregar = useCallback(() => {
    return getPousadasAdmin({ page: pagina, pageSize: PAGE_SIZE, busca: busca || undefined })
      .then((resposta) => {
        setPousadas(resposta.data);
        setTotal(resposta.total);
      })
      .catch((error) => toast.error(error instanceof ApiError ? error.message : "Não foi possível carregar as pousadas."))
      .finally(() => setCarregando(false));
  }, [pagina, busca]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  return (
    <div>
      <PageHeader
        title="Pousadas"
        description={`${total} ${total === 1 ? "pousada cliente" : "pousadas clientes"} na plataforma`}
        action={
          <Button render={<Link href="/painel-interno/pousadas/nova" />} nativeButton={false}>
            <CirclePlus />
            Nova pousada
          </Button>
        }
      />

      <div className="relative mb-4 max-w-xs">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Buscar por nome"
          className="pl-8"
          value={busca}
          onChange={(e) => {
            setPagina(1);
            setBusca(e.target.value);
          }}
        />
      </div>

      <div className="rounded-2xl border border-border/70 bg-card">
        {carregando ? (
          <p className="px-4 py-6 text-sm text-muted-foreground">Carregando pousadas...</p>
        ) : pousadas.length === 0 ? (
          <p className="px-4 py-6 text-sm text-muted-foreground">Nenhuma pousada encontrada.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Cidade/UF</TableHead>
                <TableHead>Plano</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="font-mono">criada em</TableHead>
                <TableHead className="text-right">Quartos</TableHead>
                <TableHead className="text-right">Reservas (30d)</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {pousadas.map((pousada) => (
                <TableRow key={pousada.id}>
                  <TableCell className="font-medium text-foreground">{pousada.nome}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {pousada.cidade}/{pousada.estado}
                  </TableCell>
                  <TableCell className="text-muted-foreground">{pousada.cicloCobranca.toLowerCase()}</TableCell>
                  <TableCell>
                    <PousadaStatusBadge status={pousada.status} />
                  </TableCell>
                  <TableCell className="font-mono text-muted-foreground">{formatarData(pousada.createdAt)}</TableCell>
                  <TableCell className="text-right font-mono">{pousada.totalQuartos}</TableCell>
                  <TableCell className="text-right font-mono">{pousada.reservasUltimoMes}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      render={<Link href={`/painel-interno/pousadas/${pousada.id}`} />}
                      nativeButton={false}
                    >
                      Ver detalhes
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
        <Pagination page={pagina} total={total} limit={PAGE_SIZE} onPageChange={setPagina} />
      </div>
    </div>
  );
}
