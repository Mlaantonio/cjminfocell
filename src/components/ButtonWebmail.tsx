import Image from 'next/image';

const URL_WEBMAIL = 'https://webmail-seguro.com.br/cjm.servicos.ws/';

/** Botão do webmail da equipe. É um link (não precisa de JavaScript) que abre em nova aba. */
export default function ButtonWebmail() {
  return (
    <a
      href={URL_WEBMAIL}
      target="_blank"
      rel="noopener noreferrer"
      className="button-webmail"
      aria-label="Acessar o webmail (abre em nova aba)"
    >
      {/* webmail.png tem 453x133: mantém a proporção */}
      <Image src="/webmail.png" alt="" width={150} height={44} />
    </a>
  );
}
