/**
 * Acesso à API do sisCJM (v1). Usar só no servidor: o token nunca vai para o navegador.
 * Documentação: rotas /auth/login, /auth/esqueci-senha e /auth/redefinir-senha.
 */
const BASE = (process.env.CJM_API_URL ?? 'https://sistema-cjm.vercel.app/api/v1').replace(/\/$/, '');

export type RespostaApi<T> = {
  status: number;
  dados: Partial<T> & { error?: string };
};

/** POST em uma rota pública da API. Lança erro só se não for possível conectar. */
export async function postPublico<T>(caminho: string, corpo: unknown): Promise<RespostaApi<T>> {
  const res = await fetch(`${BASE}${caminho}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(corpo),
    cache: 'no-store',
  });
  let dados: RespostaApi<T>['dados'] = {};
  try {
    dados = await res.json();
  } catch {
    // resposta sem JSON (ex.: erro de infraestrutura)
  }
  return { status: res.status, dados };
}

export const ERRO_CONEXAO = 'Não foi possível conectar ao sistema. Tente novamente em instantes.';
