'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

const LINKS = [
  { href: '/#home', texto: 'Home' },
  { href: '/#servicos', texto: 'Serviços' },
  { href: '/#quem-somos', texto: 'Quem Somos' },
  { href: '/#contato', texto: 'Contato' },
];

/**
 * Menu do topo. Em telas grandes os links ficam em linha; até 768px vira um menu hambúrguer
 * que abre um painel abaixo do cabeçalho. Fecha ao escolher um link, com Esc ou tocando fora.
 */
export default function MenuPrincipal() {
  const [aberto, setAberto] = useState(false);
  const fechar = () => setAberto(false);

  useEffect(() => {
    if (!aberto) return;
    const aoTeclar = (e: KeyboardEvent) => e.key === 'Escape' && setAberto(false);
    const aoRedimensionar = () => window.innerWidth > 768 && setAberto(false);
    document.addEventListener('keydown', aoTeclar);
    window.addEventListener('resize', aoRedimensionar);
    document.body.classList.add('menu-aberto'); // trava a rolagem da página por trás
    return () => {
      document.removeEventListener('keydown', aoTeclar);
      window.removeEventListener('resize', aoRedimensionar);
      document.body.classList.remove('menu-aberto');
    };
  }, [aberto]);

  return (
    <>
      <button
        type="button"
        className={`btn-hamburguer${aberto ? ' aberto' : ''}`}
        aria-label={aberto ? 'Fechar menu' : 'Abrir menu'}
        aria-expanded={aberto}
        aria-controls="menu-principal"
        onClick={() => setAberto((v) => !v)}
      >
        <span />
        <span />
        <span />
      </button>

      <nav id="menu-principal" className={`nav-links${aberto ? ' aberto' : ''}`} aria-label="Menu principal">
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} onClick={fechar}>
            {l.texto}
          </Link>
        ))}
        <Link href="/cliente" className="nav-destaque" onClick={fechar}>
          Área do Cliente
        </Link>
      </nav>

      {aberto && <div className="menu-fundo" onClick={fechar} aria-hidden="true" />}
    </>
  );
}
