// Número de WhatsApp usado em todos os links de contato comercial (landing page e dentro do
// sistema). Trocar aqui se o número de atendimento mudar — não duplicar em outros arquivos.
export const WHATSAPP_NUMERO = "5582991304260";

export function linkWhatsapp(mensagem: string): string {
  return `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensagem)}`;
}
