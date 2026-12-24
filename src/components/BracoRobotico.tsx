'use client';

import { useEffect, useState, type RefObject } from 'react';

/**
 * Braço robótico industrial montado no teto do painel de contato.
 * Lê a posição real de cada botão (elementos com data-canal) e calcula, por cinemática inversa
 * de 2 elos, os ângulos de ombro e cotovelo para a ferramenta parar logo acima do botão ativo.
 * A ferramenta fica sempre apontando para baixo e projeta um feixe na cor do canal.
 */

type Ponto = { x: number; y: number };
type Medidas = {
  largura: number;
  altura: number;
  topoTrilho: number;
  ombro: Ponto;
  alvos: Record<string, Ponto>; // topo-centro de cada botão
  elo: number; // comprimento de cada elo (ombro→cotovelo e cotovelo→punho)
};

const FERRAMENTA = 30; // do punho até a ponta
const FOLGA = 16; // da ponta até o topo do botão (onde aparece o feixe)

const graus = (rad: number) => (rad * 180) / Math.PI;
const normalizar = (g: number) => ((((g + 180) % 360) + 360) % 360) - 180;

function medir(painel: HTMLElement): Medidas | null {
  const p = painel.getBoundingClientRect();
  const area = painel.querySelector('.braco-area')?.getBoundingClientRect();
  const grupo = painel.querySelector('.robot-buttons')?.getBoundingClientRect();
  if (!area || !grupo || p.width === 0) return null;

  const ombro = { x: grupo.left - p.left + grupo.width / 2, y: area.top - p.top + 54 };
  const alvos: Record<string, Ponto> = {};
  painel.querySelectorAll<HTMLElement>('[data-canal]').forEach((b) => {
    const r = b.getBoundingClientRect();
    alvos[b.dataset.canal!] = { x: r.left - p.left + r.width / 2, y: r.top - p.top };
  });

  // Elos dimensionados para alcançar com folga o botão mais distante
  const distMax = Math.max(
    ...Object.values(alvos).map((a) => Math.hypot(a.x - ombro.x, a.y - FOLGA - FERRAMENTA - ombro.y)),
  );
  return {
    largura: p.width,
    altura: p.height,
    topoTrilho: area.top - p.top + 10,
    ombro,
    alvos,
    elo: distMax * 0.56,
  };
}

/** Ângulos (graus) de ombro, cotovelo e punho para levar o punho até `punho`, cotovelo sempre à direita. */
function cinematicaInversa(ombro: Ponto, punho: Ponto, elo: number) {
  const dx = punho.x - ombro.x;
  const dy = punho.y - ombro.y;
  const d = Math.min(Math.max(Math.hypot(dx, dy), 1), elo * 2 - 0.5);
  const base = Math.atan2(dy, dx);
  const abertura = Math.acos(Math.min(1, d / (2 * elo)));

  const candidatos = [base - abertura, base + abertura];
  const t1 = candidatos.reduce((a, b) => (ombro.x + elo * Math.cos(b) > ombro.x + elo * Math.cos(a) ? b : a));
  const cotovelo = { x: ombro.x + elo * Math.cos(t1), y: ombro.y + elo * Math.sin(t1) };
  const antebraco = Math.atan2(punho.y - cotovelo.y, punho.x - cotovelo.x);

  return {
    ombro: graus(t1),
    cotovelo: normalizar(graus(antebraco - t1)),
    punho: normalizar(90 - graus(antebraco)), // ferramenta na vertical, apontando para baixo
  };
}

export default function BracoRobotico({
  painelRef,
  canal,
  cor,
}: {
  painelRef: RefObject<HTMLElement | null>;
  canal: string;
  cor: string;
}) {
  const [m, setM] = useState<Medidas | null>(null);

  useEffect(() => {
    const painel = painelRef.current;
    if (!painel) return;
    const atualizar = () => setM(medir(painel));
    const observador = new ResizeObserver(atualizar); // dispara também na primeira observação
    observador.observe(painel);
    const grupo = painel.querySelector('.robot-buttons');
    if (grupo) observador.observe(grupo);
    window.addEventListener('resize', atualizar);
    return () => {
      observador.disconnect();
      window.removeEventListener('resize', atualizar);
    };
  }, [painelRef]);

  if (!m) return null;

  const alvo = m.alvos[canal];
  const punho = alvo
    ? { x: alvo.x, y: alvo.y - FOLGA - FERRAMENTA }
    : { x: m.ombro.x + m.elo * 0.6, y: m.ombro.y + m.elo }; // descanso: dobrado abaixo do trilho, longe dos botões
  const a = cinematicaInversa(m.ombro, punho, m.elo);
  const ativo = Boolean(alvo);

  return (
    <svg
      className="braco-svg"
      width={m.largura}
      height={m.altura}
      viewBox={`0 0 ${m.largura} ${m.altura}`}
      aria-hidden="true"
      style={{ ['--cor' as string]: cor }}
    >
      <defs>
        <linearGradient id="braco-aco" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#eef3f7" />
          <stop offset="0.45" stopColor="#a9b6c2" />
          <stop offset="1" stopColor="#5b6977" />
        </linearGradient>
        <linearGradient id="braco-carcaca" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a4654" />
          <stop offset="1" stopColor="#1c242d" />
        </linearGradient>
        <pattern id="braco-listras" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="6" height="12" fill="rgba(143, 233, 255, 0.35)" />
        </pattern>
      </defs>

      {/* Trilho do teto e suporte */}
      <rect x="16" y={m.topoTrilho} width={m.largura - 32} height="12" rx="3" className="braco-trilho" />
      <rect x="16" y={m.topoTrilho} width={m.largura - 32} height="12" rx="3" fill="url(#braco-listras)" />
      <path
        d={`M ${m.ombro.x - 38} ${m.topoTrilho + 6} h 76 l -12 ${m.ombro.y - m.topoTrilho - 14} h -52 Z`}
        fill="url(#braco-carcaca)"
        stroke="#4d5b69"
        strokeWidth="1.5"
      />
      {[-26, 26].map((dx) => (
        <circle key={dx} cx={m.ombro.x + dx} cy={m.topoTrilho + 14} r="3" fill="#8fa0b0" />
      ))}

      {/* Feixe da ferramenta até o botão (aparece quando o braço chega) */}
      {ativo && (
        <g key={canal} className="braco-feixe">
          <path
            d={`M ${alvo.x - 3} ${alvo.y - FOLGA} L ${alvo.x + 3} ${alvo.y - FOLGA} L ${alvo.x + 16} ${alvo.y + 2} L ${alvo.x - 16} ${alvo.y + 2} Z`}
            fill={cor}
            opacity="0.35"
          />
          <ellipse cx={alvo.x} cy={alvo.y + 1} rx="20" ry="4" fill={cor} opacity="0.6" />
        </g>
      )}

      {/* Braço articulado: cada junta gira em torno da sua origem local */}
      <g transform={`translate(${m.ombro.x} ${m.ombro.y})`}>
        <g className={ativo ? undefined : 'braco-ocioso'}>
          <g className="braco-junta braco-j1" style={{ transform: `rotate(${a.ombro}deg)` }}>
            <rect x="-15" y="-14" width={m.elo + 30} height="28" rx="14" fill="url(#braco-aco)" stroke="#2b3440" strokeWidth="2" />
            <line x1="16" y1="0" x2={m.elo - 16} y2="0" stroke={cor} strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
            <path d={`M 8 -18 Q ${m.elo / 2} -30 ${m.elo - 6} -16`} className="braco-cabo" />

            <g transform={`translate(${m.elo} 0)`}>
              <g className="braco-junta braco-j2" style={{ transform: `rotate(${a.cotovelo}deg)` }}>
                <rect x="-12" y="-11" width={m.elo + 24} height="22" rx="11" fill="url(#braco-aco)" stroke="#2b3440" strokeWidth="2" />
                <line x1="14" y1="0" x2={m.elo - 12} y2="0" stroke={cor} strokeWidth="2" strokeLinecap="round" opacity="0.6" />

                <g transform={`translate(${m.elo} 0)`}>
                  <g className="braco-junta braco-j3" style={{ transform: `rotate(${a.punho}deg)` }}>
                    {/* Ferramenta (ponteira) */}
                    <rect x="4" y="-9" width="14" height="18" rx="3" fill="url(#braco-carcaca)" stroke="#4d5b69" strokeWidth="1.5" />
                    <rect x="18" y="-4.5" width={FERRAMENTA - 20} height="9" rx="2" fill="url(#braco-aco)" stroke="#2b3440" strokeWidth="1.5" />
                    <circle cx={FERRAMENTA} cy="0" r="4" fill={cor} className="braco-ponta" />
                  </g>
                  <circle r="11" fill="url(#braco-carcaca)" stroke="#6b7a89" strokeWidth="2" />
                  <circle r="3.5" fill="#8fa0b0" />
                </g>
              </g>
              <circle r="17" fill="url(#braco-carcaca)" stroke="#6b7a89" strokeWidth="2" />
              <circle r="6" fill={cor} className="led-pulse" />
            </g>
          </g>
          {/* Motor do ombro */}
          <circle r="25" fill="url(#braco-carcaca)" stroke="#6b7a89" strokeWidth="2.5" />
          <circle r="16" fill="none" stroke={cor} strokeWidth="2" opacity="0.8" />
          <circle r="5" fill="#8fa0b0" />
        </g>
      </g>
    </svg>
  );
}
