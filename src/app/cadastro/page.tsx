import type { Metadata } from 'next';
import Link from 'next/link';
import FormNovoCadastro from './FormNovoCadastro';

export const metadata: Metadata = { title: 'Cadastrar-se' };

export default function CadastroPage() {
  return (
    <main className="pagina-form">
      <div className="caixa">
        <h1>Cadastrar-se</h1>
        <p className="subtitulo">
          Crie seu acesso à Área do Cliente. Depois você pode completar endereço e documentos em &quot;Meu cadastro&quot;.
        </p>
        <FormNovoCadastro />
        <div className="acoes-secundarias">
          <p className="texto-apoio">
            Já tem acesso? <Link href="/entrar" className="btn-link">Entrar</Link>
          </p>
        </div>
      </div>
    </main>
  );
}
