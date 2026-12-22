import { camposVisiveis, rotulo, valor } from '@/lib/formatar';

/** Mostra os campos de um registro da API como lista "rótulo: valor". */
export default function TabelaDados({ dados }: { dados: Record<string, unknown> }) {
  const campos = camposVisiveis(dados);
  if (campos.length === 0) return <p className="vazio">Nenhuma informação disponível.</p>;

  return (
    <dl className="tabela-dados">
      {campos.map(([chave, v]) => (
        <div key={chave}>
          <dt>{rotulo(chave)}</dt>
          <dd>{valor(v)}</dd>
        </div>
      ))}
    </dl>
  );
}
