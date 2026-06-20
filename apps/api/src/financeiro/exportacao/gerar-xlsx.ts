import ExcelJS from "exceljs";
import { CANAL_LABEL, STATUS_PAGAMENTO_LABEL, type DadosRelatorioExportacao } from "./tipos";

const MOEDA_FMT = '"R$" #,##0.00';
const DATA_FMT = "dd/mm/yyyy";
const COR_CABECALHO = "FFE7E0CF"; // areia clara, baixo contraste de tinta
const COR_TEXTO_CABECALHO = "FF14342F"; // verde-água escuro, alto contraste

function estiloCabecalho(cell: ExcelJS.Cell) {
  cell.font = { bold: true, color: { argb: COR_TEXTO_CABECALHO } };
  cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COR_CABECALHO } };
}

export async function gerarXlsx(dados: DadosRelatorioExportacao): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "PousadaOS";
  workbook.created = dados.geradoEm;

  const sheet = workbook.addWorksheet("Relatório Financeiro", {
    pageSetup: { paperSize: 9, orientation: "landscape", fitToPage: true },
  });

  sheet.addRow([dados.pousadaNome]).font = { bold: true, size: 14 };
  sheet.addRow([
    `Período: ${formatarData(dados.periodoInicio)} a ${formatarData(dados.periodoFim)}`,
  ]);
  sheet.addRow([`Gerado em: ${formatarData(dados.geradoEm)}`]);
  sheet.addRow([]);

  adicionarLinhaResumo(sheet, "Receita total", dados.resumo.receitaTotal);
  adicionarLinhaResumo(sheet, "Receita pendente", dados.resumo.receitaPendente);
  adicionarLinhaResumo(sheet, "Total de reservas", dados.resumo.totalReservas);
  adicionarLinhaResumo(sheet, "Ticket médio", dados.resumo.ticketMedio);

  sheet.addRow([]);

  const colunas = [
    "Data de entrada",
    "Data de saída",
    "Noites",
    "Hóspede",
    "Quarto",
    "Canal",
    "Valor total",
    "Valor pago",
    "Status de pagamento",
  ];
  const headerRow = sheet.addRow(colunas);
  headerRow.eachCell((cell) => estiloCabecalho(cell));

  const primeiraLinhaDados = sheet.rowCount + 1;

  for (const item of dados.linhas) {
    const row = sheet.addRow([
      item.dataEntrada,
      item.dataSaida,
      item.noites,
      item.hospedeNome,
      item.quartoNome,
      CANAL_LABEL[item.canal],
      item.valorTotal,
      item.valorPago,
      STATUS_PAGAMENTO_LABEL[item.statusPagamento],
    ]);
    row.getCell(1).numFmt = DATA_FMT;
    row.getCell(2).numFmt = DATA_FMT;
    row.getCell(7).numFmt = MOEDA_FMT;
    row.getCell(8).numFmt = MOEDA_FMT;
  }

  const ultimaLinhaDados = sheet.rowCount;

  if (dados.linhas.length > 0) {
    const totalRow = sheet.addRow(["", "", "", "", "", "Total", { formula: `SUM(G${primeiraLinhaDados}:G${ultimaLinhaDados})` }, { formula: `SUM(H${primeiraLinhaDados}:H${ultimaLinhaDados})` }, ""]);
    totalRow.eachCell((cell) => {
      cell.font = { bold: true };
    });
    totalRow.getCell(7).numFmt = MOEDA_FMT;
    totalRow.getCell(8).numFmt = MOEDA_FMT;
  }

  sheet.addRow([]);
  sheet.addRow([]);

  const canalHeaderRow = sheet.addRow(["Totais por canal"]);
  canalHeaderRow.font = { bold: true };
  for (const item of dados.totaisPorCanal) {
    const row = sheet.addRow([CANAL_LABEL[item.canal], item.valor]);
    row.getCell(2).numFmt = MOEDA_FMT;
  }

  sheet.addRow([]);
  const statusHeaderRow = sheet.addRow(["Totais por status de pagamento"]);
  statusHeaderRow.font = { bold: true };
  for (const item of dados.totaisPorStatusPagamento) {
    const row = sheet.addRow([STATUS_PAGAMENTO_LABEL[item.status], item.valor]);
    row.getCell(2).numFmt = MOEDA_FMT;
  }

  ajustarLargurasColunas(sheet, colunas, dados);

  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
}

function adicionarLinhaResumo(sheet: ExcelJS.Worksheet, label: string, valor: number) {
  const row = sheet.addRow([label, valor]);
  row.getCell(1).font = { bold: true };
  if (label !== "Total de reservas") {
    row.getCell(2).numFmt = MOEDA_FMT;
  }
}

function formatarData(data: Date): string {
  const dia = String(data.getDate()).padStart(2, "0");
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  return `${dia}/${mes}/${data.getFullYear()}`;
}

function ajustarLargurasColunas(
  sheet: ExcelJS.Worksheet,
  colunas: string[],
  dados: DadosRelatorioExportacao,
) {
  const larguras = colunas.map((c) => c.length);

  for (const item of dados.linhas) {
    larguras[0] = Math.max(larguras[0], 10);
    larguras[1] = Math.max(larguras[1], 10);
    larguras[2] = Math.max(larguras[2], String(item.noites).length);
    larguras[3] = Math.max(larguras[3], item.hospedeNome.length);
    larguras[4] = Math.max(larguras[4], item.quartoNome.length);
    larguras[5] = Math.max(larguras[5], CANAL_LABEL[item.canal].length);
    larguras[6] = Math.max(larguras[6], 14);
    larguras[7] = Math.max(larguras[7], 14);
    larguras[8] = Math.max(larguras[8], STATUS_PAGAMENTO_LABEL[item.statusPagamento].length);
  }

  larguras.forEach((largura, i) => {
    sheet.getColumn(i + 1).width = largura + 3;
  });
}
