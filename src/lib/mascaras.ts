/** Máscaras de exibição. A API aceita os valores com ou sem máscara e grava só os dígitos. */
export const soDigitos = (v: string | null | undefined) => (v ?? '').replace(/\D/g, '');

function aplicar(digitos: string, padrao: string) {
  let i = 0;
  let saida = '';
  for (const c of padrao) {
    if (i >= digitos.length) break;
    saida += c === '#' ? digitos[i++] : c;
  }
  return saida;
}

export const mascaraCpf = (v: string) => aplicar(soDigitos(v).slice(0, 11), '###.###.###-##');
export const mascaraCnpj = (v: string) => aplicar(soDigitos(v).slice(0, 14), '##.###.###/####-##');
export const mascaraCep = (v: string) => aplicar(soDigitos(v).slice(0, 8), '#####-###');

export function mascaraTelefone(v: string) {
  const d = soDigitos(v).slice(0, 11);
  return aplicar(d, d.length > 10 ? '(##) #####-####' : '(##) ####-####');
}

export function mascaraDocumento(v: string, tipodoc: string) {
  if (tipodoc === '1') return mascaraCpf(v);
  if (tipodoc === '2') return mascaraCnpj(v);
  return soDigitos(v);
}
