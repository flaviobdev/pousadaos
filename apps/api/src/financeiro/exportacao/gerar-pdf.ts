import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { CANAL_LABEL, STATUS_PAGAMENTO_LABEL, type DadosRelatorioExportacao } from "./tipos";

const PAGE_WIDTH = 841.89; // A4 paisagem
const PAGE_HEIGHT = 595.28;
const MARGEM = 36;
const TOPO_UTIL = PAGE_HEIGHT - MARGEM;
const RODAPE_LIMITE = MARGEM + 20;

const COR_TEXTO = rgb(0.12, 0.12, 0.12);
const COR_TEXTO_SUAVE = rgb(0.4, 0.4, 0.4);
const COR_CABECALHO_BG = rgb(0.906, 0.878, 0.812); // areia clara — pouca tinta
const COR_CABECALHO_TEXTO = rgb(0.078, 0.204, 0.184); // verde-água escuro
const COR_BORDA = rgb(0.82, 0.82, 0.82);

const COLUNAS = [
  { label: "Entrada", largura: 70 },
  { label: "Saída", largura: 70 },
  { label: "Noites", largura: 45 },
  { label: "Hóspede", largura: 150 },
  { label: "Quarto", largura: 110 },
  { label: "Canal", largura: 80 },
  { label: "Valor total", largura: 75 },
  { label: "Valor pago", largura: 75 },
  { label: "Status pagamento", largura: 94 },
];
const LARGURA_TABELA = COLUNAS.reduce((soma, c) => soma + c.largura, 0);
const ALTURA_LINHA = 16;
const ALTURA_CABECALHO_TABELA = 18;

function formatarData(data: Date): string {
  const dia = String(data.getDate()).padStart(2, "0");
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  return `${dia}/${mes}/${data.getFullYear()}`;
}

function formatarMoeda(valor: number): string {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function truncar(font: PDFFont, texto: string, tamanho: number, larguraMax: number): string {
  if (font.widthOfTextAtSize(texto, tamanho) <= larguraMax) return texto;
  let resultado = texto;
  while (resultado.length > 1 && font.widthOfTextAtSize(`${resultado}…`, tamanho) > larguraMax) {
    resultado = resultado.slice(0, -1);
  }
  return `${resultado}…`;
}

interface ContextoDesenho {
  fontRegular: PDFFont;
  fontBold: PDFFont;
}

type BlocoTipo = "cabecalho-tabela" | "linha-reserva" | "linha-total" | "texto" | "titulo";

interface Bloco {
  tipo: BlocoTipo;
  altura: number;
  desenhar: (page: PDFPage, y: number, ctx: ContextoDesenho) => void;
}

function blocoTextoSimples(texto: string, opts: { negrito?: boolean; tamanho?: number; cor?: ReturnType<typeof rgb> } = {}): Bloco {
  const tamanho = opts.tamanho ?? 10;
  return {
    tipo: "texto",
    altura: tamanho + 6,
    desenhar: (page, y, ctx) => {
      page.drawText(texto, {
        x: MARGEM,
        y: y - tamanho,
        size: tamanho,
        font: opts.negrito ? ctx.fontBold : ctx.fontRegular,
        color: opts.cor ?? COR_TEXTO,
      });
    },
  };
}

function blocoTitulo(texto: string): Bloco {
  return blocoTextoSimples(texto, { negrito: true, tamanho: 12 });
}

function desenharCabecalhoTabela(page: PDFPage, yTopo: number, ctx: ContextoDesenho) {
  let x = MARGEM;
  page.drawRectangle({
    x: MARGEM,
    y: yTopo - ALTURA_CABECALHO_TABELA,
    width: LARGURA_TABELA,
    height: ALTURA_CABECALHO_TABELA,
    color: COR_CABECALHO_BG,
  });
  for (const coluna of COLUNAS) {
    page.drawText(coluna.label, {
      x: x + 4,
      y: yTopo - ALTURA_CABECALHO_TABELA + 5,
      size: 9,
      font: ctx.fontBold,
      color: COR_CABECALHO_TEXTO,
    });
    x += coluna.largura;
  }
}

function blocoCabecalhoTabela(): Bloco {
  return {
    tipo: "cabecalho-tabela",
    altura: ALTURA_CABECALHO_TABELA,
    desenhar: (page, y, ctx) => desenharCabecalhoTabela(page, y, ctx),
  };
}

function desenharLinhaColunas(
  page: PDFPage,
  yTopo: number,
  ctx: ContextoDesenho,
  valores: string[],
  opts: { negrito?: boolean } = {},
) {
  let x = MARGEM;
  page.drawLine({
    start: { x: MARGEM, y: yTopo - ALTURA_LINHA },
    end: { x: MARGEM + LARGURA_TABELA, y: yTopo - ALTURA_LINHA },
    thickness: 0.5,
    color: COR_BORDA,
  });
  valores.forEach((valor, i) => {
    const coluna = COLUNAS[i];
    const textoFinal = truncar(opts.negrito ? ctx.fontBold : ctx.fontRegular, valor, 8.5, coluna.largura - 8);
    page.drawText(textoFinal, {
      x: x + 4,
      y: yTopo - ALTURA_LINHA + 5,
      size: 8.5,
      font: opts.negrito ? ctx.fontBold : ctx.fontRegular,
      color: COR_TEXTO,
    });
    x += coluna.largura;
  });
}

function blocoLinhaReserva(item: DadosRelatorioExportacao["linhas"][number]): Bloco {
  return {
    tipo: "linha-reserva",
    altura: ALTURA_LINHA,
    desenhar: (page, y, ctx) =>
      desenharLinhaColunas(page, y, ctx, [
        formatarData(item.dataEntrada),
        formatarData(item.dataSaida),
        String(item.noites),
        item.hospedeNome,
        item.quartoNome,
        CANAL_LABEL[item.canal],
        formatarMoeda(item.valorTotal),
        item.valorPago !== null ? formatarMoeda(item.valorPago) : "—",
        STATUS_PAGAMENTO_LABEL[item.statusPagamento],
      ]),
  };
}

function blocoLinhaTotal(receitaTotal: number, somaPago: number): Bloco {
  return {
    tipo: "linha-total",
    altura: ALTURA_LINHA,
    desenhar: (page, y, ctx) =>
      desenharLinhaColunas(
        page,
        y,
        ctx,
        ["", "", "", "", "", "Total", formatarMoeda(receitaTotal), formatarMoeda(somaPago), ""],
        { negrito: true },
      ),
  };
}

function montarBlocos(dados: DadosRelatorioExportacao): Bloco[] {
  const blocos: Bloco[] = [];

  blocos.push(blocoCabecalhoTabela());
  for (const item of dados.linhas) {
    blocos.push(blocoLinhaReserva(item));
  }
  const somaValorTotal = dados.linhas.reduce((s, i) => s + i.valorTotal, 0);
  const somaValorPago = dados.linhas.reduce((s, i) => s + (i.valorPago ?? 0), 0);
  if (dados.linhas.length > 0) {
    blocos.push(blocoLinhaTotal(somaValorTotal, somaValorPago));
  } else {
    blocos.push(blocoTextoSimples("Nenhuma reserva encontrada nesse período.", { cor: COR_TEXTO_SUAVE }));
  }

  blocos.push(blocoTextoSimples("", { tamanho: 6 }));
  blocos.push(blocoTitulo("Totais por canal"));
  for (const item of dados.totaisPorCanal) {
    blocos.push(blocoTextoSimples(`${CANAL_LABEL[item.canal]}: ${formatarMoeda(item.valor)}`));
  }

  blocos.push(blocoTextoSimples("", { tamanho: 6 }));
  blocos.push(blocoTitulo("Totais por status de pagamento"));
  for (const item of dados.totaisPorStatusPagamento) {
    blocos.push(blocoTextoSimples(`${STATUS_PAGAMENTO_LABEL[item.status]}: ${formatarMoeda(item.valor)}`));
  }

  return blocos;
}

interface PaginaPlano {
  primeiraPagina: boolean;
  blocos: Bloco[];
}

function montarPaginas(blocos: Bloco[], yInicialPrimeiraPagina: number): PaginaPlano[] {
  const paginas: PaginaPlano[] = [];
  let paginaAtual: Bloco[] = [];
  let y = yInicialPrimeiraPagina;
  let primeiraPagina = true;
  let dentroDaTabela = false;

  for (const bloco of blocos) {
    if (bloco.tipo === "cabecalho-tabela") dentroDaTabela = true;
    if (bloco.tipo === "linha-total") dentroDaTabela = false;

    if (y - bloco.altura < RODAPE_LIMITE) {
      paginas.push({ primeiraPagina, blocos: paginaAtual });
      paginaAtual = [];
      primeiraPagina = false;
      y = TOPO_UTIL;
      if (dentroDaTabela && bloco.tipo !== "cabecalho-tabela") {
        paginaAtual.push(blocoCabecalhoTabela());
        y -= ALTURA_CABECALHO_TABELA;
      }
    }

    paginaAtual.push(bloco);
    y -= bloco.altura;
  }

  paginas.push({ primeiraPagina, blocos: paginaAtual });
  return paginas;
}

// Soma exata dos decrementos de `y` em desenharCabecalhoDocumento — mantida igual de propósito,
// pra não precisar desenhar numa página descartável só pra medir onde o cabeçalho termina.
const ALTURA_CABECALHO_DOCUMENTO = 18 + 20 + 14 + 22 + 34;

function desenharCabecalhoDocumento(page: PDFPage, ctx: ContextoDesenho, dados: DadosRelatorioExportacao): number {
  let y = TOPO_UTIL;

  page.drawText("PousadaOS", { x: MARGEM, y, size: 9, font: ctx.fontRegular, color: COR_TEXTO_SUAVE });
  y -= 18;

  page.drawText(dados.pousadaNome, { x: MARGEM, y, size: 18, font: ctx.fontBold, color: COR_TEXTO });
  y -= 20;

  page.drawText(
    `Relatório financeiro · ${formatarData(dados.periodoInicio)} a ${formatarData(dados.periodoFim)}`,
    { x: MARGEM, y, size: 10, font: ctx.fontRegular, color: COR_TEXTO },
  );
  y -= 14;

  page.drawText(`Gerado em ${formatarData(dados.geradoEm)}`, {
    x: MARGEM,
    y,
    size: 9,
    font: ctx.fontRegular,
    color: COR_TEXTO_SUAVE,
  });
  y -= 22;

  const resumo = [
    ["Receita total", formatarMoeda(dados.resumo.receitaTotal)],
    ["Receita pendente", formatarMoeda(dados.resumo.receitaPendente)],
    ["Total de reservas", String(dados.resumo.totalReservas)],
    ["Ticket médio", formatarMoeda(dados.resumo.ticketMedio)],
  ];
  const larguraCartao = LARGURA_TABELA / 4;
  resumo.forEach(([label, valor], i) => {
    const x = MARGEM + i * larguraCartao;
    page.drawText(label, { x, y, size: 8.5, font: ctx.fontRegular, color: COR_TEXTO_SUAVE });
    page.drawText(valor, { x, y: y - 13, size: 12, font: ctx.fontBold, color: COR_TEXTO });
  });
  y -= 34;

  return y;
}

export async function gerarPdf(dados: DadosRelatorioExportacao): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const ctx: ContextoDesenho = { fontRegular, fontBold };

  const yAposCabecalho = TOPO_UTIL - ALTURA_CABECALHO_DOCUMENTO - 6;

  const blocos = montarBlocos(dados);
  const paginas = montarPaginas(blocos, yAposCabecalho);
  const totalPaginas = paginas.length;

  paginas.forEach((plano, index) => {
    const page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    let y: number;
    if (plano.primeiraPagina) {
      y = desenharCabecalhoDocumento(page, ctx, dados) - 6;
    } else {
      y = TOPO_UTIL;
    }
    for (const bloco of plano.blocos) {
      bloco.desenhar(page, y, ctx);
      y -= bloco.altura;
    }

    const rodape = `Página ${index + 1} de ${totalPaginas}`;
    const larguraRodape = fontRegular.widthOfTextAtSize(rodape, 8);
    page.drawText(rodape, {
      x: PAGE_WIDTH - MARGEM - larguraRodape,
      y: MARGEM - 14,
      size: 8,
      font: fontRegular,
      color: COR_TEXTO_SUAVE,
    });
  });

  const bytes = await doc.save();
  return Buffer.from(bytes);
}
