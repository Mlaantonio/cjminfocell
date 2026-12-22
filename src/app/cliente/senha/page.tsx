import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { lerSessao } from '@/lib/sessao';
import RecuperarSenha from '@/components/recuperar-senha/RecuperarSenha';

export const metadata: Metadata = { title: 'Trocar senha' };

export default async function TrocarSenhaPage() {
  const sessao = await lerSessao();
  if (!sessao) redirect('/entrar');

  return (
    <>
      <h1>Trocar senha</h1>
      <div className="form-estreito">
        <RecuperarSenha emailFixo={sessao.usuario.email} />
        <p className="nota">Depois da troca, você precisará entrar de novo em todos os aparelhos.</p>
      </div>
    </>
  );
}
