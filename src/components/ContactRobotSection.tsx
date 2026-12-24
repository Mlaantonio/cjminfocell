"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import BracoRobotico from "./BracoRobotico";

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
  const painelRef = useRef<HTMLDivElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const scrambleTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [activeChannel, setActiveChannel] = useState<ChannelKey>("idle");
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
      label: "SISTEMA PRONTO",
      value: "Passe o mouse em um canal para decodificar",
      actionText: "",
      href: "",
    },
    whatsapp: {
      color: "#22c55e",
      label: "CANAL: WHATSAPP / TEL",
      value: TELEFONE_EXIBICAO,
      actionText: "Abrir WhatsApp",
      href: `https://wa.me/${WHATSAPP}`,
    },
    email: {
      color: "#38bdf8",
      label: "CANAL: E-MAIL DIRETO",
      value: EMAIL,
      actionText: "Enviar E-mail",
      href: `mailto:${EMAIL}`,
    },
    endereco: {
      color: "#f59e0b",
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
      className="contact-section"
      onMouseLeave={() => {
        setActiveChannel("idle");
        if (scrambleTimerRef.current) clearInterval(scrambleTimerRef.current);
        setDisplayText(channelConfig.idle.value);
      }}
    >
      <h2>Entre em Contato</h2>

      <div className="contact-info">
        <div className="robot-console-grid" ref={painelRef}>
          {/* ÁREA DO BRAÇO ROBÓTICO (montado no trilho do teto, acima dos botões) */}
          <div className="braco-area">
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

          {/* BOTÕES TÁTEIS + VISOR HOLOGRÁFICO */}
          <div className="robot-panel">
            <div className="robot-buttons-row">
              <div className="robot-buttons">
                <button
                  type="button"
                  data-canal="whatsapp"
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
                  data-canal="email"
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
                  data-canal="endereco"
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

          <BracoRobotico painelRef={painelRef} canal={activeChannel} cor={current.color} />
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