'use client';

import { useActionState, useState } from 'react';
import { entrar, type EstadoLogin } from './actions';

export default function FormLogin() {
  const [estado, acao, enviando] = useActionState<EstadoLogin, FormData>(entrar, {});
  const [mostrarSenha, setMostrarSenha] = useState(false);

  return (
    <form action={acao} className="form">
      <label>
        E-mail
        <input
          name="email"
          type="email"
          autoComplete="email"
          placeholder="seu@email.com"
          defaultValue={estado.email}
          key={estado.email}
          required
        />
      </label>
      <label>
        Senha
        <span className="campo-senha">
          <input name="senha" type={mostrarSenha ? 'text' : 'password'} autoComplete="current-password" required />
          <button
            type="button"
            className="btn-mostrar"
            onClick={() => setMostrarSenha((v) => !v)}
            aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
          >
            {mostrarSenha ? 'Ocultar' : 'Mostrar'}
          </button>
        </span>
      </label>
      {estado.erro && <p className="erro" role="alert">{estado.erro}</p>}
      <button type="submit" className="btn-secondary btn-largo" disabled={enviando}>
        {enviando ? 'Entrando…' : 'Entrar'}
      </button>
    </form>
  );
}
