'use server';

import { ERRO_CONEXAO, postPublico } from '@/lib/cjmApi';
import { horarioLiberacao } from '@/lib/formatar';
import { soDigitos } from '@/lib/mascaras';

export type EstadoNovoCadastro = {
  /** O que foi digitado, para não perder em caso de erro (a senha nunca volta). */
  nome: string;
  email: string;
  telefone: string;
  erro?: string;
  /** Preenchida quando a API aceitou o pedido (rota 2.6). */
  mensagem?: string;
};

function validar(nome: string, email: string, telefone: string, senha: string, confirmacao: string) {
  if (!nome || !email || !telefone || !senha) return 'Preencha nome, e-mail, telefone e senha.';
  if (nome.length > 50) return 'O nome deve ter no máximo 50 caracteres.';
  if (email.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Informe um e-mail válido.';
  const tel = soDigitos(telefone).length;
  if (tel < 10 || tel > 13) return 'Informe um telefone válido, com DDD.';
  if (senha.length < 6) return 'A senha deve ter pelo menos 6 caracteres.';
  if (senha.length > 72) return 'A senha deve ter no máximo 72 caracteres.';
  if (senha !== confirmacao) return 'A confirmação não confere com a senha.';
  return null;
}

export async function cadastrar(_estado: EstadoNovoCadastro, formData: FormData): Promise<EstadoNovoCadastro> {
  const nome = String(formData.get('nome') ?? '').trim();
  const email = String(formData.get('email') ?? '').trim();
  const telefone = String(formData.get('telefone') ?? '').trim();
  const senha = String(formData.get('senha') ?? '');
  const confirmacao = String(formData.get('confirmacao') ?? '');
  const digitado = { nome, email, telefone };

  // Validar aqui evita gastar o limite da API (2 pedidos por IP a cada 15 min)
  const problema = validar(nome, email, telefone, senha, confirmacao);
  if (problema) return { ...digitado, erro: problema };

  let resposta;
  try {
    resposta = await postPublico<{ mensagem: string; liberado_em: string }>('/auth/cadastrar', {
      email,
      nome,
      telefone,
      senha,
    });
  } catch {
    return { ...digitado, erro: ERRO_CONEXAO };
  }
  const { status, dados } = resposta;

  if (status === 200) {
    // A API responde igual para e-mail novo ou já cadastrado: não dá para dizer qual foi
    return {
      ...digitado,
      mensagem:
        dados.mensagem ??
        'Solicitação recebida. Enviamos um e-mail para o endereço informado com as próximas instruções.',
    };
  }
  if (status === 429) {
    const hora = horarioLiberacao(dados.liberado_em);
    return {
      ...digitado,
      erro: hora ? `Muitas tentativas. Tente novamente a partir das ${hora}.` : (dados.error ?? 'Muitas tentativas.'),
    };
  }
  return { ...digitado, erro: dados.error ?? 'Não foi possível fazer o cadastro. Tente novamente.' };
}
