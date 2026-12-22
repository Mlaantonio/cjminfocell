'use server';

import { redirect } from 'next/navigation';
import { ERRO_CONEXAO, postPublico } from '@/lib/cjmApi';
import { apagarSessao } from '@/lib/sessao';

export type EstadoRecuperacao = {
  etapa: 'email' | 'codigo' | 'concluido';
  email: string;
  mensagem?: string;
  erro?: string;
  /** Erros de código contados aqui: a API não informa quantas tentativas restam (máx. 3). */
  errosCodigo: number;
};

const MAX_TENTATIVAS = 3;
const CODIGO_INVALIDO = 'Código inválido ou expirado.';

function horario(iso: string | undefined) {
  if (!iso) return null;
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? null
    : d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' });
}

async function solicitarCodigo(estado: EstadoRecuperacao, email: string): Promise<EstadoRecuperacao> {
  if (!email) return { ...estado, erro: 'Informe o e-mail.' };
  let resposta;
  try {
    resposta = await postPublico<{ mensagem: string; liberado_em: string }>('/auth/esqueci-senha', { email });
  } catch {
    return { ...estado, email, erro: ERRO_CONEXAO, mensagem: undefined };
  }
  const { status, dados } = resposta;

  if (status === 200) {
    return { etapa: 'codigo', email, mensagem: dados.mensagem, errosCodigo: 0 };
  }
  if (status === 429) {
    const hora = horario(dados.liberado_em);
    return {
      ...estado,
      email,
      mensagem: undefined,
      erro: hora ? `Muitas tentativas. Tente novamente a partir das ${hora}.` : (dados.error ?? 'Muitas tentativas.'),
    };
  }
  return { ...estado, email, mensagem: undefined, erro: dados.error ?? 'Não foi possível enviar o código.' };
}

async function redefinir(estado: EstadoRecuperacao, formData: FormData): Promise<EstadoRecuperacao> {
  const codigo = String(formData.get('codigo') ?? '').replace(/\D/g, '');
  const novaSenha = String(formData.get('nova_senha') ?? '');
  const confirmacao = String(formData.get('confirmacao') ?? '');

  // Validado antes de chamar a API para não gastar as 3 tentativas do código.
  if (codigo.length !== 6) return { ...estado, mensagem: undefined, erro: 'O código deve ter 6 números.' };
  if (novaSenha.length < 6) return { ...estado, mensagem: undefined, erro: 'A senha deve ter pelo menos 6 caracteres.' };
  if (novaSenha.length > 72) return { ...estado, mensagem: undefined, erro: 'A senha deve ter no máximo 72 caracteres.' };
  if (novaSenha !== confirmacao) return { ...estado, mensagem: undefined, erro: 'A confirmação não confere com a nova senha.' };

  let resposta;
  try {
    resposta = await postPublico<{ mensagem: string }>('/auth/redefinir-senha', {
      email: estado.email,
      codigo,
      nova_senha: novaSenha,
    });
  } catch {
    return { ...estado, mensagem: undefined, erro: ERRO_CONEXAO };
  }
  const { status, dados } = resposta;

  if (status === 200) {
    await apagarSessao(); // a API revoga todos os tokens do cadastro após a troca
    // Na área do cliente a sessão acabou de ser apagada: leva direto ao login com o aviso.
    if (formData.get('contexto') === 'cliente') redirect('/entrar?aviso=senha-alterada');
    return { etapa: 'concluido', email: estado.email, mensagem: dados.mensagem, errosCodigo: 0 };
  }
  if (dados.error === CODIGO_INVALIDO) {
    const errosCodigo = estado.errosCodigo + 1;
    return {
      ...estado,
      errosCodigo,
      mensagem: undefined,
      erro:
        errosCodigo >= MAX_TENTATIVAS
          ? 'Este código não vale mais. Clique em "Reenviar código" para receber um novo.'
          : `${CODIGO_INVALIDO} Confira os números (tentativa ${errosCodigo} de ${MAX_TENTATIVAS}).`,
    };
  }
  return { ...estado, mensagem: undefined, erro: dados.error ?? 'Não foi possível redefinir a senha.' };
}

/** Uma única ação para as duas etapas; o botão clicado diz o que fazer (campo "acao"). */
export async function recuperarSenha(estado: EstadoRecuperacao, formData: FormData): Promise<EstadoRecuperacao> {
  switch (formData.get('acao')) {
    case 'enviar':
      return solicitarCodigo(estado, String(formData.get('email') ?? '').trim());
    case 'reenviar':
      return solicitarCodigo(estado, estado.email);
    case 'redefinir':
      return redefinir(estado, formData);
    case 'outro-email':
      return { etapa: 'email', email: '', errosCodigo: 0 };
    default:
      return estado;
  }
}
