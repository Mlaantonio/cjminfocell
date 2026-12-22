'use client';

import { useEffect, useState } from 'react';

const CARACTERES = '0123456789abcdefABCDEF{}()[]<>=+-*/;:#$&_.';
const MAX_LINHAS = 7;
const TAMANHO_FONTE = 7;
const LARGURA_CARACTERE = TAMANHO_FONTE * 0.6; // fonte monoespaçada
const X_INICIAL = 16;

const sortear = () => CARACTERES[Math.floor(Math.random() * CARACTERES.length)];
const tamanhoLinha = () => 6 + Math.floor(Math.random() * 11); // 6 a 16 caracteres

function linhaAleatoria(tamanho: number) {
  let s = '';
  for (let i = 0; i < tamanho; i++) s += i > 1 && Math.random() < 0.15 ? ' ' : sortear();
  return s;
}

type Estado = { linhas: string[]; alvo: number };

/** Terminal do notebook: digita caracteres aleatórios, quebra a linha e rola, como um log rodando. */
export default function NotebookCodigo() {
  const [estado, setEstado] = useState<Estado>({ linhas: [''], alvo: 12 });

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const linhas = Array.from({ length: MAX_LINHAS }, () => linhaAleatoria(tamanhoLinha()));
      const id = setTimeout(() => setEstado({ linhas, alvo: 0 }), 0);
      return () => clearTimeout(id);
    }

    const id = setInterval(() => {
      setEstado(({ linhas, alvo }) => {
        const atual = linhas[linhas.length - 1];
        if (atual.length < alvo) {
          const c = atual.length > 1 && Math.random() < 0.15 ? ' ' : sortear();
          return { linhas: [...linhas.slice(0, -1), atual + c], alvo };
        }
        const novas = [...linhas, ''];
        return { linhas: novas.slice(-MAX_LINHAS), alvo: tamanhoLinha() };
      });
    }, 85);
    return () => clearInterval(id);
  }, []);

  const { linhas } = estado;
  const ultima = linhas.length - 1;

  return (
    <>
      {linhas.map((linha, i) => (
        <text key={i} x={X_INICIAL} y={16 + i * 11} fontSize={TAMANHO_FONTE} className="fx-terminal" xmlSpace="preserve">
          {linha}
        </text>
      ))}
      <rect
        x={X_INICIAL + linhas[ultima].length * LARGURA_CARACTERE + 0.5}
        y={16 + ultima * 11 - TAMANHO_FONTE + 1}
        width={LARGURA_CARACTERE}
        height={TAMANHO_FONTE}
        className="fx-cursor"
      />
    </>
  );
}
