import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import FormLogin from './FormLogin';
import { lerSessao } from '@/lib/sessao';

export const metadata: Metadata = { title: 'Entrar' };

export default async function EntrarPage({ searchParams }: { searchParams: Promise<{ aviso?: string }> }) {
  if (await lerSessao()) redirect('/cliente');
  const { aviso } = await searchParams;

  return (
    <main className="pagina-form">
      <div className="caixa caixa-login">
        <div className="caixa-marca">
          <Image src="/logo.png" alt="" width={110} height={60} />
        </div>
        <h1>Área do Cliente</h1>
        <p className="subtitulo">Acompanhe suas ordens de serviço e seus dados.</p>

        {aviso === 'senha-alterada' && (
          <p className="sucesso aviso-login" role="status">Senha alterada com sucesso. Entre com a nova senha.</p>
        )}
        {aviso === 'sessao-expirada' && (
          <p className="erro aviso-login" role="status">Sua sessão expirou. Entre novamente.</p>
        )}
        {aviso === 'inativo' && (
          <p className="erro aviso-login" role="status">Este cadastro está inativo. Fale com a loja pelo WhatsApp.</p>
        )}
        <FormLogin />

        <div className="acoes-secundarias">
          <Link href="/esqueci-senha" className="btn-link">Esqueci a senha</Link>
          <div className="divisor"><span>Ainda não é cliente?</span></div>
          <Link href="/cadastro" className="btn-contorno">Cadastrar-se</Link>
        </div>
      </div>
    </main>
  );
}
