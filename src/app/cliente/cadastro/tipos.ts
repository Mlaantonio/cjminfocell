/** Cadastro como a API devolve em GET /cadastro (rota 2.4). */
export type Cadastro = {
  codigo: number;
  nome: string;
  apelido: string | null;
  tipodoc: 1 | 2 | null;
  ndoc: string | null;
  ndocB: string | null;
  telefone: string | null;
  email: string;
  endereco: string | null;
  numero: string | null;
  complemento: string | null;
  bairro: string | null;
  cidade: string | null;
  uf: string | null;
  cep: string | null;
  pais: string | null;
};

/** Campos editáveis (tudo menos "codigo"), como texto do formulário. */
export const CAMPOS = [
  'nome', 'apelido', 'tipodoc', 'ndoc', 'ndocB', 'telefone', 'email',
  'endereco', 'numero', 'complemento', 'bairro', 'cidade', 'uf', 'cep', 'pais',
] as const;
export type Campo = (typeof CAMPOS)[number];
export type Valores = Record<Campo, string>;

export type EstadoCadastro = {
  /** Valores salvos no sistema: base para saber o que mudou. */
  original: Valores;
  /** O que aparece no formulário (em caso de erro, o que o cliente digitou). */
  valores: Valores;
  mensagem?: string;
  erro?: string;
  /** Muda a cada gravação bem-sucedida para o formulário recarregar os valores. */
  versao: number;
};

export function paraValores(c: Cadastro): Valores {
  const v = {} as Valores;
  for (const campo of CAMPOS) v[campo] = c[campo] === null || c[campo] === undefined ? '' : String(c[campo]);
  return v;
}

export const UFS = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA',
  'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO',
];
