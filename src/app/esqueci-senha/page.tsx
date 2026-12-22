import type { Metadata } from 'next';
import Link from 'next/link';
import RecuperarSenha from '@/components/recuperar-senha/RecuperarSenha';

export const metadata: Metadata = { title: 'Esqueci a senha' };

export default function EsqueciSenhaPage() {
  return (
    <main className="pagina-form">
      <div className="caixa">
        <h1>Esqueci a senha</h1>
        <p className="subtitulo">Informe o e-mail do seu cadastro. Enviaremos um código para você criar uma nova senha.</p>
        <RecuperarSenha />
        <div className="acoes-secundarias">
          <Link href="/entrar" className="btn-link">← Voltar para o login</Link>
        </div>
      </div>
    </main>
  );
}
