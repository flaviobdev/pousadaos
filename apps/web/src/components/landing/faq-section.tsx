export const PERGUNTAS_FREQUENTES = [
  {
    pergunta: "O PousadaOS funciona com Booking.com e Airbnb?",
    resposta:
      "Sim. Você cadastra as reservas vindas de qualquer canal no sistema e o PousadaOS avisa automaticamente se houver conflito de datas, evitando overbooking.",
  },
  {
    pergunta: "Preciso instalar algum programa no computador?",
    resposta:
      "Não. O PousadaOS funciona direto no navegador, em qualquer computador ou celular com internet — não precisa instalar nada.",
  },
  {
    pergunta: "Quantos quartos posso cadastrar no plano?",
    resposta: "O plano cobre até 12 quartos, com usuários ilimitados para sua equipe.",
  },
  {
    pergunta: "Como funciona o suporte?",
    resposta:
      "O suporte é direto comigo, pelo WhatsApp — sem chatbot, sem fila de atendimento.",
  },
  {
    pergunta: "Posso cancelar quando quiser?",
    resposta: "Sim, pode cancelar quando quiser, sem multa e sem burocracia.",
  },
  {
    pergunta: "O sistema funciona no celular?",
    resposta:
      "Sim. O PousadaOS é responsivo e também pode ser instalado como aplicativo no celular, direto pelo navegador.",
  },
];

export function FaqSection() {
  return (
    <section className="px-5 py-16 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-medium tracking-wide text-primary uppercase">Dúvidas</p>
        <h2 className="mt-3 font-heading text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
          Perguntas frequentes
        </h2>
      </div>

      <div className="mx-auto mt-10 max-w-2xl divide-y divide-border/60">
        {PERGUNTAS_FREQUENTES.map(({ pergunta, resposta }) => (
          <details key={pergunta} className="group py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-heading text-base font-medium text-foreground">
              {pergunta}
              <span className="shrink-0 text-muted-foreground transition-transform group-open:rotate-45">+</span>
            </summary>
            <p className="mt-2 text-sm text-muted-foreground">{resposta}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
