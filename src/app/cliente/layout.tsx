import Link from 'next/link';
import { redirect } from 'next/navigation';
import { lerSessao } from '@/lib/sessao';
import { sair } from './actions';

export default async function ClienteLayout({ children }: { children: React.ReactNode }) {
  const sessao = await lerSessao();
  if (!sessao) redirect('/entrar');
  const primeiroNome = sessao.usuario.nome?.split(' ')[0] || 'cliente';

  return (
    <main className="area-cliente">
      <aside className="menu-cliente">
        <p className="saudacao">Olá, {primeiroNome}!</p>
        <nav>
          <Link href="/cliente">Início</Link>
          <Link href="/cliente/cadastro">Meu cadastro</Link>
          <Link href="/cliente/senha">Trocar senha</Link>
        </nav>
        <form action={sair}>
          <button type="submit" className="btn-sair">Sair</button>
        </form>
      </aside>
      <div className="conteudo-cliente">{children}</div>
    </main>
  );
}
