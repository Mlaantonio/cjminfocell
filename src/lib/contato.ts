export const WHATSAPP = '5519983768189';
export const TELEFONE_EXIBICAO = '(19) 98376-8189';
export const EMAIL = 'contato@cjm.servicos.ws';

export function linkWhatsApp(mensagem: string): string {
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensagem)}`;
}
