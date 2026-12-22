'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { recuperarSenha, type EstadoRecuperacao } from './actions';

/**
 * Recuperação/troca de senha em duas etapas: pede o código (enviado por e-mail) e redefine a senha.
 * Com emailFixo (área do cliente), o e-mail do cadastro é usado sem precisar digitar.
 */
export default function RecuperarSenha({ emailFixo }: { emailFixo?: string }) {
  const [estado, acao, enviando] = useActionState<EstadoRecuperacao, FormData>(recuperarSenha, {
    etapa: 'email',
    email: emailFixo ?? '',
    errosCodigo: 0,
  });

  if (estado.etapa === 'concluido') {
    return (
      <div className="form">
        <p className="sucesso" role="status">{estado.mensagem ?? 'Senha redefinida com sucesso.'}</p>
        <Link href="/entrar" className="btn-secondary btn-largo">Ir para o login</Link>
      </div>
    );
  }

  if (estado.etapa === 'email') {
    return (
      <form action={acao} className="form">
        {emailFixo ? (
          <>
            <p className="subtitulo">
              Vamos enviar um código de 6 números para <strong>{emailFixo}</strong>.
            </p>
            <input type="hidden" name="email" value={emailFixo} />
          </>
        ) : (
          <label>
            E-mail cadastrado
            <input name="email" type="email" autoComplete="email" defaultValue={estado.email} key={estado.email} required />
          </label>
        )}
        {estado.erro && <p className="erro" role="alert">{estado.erro}</p>}
        <button type="submit" name="acao" value="enviar" className="btn-secondary btn-largo" disabled={enviando}>
          {enviando ? 'Enviando…' : 'Enviar código'}
        </button>
      </form>
    );
  }

  const esgotado = estado.errosCodigo >= 3;
  return (
    <form action={acao} className="form">
      {emailFixo && <input type="hidden" name="contexto" value="cliente" />}
      <p className="sucesso" role="status">
        {estado.mensagem ?? 'Se o e-mail estiver cadastrado, você receberá um código em instantes.'}
      </p>
      <p className="nota-form">
        Enviado para <strong>{estado.email}</strong>. Confira também a caixa de spam. O código vale por 15 minutos.
      </p>
      <label>
        Código recebido
        <input
          name="codigo"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="\d{6}"
          maxLength={6}
          placeholder="000000"
          className="campo-codigo"
          required={!esgotado}
          disabled={esgotado}
        />
      </label>
      <label>
        Nova senha
        <input name="nova_senha" type="password" autoComplete="new-password" minLength={6} maxLength={72} required={!esgotado} disabled={esgotado} />
      </label>
      <label>
        Confirme a nova senha
        <input name="confirmacao" type="password" autoComplete="new-password" required={!esgotado} disabled={esgotado} />
      </label>
      {estado.erro && <p className="erro" role="alert">{estado.erro}</p>}
      <button type="submit" name="acao" value="redefinir" className="btn-secondary btn-largo" disabled={enviando || esgotado}>
        {enviando ? 'Salvando…' : 'Salvar nova senha'}
      </button>
      <div className="acoes-linha">
        <button type="submit" name="acao" value="reenviar" formNoValidate className="btn-link" disabled={enviando}>
          Reenviar código
        </button>
        {!emailFixo && (
          <button type="submit" name="acao" value="outro-email" formNoValidate className="btn-link" disabled={enviando}>
            Usar outro e-mail
          </button>
        )}
      </div>
    </form>
  );
}
