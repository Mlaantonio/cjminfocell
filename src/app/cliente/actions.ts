'use server';

import { redirect } from 'next/navigation';
import { apagarSessao } from '@/lib/sessao';

/** A API v1 não tem rota de logout: o site apaga o token guardado (ele expira sozinho em 24 h). */
export async function sair() {
  await apagarSessao();
  redirect('/entrar');
}
