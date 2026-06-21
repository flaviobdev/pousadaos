// Datas de domínio (check-in/checkout, bloqueios) chegam como meia-noite UTC — formatar em UTC evita
// que o fuso do servidor jogue a data um dia pra trás/frente.
export function formatarDataBR(data: Date): string {
  return data.toLocaleDateString("pt-BR", { timeZone: "UTC" });
}
