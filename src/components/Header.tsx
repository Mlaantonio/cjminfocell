import Image from 'next/image';
import Link from 'next/link';

export default function Header() {
  return (
    <header className="navbar">
      <Link href="/" className="logo-container" aria-label="CJM Infocell - página inicial">
        <span className="logo-marca">
          <Image src="/logo.png" alt="CJM Infocell Logo" className="logo" width={155} height={85} priority />
          {/* "INFOCELL" em vermelho piscando, exatamente sobre a palavra da logo (coordenadas em pixels de logo.png) */}
          <svg className="logo-infocell" viewBox="0 0 155 85" aria-hidden="true">
            <text x="36" y="65.6" fontSize="8.4" textLength="37.5" lengthAdjust="spacingAndGlyphs">
              INFOCELL
            </text>
          </svg>
        </span>
      </Link>
      <nav className="nav-links">
        <Link href="/#home">Home</Link>
        <Link href="/#servicos">Serviços</Link>
        <Link href="/#quem-somos">Quem Somos</Link>
        <Link href="/#contato">Contato</Link>
        <Link href="/cliente" className="nav-destaque">Área do Cliente</Link>
      </nav>
    </header>
  );
}
