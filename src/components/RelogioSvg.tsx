'use client';

import { useSyncExternalStore } from 'react';

function assinar(avisar: () => void) {
  const id = setInterval(avisar, 1000);
  return () => clearInterval(id);
}

const horaAtual = () =>
  new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' });

/** Hora real (HH:MM) dentro de um <svg>, com os dois-pontos piscando. */
export default function RelogioSvg({ x, y, tamanho }: { x: number; y: number; tamanho: number }) {
  const hora = useSyncExternalStore(assinar, horaAtual, () => '--:--');
  const [hh, mm] = hora.split(':');

  return (
    <text x={x} y={y} fontSize={tamanho} className="fx-digitos" textAnchor="middle">
      {hh}
      <tspan className="fx-piscar">:</tspan>
      {mm}
    </text>
  );
}
