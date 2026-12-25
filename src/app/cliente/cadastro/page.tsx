import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { ERRO_CONEXAO, getAutenticado, sessaoInvalida } from '@/lib/cjmApi';
import { linkWhatsApp } from '@/lib/contato';
import { lerSessao } from '@/lib/sessao';
import FormCadastro from './FormCadastro';
import { paraValores, type Cadastro } from './tipos';

export const metadata: Metadata = { title: 'Meu cadastro' };

export default async function MeuCadastroPage() {
  const sessao = await lerSessao();
  if (!sessao) redirect('/entrar');

  let resposta;
  try {
    resposta = await getAutenticado<Cadastro>('/cadastro', sessao.token);
  } catch {
    resposta = null;
  }
  // Na renderização não dá para apagar cookies: a rota /sessao-expirada encerra a sessão
  if (resposta && sessaoInvalida(resposta.status)) {
    redirect(`/sessao-expirada${resposta.status === 403 ? '?motivo=inativo' : ''}`);
  }

  const cadastro = resposta?.status === 200 && resposta.dados.email ? (resposta.dados as Cadastro) : null;
  const erro = !resposta ? ERRO_CONEXAO : (resposta.dados.error ?? 'Não foi possível carregar o cadastro.');

  return (
    <>
      <div className="cabecalho-pagina">
        <h1>Meu cadastro</h1>
        {cadastro && <span className="codigo-cliente">Cliente nº {cadastro.codigo}</span>}
      </div>

      {cadastro ? (
        <FormCadastro inicial={paraValores(cadastro)} />
      ) : (
        <>
          <p className="erro" role="alert">{erro}</p>
          <p className="nota">
            Se o problema continuar,{' '}
            <a href={linkWhatsApp('Olá! Não estou conseguindo ver meu cadastro na Área do Cliente.')} target="_blank" rel="noopener noreferrer">
              fale com a gente pelo WhatsApp
            </a>
            .
          </p>
        </>
      )}
    </>
  );
}
