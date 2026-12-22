import type { Metadata } from 'next';
import { linkWhatsApp } from '@/lib/contato';

export const metadata: Metadata = { title: 'Área do Cliente' };

export default function ClienteInicioPage() {
  return (
    <>
      <div className="cabecalho-pagina">
        <h1>Área do Cliente</h1>
        <a
          className="btn-primary"
          href={linkWhatsApp('Olá! Sou cliente da CJM Infocell e gostaria de solicitar um orçamento/serviço.')}
          target="_blank"
          rel="noopener noreferrer"
        >
          Solicitar orçamento
        </a>
      </div>
      <div className="card-os">
        <h2>Minhas ordens de serviço</h2>
        <p className="vazio">
          Em breve você poderá acompanhar por aqui o andamento dos seus aparelhos. Enquanto isso, fale com a gente pelo
          WhatsApp para saber como está o seu serviço.
        </p>
      </div>
    </>
  );
}
