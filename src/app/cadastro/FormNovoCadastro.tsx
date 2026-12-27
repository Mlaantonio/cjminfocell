'use client';

import Link from 'next/link';
import { useActionState, useState, type FormEvent } from 'react';
import { mascaraTelefone } from '@/lib/mascaras';
import { cadastrar, type EstadoNovoCadastro } from './actions';

const INICIAL: EstadoNovoCadastro = { nome: '', email: '', telefone: '' };

export default function FormNovoCadastro() {
  const [estado, acao, enviando] = useActionState(cadastrar, INICIAL);
  const [mostrarSenha, setMostrarSenha] = useState(false);

  if (estado.mensagem) {
    return (
      <div className="cadastro-enviado" role="status">
        <p className="sucesso">{estado.mensagem}</p>
        <p>
          Confira a caixa de entrada de <strong>{estado.email}</strong> e também a pasta de spam.
        </p>
        <ul className="lista-passos">
          <li>Se for um cadastro novo, já pode entrar com o e-mail e a senha que você escolheu.</li>
          <li>
            Se o e-mail disser que você <strong>já tem cadastro</strong>, entre com a sua senha ou use
            &quot;Esqueci a senha&quot; para criar uma nova.
          </li>
        </ul>
        <div className="acoes-secundarias">
          <Link href="/entrar" className="btn-secondary btn-largo">Entrar</Link>
          <Link href="/esqueci-senha" className="btn-link">Esqueci a senha</Link>
        </div>
      </div>
    );
  }

  const tipoSenha = mostrarSenha ? 'text' : 'password';
  const mascarar = (e: FormEvent<HTMLInputElement>) => {
    e.currentTarget.value = mascaraTelefone(e.currentTarget.value);
  };

  return (
    // key: após um erro, o formulário remonta com o que foi digitado (a senha é digitada de novo)
    <form action={acao} className="form" key={estado.erro ?? ''}>
      <label>
        Nome completo
        <input name="nome" defaultValue={estado.nome} maxLength={50} autoComplete="name" required />
      </label>
      <label>
        E-mail
        <input
          name="email"
          type="email"
          defaultValue={estado.email}
          maxLength={100}
          autoComplete="email"
          placeholder="seu@email.com"
          required
        />
      </label>
      <label>
        Telefone / WhatsApp
        <input
          name="telefone"
          type="tel"
          inputMode="numeric"
          defaultValue={estado.telefone}
          autoComplete="tel"
          placeholder="(19) 90000-0000"
          onInput={mascarar}
          required
        />
      </label>
      <label>
        Senha
        <span className="campo-senha">
          <input name="senha" type={tipoSenha} minLength={6} maxLength={72} autoComplete="new-password" required />
          <button
            type="button"
            className="btn-mostrar"
            onClick={() => setMostrarSenha((v) => !v)}
            aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
          >
            {mostrarSenha ? 'Ocultar' : 'Mostrar'}
          </button>
        </span>
        <span className="dica">De 6 a 72 caracteres.</span>
      </label>
      <label>
        Confirme a senha
        <input name="confirmacao" type={tipoSenha} minLength={6} maxLength={72} autoComplete="new-password" required />
      </label>
      {estado.erro && <p className="erro" role="alert">{estado.erro}</p>}
      <button type="submit" className="btn-secondary btn-largo" disabled={enviando}>
        {enviando ? 'Enviando…' : 'Criar cadastro'}
      </button>
    </form>
  );
}
