import { NextResponse, type NextRequest } from 'next/server';
import { apagarSessao } from '@/lib/sessao';

/**
 * Chamada quando a API recusa o token (401) ou o cadastro está inativo (403) durante a renderização
 * de uma página, onde não é possível apagar cookies. Encerra a sessão e leva ao login com o aviso.
 */
export async function GET(request: NextRequest) {
  const motivo = request.nextUrl.searchParams.get('motivo') === 'inativo' ? 'inativo' : 'sessao-expirada';
  await apagarSessao();
  return NextResponse.redirect(new URL(`/entrar?aviso=${motivo}`, request.url));
}
