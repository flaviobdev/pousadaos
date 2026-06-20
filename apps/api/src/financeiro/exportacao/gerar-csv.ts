import { CANAL_LABEL, STATUS_PAGAMENTO_LABEL, type DadosRelatorioExportacao } from "./tipos";

const SEP = ";";

function celula(valor: string): string {
  if (/[;"\n]/.test(valor)) {
    return `"${valor.replace(/"/g, '""')}"`;
  }
  return valor;
}

function linha(campos: string[]): string {
  return campos.map(celula).join(SEP) + "\r\n";
}

function formatarData(data: Date): string {
  const dia = String(data.getDate()).padStart(2, "0");
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  return `${dia}/${mes}/${data.getFullYear()}`;
}

/** Número puro com vírgula decimal (padrão BR), sem separador de milhar — fica parseável no Excel. */
function formatarNumero(valor: number): string {
  return valor.toFixed(2).replace(".", ",");
}

export function gerarCsv(dados: DadosRelatorioExportacao): Buffer {
  let conteudo = "";

  conteudo += linha(["Pousada", dados.pousadaNome]);
  conteudo += linha(["Período", `${formatarData(dados.periodoInicio)} a ${formatarData(dados.periodoFim)}`]);
  conteudo += linha(["Gerado em", formatarData(dados.geradoEm)]);
  conteudo += "\r\n";

  conteudo += linha(["Receita total", formatarNumero(dados.resumo.receitaTotal)]);
  conteudo += linha(["Receita pendente", formatarNumero(dados.resumo.receitaPendente)]);
  conteudo += linha(["Total de reservas", String(dados.resumo.totalReservas)]);
  conteudo += linha(["Ticket médio", formatarNumero(dados.resumo.ticketMedio)]);
  conteudo += "\r\n";

  conteudo += linha([
    "Data de entrada",
    "Data de saída",
    "Noites",
    "Hóspede",
    "Quarto",
    "Canal",
    "Valor total",
    "Valor pago",
    "Status de pagamento",
  ]);

  for (const item of dados.linhas) {
    conteudo += linha([
      formatarData(item.dataEntrada),
      formatarData(item.dataSaida),
      String(item.noites),
      item.hospedeNome,
      item.quartoNome,
      CANAL_LABEL[item.canal],
      formatarNumero(item.valorTotal),
      item.valorPago !== null ? formatarNumero(item.valorPago) : "",
      STATUS_PAGAMENTO_LABEL[item.statusPagamento],
    ]);
  }

  conteudo += "\r\n";
  conteudo += linha(["Totais por canal"]);
  for (const item of dados.totaisPorCanal) {
    conteudo += linha([CANAL_LABEL[item.canal], formatarNumero(item.valor)]);
  }

  conteudo += "\r\n";
  conteudo += linha(["Totais por status de pagamento"]);
  for (const item of dados.totaisPorStatusPagamento) {
    conteudo += linha([STATUS_PAGAMENTO_LABEL[item.status], formatarNumero(item.valor)]);
  }

  return Buffer.from("﻿" + conteudo, "utf-8");
}
