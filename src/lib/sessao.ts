import { cookies } from 'next/headers';

/**
 * Sessão do cliente guardada em cookies HttpOnly do próprio site.
 * O token Bearer da API fica aqui, fora do alcance do JavaScript do navegador,
 * e o cookie expira junto com o token (expira_em).
 */
const COOKIE_TOKEN = 'cjm_token';
const COOKIE_USUARIO = 'cjm_usuario';
const FORMATO_TOKEN = /^[a-f0-9]{64}$/;

export type Usuario = { codigo: number; nome: string; email: string };
export type Sessao = { token: string; usuario: Usuario };

const opcoes = (expira: Date) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
  expires: expira,
});

export async function gravarSessao(token: string, expiraEm: string | undefined, usuario: Usuario) {
  const expira = expiraEm ? new Date(expiraEm) : new Date(Date.now() + 24 * 60 * 60 * 1000);
  const loja = await cookies();
  loja.set(COOKIE_TOKEN, token, opcoes(expira));
  loja.set(COOKIE_USUARIO, JSON.stringify(usuario), opcoes(expira));
}

export async function lerSessao(): Promise<Sessao | null> {
  const loja = await cookies();
  const token = loja.get(COOKIE_TOKEN)?.value;
  const bruto = loja.get(COOKIE_USUARIO)?.value;
  if (!token || !FORMATO_TOKEN.test(token) || !bruto) return null;
  try {
    const usuario = JSON.parse(bruto) as Usuario;
    if (!usuario?.email) return null;
    return { token, usuario };
  } catch {
    return null;
  }
}

/** Só em Server Actions ou Route Handlers. */
export async function apagarSessao() {
  const loja = await cookies();
  loja.delete(COOKIE_TOKEN);
  loja.delete(COOKIE_USUARIO);
}
