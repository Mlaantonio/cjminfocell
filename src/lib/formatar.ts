/** Campos que nunca devem aparecer na tela. */
const SENSIVEIS = /senha|password|hash|token|secret/i;

export function camposVisiveis(registro: Record<string, unknown>): [string, unknown][] {
  return Object.entries(registro).filter(
    ([chave, valor]) => !SENSIVEIS.test(chave) && (valor === null || typeof valor !== 'object' || valor instanceof Date),
  );
}

/** "dataEntrada" / "data_entrada" -> "Data entrada" */
export function rotulo(chave: string): string {
  if (/[\sA-ZÀ-Ú]/.test(chave.charAt(0)) || chave.includes(' ')) return chave;
  const texto = chave
    .replace(/_/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .toLowerCase()
    .trim();
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

const DATA_ISO = /^\d{4}-\d{2}-\d{2}(T[\d:.]+(Z|[+-]\d{2}:?\d{2})?)?$/;

export function valor(v: unknown): string {
  if (v === null || v === undefined || v === '') return '—';
  if (typeof v === 'boolean') return v ? 'Sim' : 'Não';
  if (typeof v === 'string' && DATA_ISO.test(v)) {
    const d = new Date(v);
    if (!Number.isNaN(d.getTime())) {
      return v.length > 10
        ? d.toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })
        : d.toLocaleDateString('pt-BR', { timeZone: 'UTC' });
    }
  }
  return String(v);
}

/** "liberado_em" das respostas 429 da API -> "14:35" (horário de Brasília). */
export function horarioLiberacao(iso: string | undefined): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? null
    : d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' });
}
