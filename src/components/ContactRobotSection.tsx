"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";

type ChannelKey = "idle" | "whatsapp" | "email" | "endereco";

interface ContactRobotSectionProps {
  WHATSAPP: string;
  TELEFONE_EXIBICAO: string;
  EMAIL: string;
}

const SCRAMBLE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*";

export default function ContactRobotSection({
  WHATSAPP,
  TELEFONE_EXIBICAO,
  EMAIL,
}: ContactRobotSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const scrambleTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [activeChannel, setActiveChannel] = useState<ChannelKey>("idle");
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });
  const [copied, setCopied] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [displayText, setDisplayText] = useState(
    "Passe o mouse em um canal para decodificar"
  );

  // Sintetizador de som eletrônico (Web Audio API - sem arquivos externos)
  const playTechSound = useCallback(
    (type: "hover" | "copy") => {
      if (!soundEnabled || typeof window === "undefined") return;
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) return;

        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioCtx();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === "suspended") {
          ctx.resume().catch(() => {});
        }

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const now = ctx.currentTime;

        if (type === "hover") {
          // Clique curto e agudo de interface
          osc.type = "sine";
          osc.frequency.setValueAtTime(680, now);
          osc.frequency.exponentialRampToValueAtTime(980, now + 0.045);
          gain.gain.setValueAtTime(0.035, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.06);
        } else {
          // Confirmação dupla de cópia
          osc.type = "triangle";
          osc.frequency.setValueAtTime(520, now);
          osc.frequency.setValueAtTime(880, now + 0.06);
          gain.gain.setValueAtTime(0.06, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.17);
        }
      } catch {
        // Ignora caso o navegador bloqueie autoplay de áudio
      }
    },
    [soundEnabled]
  );

  // Efeito de texto decodificando (Matrix / Scramble)
  const triggerScramble = useCallback((targetText: string) => {
    if (scrambleTimerRef.current) {
      clearInterval(scrambleTimerRef.current);
    }

    let iteration = 0;
    const step = Math.max(0.5, targetText.length / 26); // duração consistente

    scrambleTimerRef.current = setInterval(() => {
      const next = targetText
        .split("")
        .map((char, index) => {
          if (char === " " || char === "-" || char === "," || char === "'") {
            return char;
          }
          if (index < iteration) {
            return targetText[index];
          }
          return SCRAMBLE_CHARS[
            Math.floor(Math.random() * SCRAMBLE_CHARS.length)
          ];
        })
        .join("");

      setDisplayText(next);

      if (iteration >= targetText.length) {
        if (scrambleTimerRef.current) clearInterval(scrambleTimerRef.current);
        setDisplayText(targetText);
      }

      iteration += step;
    }, 28);
  }, []);

  useEffect(() => {
    return () => {
      if (scrambleTimerRef.current) clearInterval(scrambleTimerRef.current);
    };
  }, []);

  const channelConfig = {
    idle: {
      color: "#00e5ff",
      armRotate: 0,
      label: "SISTEMA PRONTO",
      value: "Passe o mouse em um canal para decodificar",
      actionText: "",
      href: "",
    },
    whatsapp: {
      color: "#22c55e",
      armRotate: -22,
      label: "CANAL: WHATSAPP / TEL",
      value: TELEFONE_EXIBICAO,
      actionText: "Abrir WhatsApp",
      href: `https://wa.me/${WHATSAPP}`,
    },
    email: {
      color: "#38bdf8",
      armRotate: -4,
      label: "CANAL: E-MAIL DIRETO",
      value: EMAIL,
      actionText: "Enviar E-mail",
      href: `mailto:${EMAIL}`,
    },
    endereco: {
      color: "#f59e0b",
      armRotate: 14,
      label: "CANAL: LOCALIZAÇÃO",
      value:
        "R. Caramurus, 200 - Jardim São Francisco, Santa Bárbara d'Oeste - SP",
      actionText: "Ver Mapa Abaixo",
      href: "#mapa-cjm",
    },
  };

  const activateChannel = (key: ChannelKey) => {
    if (key === activeChannel) return;
    setActiveChannel(key);
    if (key !== "idle") {
      playTechSound("hover");
    }
    triggerScramble(channelConfig[key].value);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width - 0.5;
    const relY = (e.clientY - rect.top) / rect.height - 0.5;

    setEyeOffset({
      x: Math.max(-7, Math.min(7, relX * 18)),
      y: Math.max(-5, Math.min(5, relY * 14)),
    });
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    playTechSound("copy");
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const current = channelConfig[activeChannel];

  return (
    <section
      id="contato"
      ref={sectionRef}
      className="contact-section"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => {
        setEyeOffset({ x: 0, y: 0 });
        setActiveChannel("idle");
        if (scrambleTimerRef.current) clearInterval(scrambleTimerRef.current);
        setDisplayText(channelConfig.idle.value);
      }}
    >
      <h2>Entre em Contato</h2>

      <div className="contact-info">
        <div className="robot-console-grid">
          {/* LADO ESQUERDO: ASSISTENTE ROBÓTICO SVG */}
          <div
            className="robot-stage"
            style={{ ["--accent" as string]: current.color }}
          >
            <svg
              viewBox="0 0 260 230"
              className="robot-svg"
              aria-label="Assistente robótico interativo"
            >
              {activeChannel !== "idle" && (
                <polygon
                  points="178,108 260,32 260,185"
                  fill={current.color}
                  opacity="0.14"
                  className="holo-beam"
                />
              )}

              <rect
                x="65"
                y="140"
                width="90"
                height="62"
                rx="14"
                fill="#2e2e2e"
                stroke="#525252"
                strokeWidth="2.5"
              />
              <rect
                x="85"
                y="158"
                width="50"
                height="24"
                rx="6"
                fill="#181818"
                stroke={current.color}
                strokeWidth="1.5"
              />
              <circle
                cx="99"
                cy="170"
                r="4"
                fill={current.color}
                className="led-pulse"
              />
              <rect
                x="110"
                y="168"
                width="18"
                height="4"
                rx="2"
                fill={current.color}
                opacity="0.7"
              />

              <rect x="102" y="122" width="16" height="20" rx="4" fill="#404040" />

              <g
                style={{
                  transform: `translate(${eyeOffset.x * 0.45}px, ${eyeOffset.y * 0.35}px)`,
                  transition: "transform 0.12s ease-out",
                }}
              >
                <line
                  x1="110"
                  y1="54"
                  x2="110"
                  y2="30"
                  stroke="#737373"
                  strokeWidth="3"
                />
                <circle
                  cx="110"
                  cy="26"
                  r="6"
                  fill={current.color}
                  className="led-pulse"
                />

                <rect
                  x="52"
                  y="54"
                  width="116"
                  height="72"
                  rx="22"
                  fill="#333333"
                  stroke="#666666"
                  strokeWidth="2.5"
                />
                <rect
                  x="68"
                  y="68"
                  width="84"
                  height="44"
                  rx="12"
                  fill="#121212"
                  stroke="#262626"
                  strokeWidth="2"
                />

                <g
                  style={{
                    transform: `translate(${eyeOffset.x}px, ${eyeOffset.y}px)`,
                    transition: "transform 0.08s ease-out",
                  }}
                >
                  <rect
                    x="82"
                    y="82"
                    width="18"
                    height="16"
                    rx="5"
                    fill={current.color}
                  />
                  <rect
                    x="120"
                    y="82"
                    width="18"
                    height="16"
                    rx="5"
                    fill={current.color}
                  />
                  <circle cx="88" cy="87" r="2.2" fill="#ffffff" opacity="0.85" />
                  <circle cx="126" cy="87" r="2.2" fill="#ffffff" opacity="0.85" />
                </g>
              </g>

              <g
                style={{
                  transformOrigin: "152px 158px",
                  transform: `rotate(${current.armRotate}deg)`,
                  transition: "transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)",
                }}
              >
                <circle
                  cx="152"
                  cy="158"
                  r="10"
                  fill="#404040"
                  stroke="#737373"
                  strokeWidth="2"
                />
                <rect
                  x="152"
                  y="148"
                  width="44"
                  height="14"
                  rx="7"
                  fill="#3a3a3a"
                  stroke="#666666"
                  strokeWidth="2"
                />
                <circle
                  cx="196"
                  cy="155"
                  r="8"
                  fill="#181818"
                  stroke={current.color}
                  strokeWidth="2"
                />
                <circle cx="196" cy="155" r="3.5" fill={current.color} />
              </g>
            </svg>
          </div>

          {/* LADO DIREITO: BOTÕES TÁTEIS + VISOR HOLOGRÁFICO */}
          <div className="robot-panel">
            <div className="robot-buttons-row">
              <div className="robot-buttons">
                <button
                  type="button"
                  className={`tech-btn ${activeChannel === "whatsapp" ? "active" : ""}`}
                  onMouseEnter={() => activateChannel("whatsapp")}
                  onFocus={() => activateChannel("whatsapp")}
                  onClick={() => handleCopy(TELEFONE_EXIBICAO)}
                >
                  <span className="status-led led-green" />
                  <span>WhatsApp / Tel</span>
                </button>

                <button
                  type="button"
                  className={`tech-btn ${activeChannel === "email" ? "active" : ""}`}
                  onMouseEnter={() => activateChannel("email")}
                  onFocus={() => activateChannel("email")}
                  onClick={() => handleCopy(EMAIL)}
                >
                  <span className="status-led led-blue" />
                  <span>E-mail</span>
                </button>

                <button
                  type="button"
                  className={`tech-btn ${activeChannel === "endereco" ? "active" : ""}`}
                  onMouseEnter={() => activateChannel("endereco")}
                  onFocus={() => activateChannel("endereco")}
                  onClick={() =>
                    handleCopy(
                      "R. Caramurus, 200 - Jardim São Francisco, Santa Bárbara d'Oeste - SP"
                    )
                  }
                >
                  <span className="status-led led-amber" />
                  <span>Endereço</span>
                </button>
              </div>

              {/* Botão de ligar/desligar som */}
              <button
                type="button"
                className="sound-toggle-btn"
                onClick={() => setSoundEnabled((prev) => !prev)}
                title={soundEnabled ? "Silenciar efeitos sonoros" : "Ativar efeitos sonoros"}
                aria-label={soundEnabled ? "Silenciar efeitos sonoros" : "Ativar efeitos sonoros"}
              >
                {soundEnabled ? "🔊" : "🔇"}
              </button>
            </div>

            {/* VISOR DE HOLOGRAMA */}
            <div
              className="holo-display"
              style={{
                borderColor: current.color,
                boxShadow: `0 0 24px ${current.color}28, inset 0 0 18px ${current.color}14`,
              }}
            >
              <div className="holo-scanline" />
              <span className="holo-label" style={{ color: current.color }}>
                ●{" "}
                {copied
                  ? "COPIADO PARA A ÁREA DE TRANSFERÊNCIA"
                  : current.label}
              </span>

              <p className="holo-value holo-mono">{displayText}</p>

              {activeChannel !== "idle" && (
                <div className="holo-actions">
                  <a
                    href={current.href}
                    target={activeChannel === "whatsapp" ? "_blank" : undefined}
                    rel={
                      activeChannel === "whatsapp"
                        ? "noopener noreferrer"
                        : undefined
                    }
                    className="holo-action-btn"
                    style={{
                      backgroundColor: current.color,
                      color: "#111111",
                    }}
                  >
                    {current.actionText}
                  </a>

                  {activeChannel === "whatsapp" && (
                    <a
                      href={`tel:+${WHATSAPP}`}
                      className="link-prata holo-secondary-link"
                    >
                      Ligar agora
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* MAPA */}
        <div id="mapa-cjm" className="map-container">
          <iframe
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d4603.457716136726!2d-47.39792322375402!3d-22.76782833292141!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x94c89d8d1fcea5bd%3A0x1f2bb969620f27c4!2sCJM%20Infocell!5e1!3m2!1spt-BR!2sbr!4v1784072276468!5m2!1spt-BR!2sbr"
            width="100%"
            height="450"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            title="Mapa de localização CJM Infocell"
          />
        </div>
      </div>
    </section>
  );
}