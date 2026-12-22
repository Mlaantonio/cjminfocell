'use server';

import { redirect } from 'next/navigation';
import { ERRO_CONEXAO, postPublico } from '@/lib/cjmApi';
import { gravarSessao, type Usuario } from '@/lib/sessao';

export type EstadoLogin = { erro?: string; email?: string };

type RespostaLogin = { token: string; tipo: string; expira_em: string; usuario: Usuario };

export async function entrar(_estado: EstadoLogin, formData: FormData): Promise<EstadoLogin> {
  const email = String(formData.get('email') ?? '').trim();
  const senha = String(formData.get('senha') ?? '');
  if (!email || !senha) return { erro: 'Informe e-mail e senha.', email };

  let resposta;
  try {
    resposta = await postPublico<RespostaLogin>('/auth/login', { email, senha });
  } catch {
    return { erro: ERRO_CONEXAO, email };
  }

  const { status, dados } = resposta;
  if (status !== 200 || !dados.token || !dados.usuario) {
    return { erro: dados.error ?? 'Não foi possível entrar. Tente novamente.', email };
  }

  await gravarSessao(dados.token, dados.expira_em, dados.usuario);
  redirect('/cliente');
}
