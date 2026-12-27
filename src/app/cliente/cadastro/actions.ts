'use server';

import { redirect } from 'next/navigation';
import { ERRO_CONEXAO, postAutenticado, sessaoInvalida } from '@/lib/cjmApi';
import { soDigitos } from '@/lib/mascaras';
import { apagarSessao, atualizarUsuario, lerSessao } from '@/lib/sessao';
import { CAMPOS, paraValores, type Cadastro, type EstadoCadastro, type Valores } from './tipos';

// Limites da rota 2.5: conferidos aqui para dar a mensagem antes de chamar a API
const MAXIMO: Partial<Record<keyof Valores, [number, string]>> = {
  nome: [50, 'O nome'],
  apelido: [14, 'O apelido'],
  email: [100, 'O e-mail'],
  endereco: [50, 'O endereço'],
  numero: [20, 'O número'],
  complemento: [30, 'O complemento'],
  bairro: [30, 'O bairro'],
  cidade: [30, 'A cidade'],
  pais: [12, 'O país'],
};

function validar(v: Valores): string | null {
  if (!v.nome) return 'O nome é obrigatório.';
  if (!v.email) return 'O e-mail é obrigatório.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) return 'Informe um e-mail válido.';
  for (const [campo, [max, nome]] of Object.entries(MAXIMO) as [keyof Valores, [number, string]][]) {
    if (v[campo].length > max) return `${nome} deve ter no máximo ${max} caracteres.`;
  }
  if (v.tipodoc && v.tipodoc !== '1' && v.tipodoc !== '2') return 'Escolha CPF ou CNPJ.';
  const doc = soDigitos(v.ndoc);
  if (doc && !v.tipodoc) return 'Escolha se o documento é CPF ou CNPJ.';
  if (doc && v.tipodoc === '1' && doc.length !== 11) return 'O CPF deve ter 11 números.';
  if (doc && v.tipodoc === '2' && doc.length !== 14) return 'O CNPJ deve ter 14 números.';
  const tel = soDigitos(v.telefone);
  if (tel && (tel.length < 10 || tel.length > 11)) return 'Informe o telefone com DDD (10 ou 11 números).';
  const cep = soDigitos(v.cep);
  if (cep && cep.length !== 8) return 'O CEP deve ter 8 números.';
  if (v.uf && !/^[A-Za-z]{2}$/.test(v.uf)) return 'A UF deve ter 2 letras.';
  return null;
}

/** Compara sem máscara, para "(19) 9..." e "199..." contarem como iguais. */
function normalizar(campo: keyof Valores, valor: string) {
  if (campo === 'ndoc' || campo === 'ndocB' || campo === 'telefone' || campo === 'cep') return soDigitos(valor);
  if (campo === 'uf') return valor.toUpperCase();
  return valor;
}

export async function gravarCadastro(estado: EstadoCadastro, formData: FormData): Promise<EstadoCadastro> {
  const sessao = await lerSessao();
  if (!sessao) redirect('/entrar');

  const valores = {} as Valores;
  for (const campo of CAMPOS) valores[campo] = String(formData.get(campo) ?? '').trim();
  const comErro = (erro: string): EstadoCadastro => ({ ...estado, valores, erro, mensagem: undefined });

  const problema = validar(valores);
  if (problema) return comErro(problema);

  // Envia só o que mudou (a API mantém os campos não enviados)
  const corpo: Record<string, string | number | null> = {};
  for (const campo of CAMPOS) {
    if (normalizar(campo, valores[campo]) === normalizar(campo, estado.original[campo])) continue;
    corpo[campo] = campo === 'tipodoc' ? (valores.tipodoc ? Number(valores.tipodoc) : null) : valores[campo];
  }
  if (Object.keys(corpo).length === 0) return { ...estado, valores, erro: undefined, mensagem: 'Nenhuma alteração para salvar.' };

  let resposta;
  try {
    resposta = await postAutenticado<Cadastro>('/gravarcadastro', sessao.token, corpo);
  } catch {
    return comErro(ERRO_CONEXAO);
  }
  const { status, dados } = resposta;

  if (sessaoInvalida(status)) {
    await apagarSessao();
    redirect(`/entrar?aviso=${status === 403 ? 'inativo' : 'sessao-expirada'}`);
  }
  if (status !== 200 || !dados.email) return comErro(dados.error ?? 'Não foi possível salvar. Tente novamente.');

  const salvo = dados as Cadastro;
  await atualizarUsuario({ codigo: salvo.codigo, nome: salvo.nome, email: salvo.email }); // saudação e e-mail do menu
  const atual = paraValores(salvo);
  const trocouEmail = 'email' in corpo;
  return {
    original: atual,
    valores: atual,
    versao: estado.versao + 1,
    mensagem: trocouEmail
      ? 'Cadastro salvo. A partir de agora, use o novo e-mail para entrar.'
      : 'Cadastro salvo com sucesso.',
  };
}
