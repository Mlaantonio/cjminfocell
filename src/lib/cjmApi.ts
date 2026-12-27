/**
 * Acesso à API do sisCJM (v1). Usar só no servidor: o token nunca vai para o navegador.
 * Rotas públicas: /auth/login, /auth/cadastrar, /auth/esqueci-senha, /auth/redefinir-senha.
 * Rotas autenticadas (Bearer): /cadastro, /gravarcadastro.
 */
const BASE = (process.env.CJM_API_URL ?? 'https://sistema-cjm.vercel.app/api/v1').replace(/\/$/, '');

export type RespostaApi<T> = {
  status: number;
  dados: Partial<T> & { error?: string };
};

async function chamar<T>(caminho: string, init: RequestInit): Promise<RespostaApi<T>> {
  const res = await fetch(`${BASE}${caminho}`, { ...init, cache: 'no-store' });
  let dados: RespostaApi<T>['dados'] = {};
  try {
    dados = await res.json();
  } catch {
    // resposta sem JSON (ex.: erro de infraestrutura)
  }
  return { status: res.status, dados };
}

const JSON_HEADERS = { 'Content-Type': 'application/json', Accept: 'application/json' };

/** POST em uma rota pública da API. Lança erro só se não for possível conectar. */
export function postPublico<T>(caminho: string, corpo: unknown) {
  return chamar<T>(caminho, { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify(corpo) });
}

/** GET em uma rota que exige o token do cliente. */
export function getAutenticado<T>(caminho: string, token: string) {
  return chamar<T>(caminho, { headers: { Accept: 'application/json', Authorization: `Bearer ${token}` } });
}

/** POST em uma rota que exige o token do cliente. */
export function postAutenticado<T>(caminho: string, token: string, corpo: unknown) {
  return chamar<T>(caminho, {
    method: 'POST',
    headers: { ...JSON_HEADERS, Authorization: `Bearer ${token}` },
    body: JSON.stringify(corpo),
  });
}

/** 401 (token inválido, expirado ou revogado) e 403 (cadastro inativo) encerram a sessão no site. */
export function sessaoInvalida(status: number) {
  return status === 401 || status === 403;
}

export const ERRO_CONEXAO = 'Não foi possível conectar ao sistema. Tente novamente em instantes.';
