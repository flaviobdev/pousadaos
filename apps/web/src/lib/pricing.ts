// Valores do plano único do PousadaOS — fonte única usada tanto pela landing page (venda) quanto
// por Configurações > Plano (gestão da assinatura). Mudar o preço aqui, não duplicar o número.
export const NOME_PLANO = "PousadaOS";
export const PRECO_MENSAL = 97;
export const DESCONTO_ANUAL = 0.2;

export const PRECO_ANUAL_TOTAL = PRECO_MENSAL * 12 * (1 - DESCONTO_ANUAL);
export const PRECO_ANUAL_EQUIVALENTE_MENSAL = PRECO_ANUAL_TOTAL / 12;
export const ECONOMIA_ANUAL = PRECO_MENSAL * 12 - PRECO_ANUAL_TOTAL;

export const RECURSOS_PLANO = [
  "Até 12 quartos",
  "Usuários ilimitados",
  "Calendário de reservas",
  "Gestão de hóspedes",
  "Controle de sinal e pagamentos",
  "Alerta anti-overbooking",
  "Integração com WhatsApp",
  "Suporte direto comigo",
];
