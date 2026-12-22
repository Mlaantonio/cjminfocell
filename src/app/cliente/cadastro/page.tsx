import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { lerSessao } from '@/lib/sessao';
import { linkWhatsApp } from '@/lib/contato';
import TabelaDados from '@/components/TabelaDados';

export const metadata: Metadata = { title: 'Meu cadastro' };

export default async function MeuCadastroPage() {
  const sessao = await lerSessao();
  if (!sessao) redirect('/entrar');
  const { codigo, nome, email } = sessao.usuario;

  return (
    <>
      <h1>Meu cadastro</h1>
      <TabelaDados dados={{ 'Código do cliente': codigo, Nome: nome, 'E-mail': email }} />
      <p className="nota">
        Algum dado errado?{' '}
        <a href={linkWhatsApp('Olá! Preciso atualizar meus dados cadastrais na CJM Infocell.')} target="_blank" rel="noopener noreferrer">
          Peça a atualização pelo WhatsApp
        </a>
        .
      </p>
    </>
  );
}
