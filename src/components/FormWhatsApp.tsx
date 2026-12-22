'use client';

import { useState } from 'react';
import { linkWhatsApp } from '@/lib/contato';

export type CampoForm = {
  nome: string;
  rotulo: string;
  tipo?: 'text' | 'email' | 'tel';
  autoComplete?: string;
  placeholder?: string;
  obrigatorio?: boolean;
};

/**
 * Formulário que envia os dados para o WhatsApp da loja.
 * Provisório: a CJM API ainda não tem endpoints de cadastro e de recuperação de senha.
 * Quando existirem, troque o window.open por um fetch para o endpoint.
 */
export default function FormWhatsApp({
  campos,
  titulo,
  textoBotao,
}: {
  campos: CampoForm[];
  titulo: string;
  textoBotao: string;
}) {
  const [enviado, setEnviado] = useState(false);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const linhas = campos
      .map((c) => [c.rotulo, String(form.get(c.nome) ?? '').trim()] as const)
      .filter(([, v]) => v)
      .map(([rotulo, v]) => `${rotulo}: ${v}`);
    window.open(linkWhatsApp(`${titulo}\n\n${linhas.join('\n')}`), '_blank', 'noopener,noreferrer');
    setEnviado(true);
  }

  return (
    <form onSubmit={onSubmit} className="form">
      {campos.map((c) => (
        <label key={c.nome}>
          <span>
            {c.rotulo}
            {!c.obrigatorio && <span className="opcional"> (opcional)</span>}
          </span>
          <input
            name={c.nome}
            type={c.tipo ?? 'text'}
            autoComplete={c.autoComplete}
            placeholder={c.placeholder}
            required={c.obrigatorio}
          />
        </label>
      ))}
      {enviado && (
        <p className="sucesso" role="status">
          Abrimos o WhatsApp com seus dados. É só enviar a mensagem que a nossa equipe responde por lá.
        </p>
      )}
      <button type="submit" className="btn-secondary btn-largo">{textoBotao}</button>
    </form>
  );
}
