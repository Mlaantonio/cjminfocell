'use client';

import { useActionState, useState } from 'react';
import { mascaraCep, mascaraDocumento, mascaraTelefone, soDigitos } from '@/lib/mascaras';
import { gravarCadastro } from './actions';
import { UFS, type EstadoCadastro, type Valores } from './tipos';

/** Aplica a máscara enquanto o cliente digita (os campos não são controlados). */
const comMascara = (mascara: (v: string) => string) => (e: React.FormEvent<HTMLInputElement>) => {
  e.currentTarget.value = mascara(e.currentTarget.value);
};

export default function FormCadastro({ inicial }: { inicial: Valores }) {
  const [estado, acao, salvando] = useActionState<EstadoCadastro, FormData>(gravarCadastro, {
    original: inicial,
    valores: inicial,
    versao: 0,
  });
  const v = estado.valores;
  const [tipodoc, setTipodoc] = useState(v.tipodoc);
  const rotuloDoc = tipodoc === '2' ? 'CNPJ' : tipodoc === '1' ? 'CPF' : 'CPF ou CNPJ';
  const rotuloDocB = tipodoc === '2' ? 'Inscrição Estadual' : 'RG';

  return (
    // key: depois de salvar (ou de um erro), o formulário recarrega com os valores do estado
    <form action={acao} className="form form-cadastro" key={`${estado.versao}-${estado.erro ?? ''}`}>
      <fieldset>
        <legend>Dados pessoais</legend>
        <div className="grade-campos">
          <label className="col-2">
            Nome completo
            <input name="nome" defaultValue={v.nome} maxLength={50} autoComplete="name" required />
          </label>
          <label>
            <span>Apelido <span className="opcional">(opcional)</span></span>
            <input name="apelido" defaultValue={v.apelido} maxLength={14} autoComplete="nickname" />
          </label>
          <label>
            Tipo de documento
            <select name="tipodoc" defaultValue={v.tipodoc} onChange={(e) => setTipodoc(e.target.value)}>
              <option value="">Não informado</option>
              <option value="1">CPF (pessoa física)</option>
              <option value="2">CNPJ (empresa)</option>
            </select>
          </label>
          <label>
            {rotuloDoc}
            <input
              name="ndoc"
              key={tipodoc} // troca a máscara quando muda CPF/CNPJ
              defaultValue={mascaraDocumento(v.ndoc, tipodoc)}
              inputMode="numeric"
              onInput={comMascara((x) => mascaraDocumento(x, tipodoc))}
              placeholder={tipodoc ? undefined : 'Escolha o tipo ao lado'}
            />
          </label>
          <label>
            <span>{rotuloDocB} <span className="opcional">(opcional)</span></span>
            <input name="ndocB" defaultValue={v.ndocB} inputMode="numeric" maxLength={20} onInput={comMascara(soDigitos)} />
          </label>
        </div>
      </fieldset>

      <fieldset>
        <legend>Contato</legend>
        <div className="grade-campos">
          <label className="col-2">
            E-mail
            <input name="email" type="email" defaultValue={v.email} maxLength={100} autoComplete="email" required />
            <span className="dica">É o e-mail usado para entrar e para recuperar a senha.</span>
          </label>
          <label>
            Telefone / WhatsApp
            <input
              name="telefone"
              type="tel"
              defaultValue={mascaraTelefone(v.telefone)}
              autoComplete="tel"
              placeholder="(19) 90000-0000"
              onInput={comMascara(mascaraTelefone)}
            />
          </label>
        </div>
      </fieldset>

      <fieldset>
        <legend>Endereço</legend>
        <div className="grade-campos">
          <label>
            CEP
            <input
              name="cep"
              defaultValue={mascaraCep(v.cep)}
              inputMode="numeric"
              autoComplete="postal-code"
              placeholder="00000-000"
              onInput={comMascara(mascaraCep)}
            />
          </label>
          <label className="col-2">
            Endereço
            <input name="endereco" defaultValue={v.endereco} maxLength={50} autoComplete="address-line1" placeholder="Rua, avenida…" />
          </label>
          <label>
            Número
            <input name="numero" defaultValue={v.numero} maxLength={20} />
          </label>
          <label className="col-2">
            <span>Complemento <span className="opcional">(opcional)</span></span>
            <input name="complemento" defaultValue={v.complemento} maxLength={30} autoComplete="address-line2" />
          </label>
          <label>
            Bairro
            <input name="bairro" defaultValue={v.bairro} maxLength={30} />
          </label>
          <label>
            Cidade
            <input name="cidade" defaultValue={v.cidade} maxLength={30} autoComplete="address-level2" />
          </label>
          <label>
            UF
            <select name="uf" defaultValue={v.uf.toUpperCase()}>
              <option value="">—</option>
              {UFS.map((uf) => (
                <option key={uf} value={uf}>{uf}</option>
              ))}
            </select>
          </label>
          <label>
            País
            <input name="pais" defaultValue={v.pais || 'Brasil'} maxLength={12} autoComplete="country-name" />
          </label>
        </div>
      </fieldset>

      {estado.erro && <p className="erro" role="alert">{estado.erro}</p>}
      {estado.mensagem && <p className="sucesso" role="status">{estado.mensagem}</p>}

      <div className="acoes-form">
        <button type="submit" className="btn-secondary" disabled={salvando}>
          {salvando ? 'Salvando…' : 'Salvar alterações'}
        </button>
      </div>
    </form>
  );
}
