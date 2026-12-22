import type { Metadata } from 'next';
import Link from 'next/link';
import FormWhatsApp from '@/components/FormWhatsApp';

export const metadata: Metadata = { title: 'Cadastrar-se' };

export default function CadastroPage() {
  return (
    <main className="pagina-form">
      <div className="caixa">
        <h1>Cadastrar-se</h1>
        <p className="subtitulo">
          Preencha seus dados. Nossa equipe cria o seu acesso e envia a senha pelo WhatsApp.
        </p>
        <FormWhatsApp
          titulo="Olá! Quero me cadastrar na Área do Cliente da CJM Infocell."
          textoBotao="Enviar cadastro"
          campos={[
            { nome: 'nome', rotulo: 'Nome completo', autoComplete: 'name', obrigatorio: true },
            { nome: 'email', rotulo: 'E-mail', tipo: 'email', autoComplete: 'email', obrigatorio: true },
            { nome: 'telefone', rotulo: 'Telefone/WhatsApp', tipo: 'tel', autoComplete: 'tel', placeholder: '(19) 90000-0000', obrigatorio: true },
            { nome: 'cidade', rotulo: 'Cidade', autoComplete: 'address-level2' },
          ]}
        />
        <div className="acoes-secundarias">
          <p className="texto-apoio">
            Já tem acesso? <Link href="/entrar" className="btn-link">Entrar</Link>
          </p>
        </div>
      </div>
    </main>
  );
}
