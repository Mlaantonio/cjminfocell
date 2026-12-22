import NotebookCodigo from './NotebookCodigo';
import RelogioSvg from './RelogioSvg';

/**
 * Fundo animado da home: a imagem /fundo.png com efeitos de "equipamento em processamento".
 *
 * Todas as camadas usam o mesmo enquadramento da imagem (cover + centralizado):
 * - as máscaras (public/efeitos/*.png, geradas por scripts/gerar-mascaras-fundo.py) usam mask-size: cover;
 * - o SVG usa viewBox 1408x768 (tamanho da imagem) com preserveAspectRatio="xMidYMid slice".
 * Assim, as coordenadas abaixo são pixels de fundo.png e os efeitos ficam alinhados em qualquer tela.
 */

// Pontas das trilhas (círculos claros da imagem)
const PONTOS: [number, number, number][] = [
  [60, 381, 5], [122, 338, 4], [156, 349, 4], [157, 371, 5], [132, 401, 4], [106, 398, 4], [281, 384, 5],
  [306, 411, 4], [333, 368, 4], [343, 462, 4], [376, 462, 4], [622, 223, 3], [708, 336, 4], [732, 321, 5],
  [783, 315, 4], [812, 333, 5], [819, 287, 5], [784, 384, 4], [795, 420, 5], [815, 420, 4], [922, 230, 5],
  [1026, 275, 5], [1208, 360, 4], [1280, 235, 4], [1280, 378, 4], [1275, 416, 5], [1305, 403, 4],
  [1350, 388, 5], [1270, 468, 4],
];

// Pulsos que percorrem as trilhas: faixa vertical (top/altura em %), duração e atraso (s), sentido
const PULSOS = [
  { top: 26, altura: 22, dur: 4.5, atraso: 0, volta: false },
  { top: 38, altura: 18, dur: 3.4, atraso: -1.6, volta: false },
  { top: 46, altura: 20, dur: 5.5, atraso: -3.1, volta: true },
  { top: 52, altura: 14, dur: 3, atraso: -0.8, volta: false },
  { top: 31, altura: 16, dur: 6, atraso: -4.4, volta: true },
  { top: 42, altura: 12, dur: 2.6, atraso: -2.2, volta: false },
  { top: 55, altura: 10, dur: 4, atraso: -1.1, volta: true },
];

// Telas inclinadas: matriz que leva um retângulo local (largura x altura) para a posição na imagem
// Osciloscópio: cantos medidos na imagem TL(956,351) TR(1030,385) BL(953,411) BR(1026,449)
const OSCILOSCOPIO = 'matrix(0.74 0.34 -0.03 0.62 956 351)'; // local 100 x 100
const CELULAR = 'matrix(1.283 0.683 -1.25 0.75 885 462)'; // local 60 x 100
const NOTEBOOK = 'matrix(1.17 -0.6 0.23 1.15 405 410)'; // local 100 x 100
const MULTIMETROS = [
  'matrix(0.35 0.2 -0.3 0.22 615 601)', // local 100 x 50
  'matrix(0.36 0.17 -0.26 0.18 993 589)',
  'matrix(0.36 0.22 -0.36 0.24 1320 610)',
];

// Onda quadrada (clock) com período 20, desenhada com folga para rolar sem emenda
const CLOCK = 'M-40 70' + ' h10 V30 h10 V70'.repeat(10);

export default function HeroFundo() {
  return (
    <div className="hero-fundo" aria-hidden="true">
      <div className="fx-imagem" />
      <div className="fx-veu" />

      <div className="fx-mascara fx-hexagonos" />

      <div className="fx-trilhas-halo">
        <div className="fx-mascara fx-trilhas">
          {PULSOS.map((p, i) => (
            <span
              key={i}
              className={`fx-pulso${p.volta ? ' fx-pulso-volta' : ''}`}
              style={{ top: `${p.top}%`, height: `${p.altura}%`, animationDuration: `${p.dur}s`, animationDelay: `${p.atraso}s` }}
            >
              <i />
            </span>
          ))}
        </div>
      </div>

      <svg className="fx-svg" viewBox="0 0 1408 768" preserveAspectRatio="xMidYMid slice">
        <defs>
          <filter id="fx-brilho" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2.2" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="fx-halo" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="9" />
          </filter>
          <clipPath id="fx-tela-100">
            <rect width="100" height="100" />
          </clipPath>
        </defs>

        {/* Pontas das trilhas piscando */}
        <g filter="url(#fx-brilho)">
          {PONTOS.map(([x, y, r], i) => (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={r}
              className="fx-ponto"
              style={{ animationDelay: `${((i * 0.73) % 3.4).toFixed(2)}s`, animationDuration: `${2.4 + (i % 4) * 0.6}s` }}
            />
          ))}
        </g>

        {/* Luz do microscópio e chip da placa-mãe "trabalhando" */}
        <circle cx="377" cy="372" r="16" className="fx-halo-luz" filter="url(#fx-halo)" />
        <ellipse cx="1160" cy="548" rx="34" ry="18" className="fx-halo-chip" filter="url(#fx-halo)" />

        {/* Osciloscópio: pulso de clock rolando */}
        <g transform={OSCILOSCOPIO}>
          <g clipPath="url(#fx-tela-100)">
            <rect width="100" height="100" className="fx-tela-escura" />
            <path d="M0 50 H100 M50 0 V100" className="fx-grade" />
            <path d={CLOCK} className="fx-clock" filter="url(#fx-brilho)" />
            <rect x="-30" width="30" height="100" className="fx-varredura" />
          </g>
        </g>

        {/* Celular: tela ligando, hora real, ícones e barra de diagnóstico */}
        <g transform={CELULAR}>
          <rect width="60" height="100" rx="3" className="fx-celular-tela" />
          <RelogioSvg x={30} y={22} tamanho={13} />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect
              key={i}
              x={9 + (i % 3) * 15}
              y={34 + Math.floor(i / 3) * 15}
              width="11"
              height="11"
              rx="2.5"
              className="fx-icone"
              style={{ animationDelay: `${i * 0.35}s` }}
            />
          ))}
          <rect x="8" y="78" width="44" height="5" rx="2.5" className="fx-barra-fundo" />
          <rect x="8" y="78" width="44" height="5" rx="2.5" className="fx-barra" />
          <rect width="60" height="6" className="fx-scan" />
        </g>

        {/* Notebook: terminal digitando caracteres aleatórios */}
        <g transform={NOTEBOOK}>
          <rect width="100" height="100" className="fx-notebook-tela" />
          <NotebookCodigo />
        </g>

        {/* Multímetros: temperatura e leituras */}
        <g transform={MULTIMETROS[0]}>
          <rect width="100" height="50" rx="4" className="fx-display" />
          <text x="50" y="36" fontSize="30" className="fx-digitos fx-leitura" textAnchor="middle">42°C</text>
        </g>
        <g transform={MULTIMETROS[1]}>
          <rect width="100" height="50" rx="4" className="fx-display" style={{ animationDelay: '0.7s' }} />
          <text x="50" y="36" fontSize="30" className="fx-digitos fx-leitura" textAnchor="middle">3.30V</text>
        </g>
        <g transform={MULTIMETROS[2]}>
          <rect width="100" height="50" rx="4" className="fx-display" style={{ animationDelay: '1.4s' }} />
          <text x="50" y="36" fontSize="30" className="fx-digitos fx-piscar-lento" textAnchor="middle">5.00A</text>
        </g>
      </svg>
    </div>
  );
}
