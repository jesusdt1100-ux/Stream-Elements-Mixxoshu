@import url('https://fonts.googleapis.com/css2?family=Inter:wght@500;600;700;800&family=Racing+Sans+One&display=swap');

@property --border-angle {
    syntax: '<angle>';
    initial-value: 0deg;
    inherits: false;
}

body, html {
    margin: 0;
    padding: 0;
    width: 1920px;
    height: 1080px;
    overflow: hidden;
    background: transparent;
    font-family: 'Inter', sans-serif;
}

#layout-scene {
    position: relative;
    width: 1920px;
    height: 1080px;
    overflow: hidden;
}

#bg-cutout {
    position: absolute;
    inset: 0;
    width: 1920px;
    height: 1080px;
    z-index: 1;
    pointer-events: none;
}

/* =========================================================
   ZIGZAGS REDONDEADOS QUE SE EXPANDEN EN Y + CAMBIO CON !LURK
   ========================================================= */
#zigzag-layer {
    color: rgba(118, 255, 3, 0.14);
    transform-origin: 960px 540px;
    animation: zigzagExpandY 5.5s ease-in-out infinite alternate;
    transition: color 1.1s ease, filter 1.1s ease;
}

@keyframes zigzagExpandY {
    0%   { transform: scaleY(0.86) translateY(-12px); }
    50%  { transform: scaleY(1.22) translateY(0px); }
    100% { transform: scaleY(0.92) translateY(12px); }
}

#zigzag-layer.lurk-violet {
    color: rgba(196, 160, 255, 0.36);
    filter: drop-shadow(0 0 12px rgba(179, 136, 255, 0.55));
}

#zigzag-layer.lurk-cyan {
    color: rgba(64, 238, 255, 0.36);
    filter: drop-shadow(0 0 12px rgba(0, 229, 255, 0.55));
}

#zigzag-layer.lurk-magenta {
    color: rgba(255, 102, 158, 0.36);
    filter: drop-shadow(0 0 12px rgba(255, 64, 129, 0.55));
}

#zigzag-layer.lurk-gold {
    color: rgba(255, 224, 102, 0.36);
    filter: drop-shadow(0 0 12px rgba(255, 215, 64, 0.55));
}

/* =========================================================
   MARCO NEÓN UNIFICADO (GAMEPLAY, CÁMARA Y CHAT)
   ========================================================= */
.neon-frame {
    position: absolute;
    box-sizing: border-box;
    border: 3px solid #76ff03;
    border-radius: 14px;
    box-shadow:
        0 0 14px rgba(118, 255, 3, 0.75),
        0 0 32px rgba(118, 255, 3, 0.35),
        inset 0 0 12px rgba(118, 255, 3, 0.3);
    z-index: 10;
    pointer-events: none;
}

.neon-frame::before {
    content: "";
    position: absolute;
    inset: -4px;
    border-radius: 16px;
    padding: 4px;
    background: conic-gradient(
        from var(--border-angle),
        transparent 0%,
        transparent 74%,
        rgba(118, 255, 3, 0.7) 83%,
        #ccff90 90%,
        #ffffff 95%,
        #ccff90 98%,
        transparent 100%
    );
    -webkit-mask:
        linear-gradient(#fff 0 0) content-box,
        linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
    mask-composite: exclude;
    animation: spinNeonBorder 3.6s linear infinite;
    z-index: 15;
    pointer-events: none;
}

.neon-frame::after {
    content: "";
    position: absolute;
    inset: -6px;
    border-radius: 18px;
    padding: 6px;
    background: conic-gradient(
        from var(--border-angle),
        transparent 0%,
        transparent 76%,
        rgba(118, 255, 3, 0.65) 86%,
        rgba(255, 255, 255, 0.9) 95%,
        transparent 100%
    );
    -webkit-mask:
        linear-gradient(#fff 0 0) content-box,
        linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
    mask-composite: exclude;
    filter: blur(7px);
    animation: spinNeonBorder 3.6s linear infinite;
    z-index: 14;
    pointer-events: none;
}

@keyframes spinNeonBorder {
    0%   { --border-angle: 0deg; }
    100% { --border-angle: 360deg; }
}

/* =========================================================
   PROPORCIONES DE PANTALLA, CÁMARA Y CHAT
   ========================================================= */
#gameplay-frame {
    left: 45px;
    top: 145px;
    width: 1340px;
    height: 754px; /* 16:9 exacto */
}

#camera-frame {
    left: 1430px;
    top: 35px;
    width: 450px;
    height: 253px; /* 16:9 exacto */
}

#chat-frame {
    left: 1430px;
    top: 320px;
    width: 450px;
    height: 725px;
    background: rgba(12, 15, 19, 0.9);
    backdrop-filter: blur(8px);
}

/* =========================================================
   EMOTE STREAK SUPERIOR (SOLO SI > 2 EN MENSAJES DISTINTOS)
   ========================================================= */
#emote-streak-bar {
    position: absolute;
    top: 14px;
    left: 50%;
    transform: translateX(-50%) scale(1);
    z-index: 25;
    display: inline-flex;
    align-items: center;
    gap: 10px;
    background: rgba(16, 22, 18, 0.96);
    border: 2px solid #76ff03;
    border-radius: 999px;
    padding: 6px 18px;
    box-shadow:
        0 4px 14px rgba(0, 0, 0, 0.65),
        0 0 12px rgba(118, 255, 3, 0.45);
    transition: opacity 0.25s ease, transform 0.25s cubic-bezier(0.18, 0.89, 0.32, 1.28);
}

#emote-streak-bar.hidden {
    opacity: 0;
    transform: translateX(-50%) translateY(-16px) scale(0.85);
    pointer-events: none;
}

#emote-streak-bar.pulse {
    animation: streakPop 0.32s cubic-bezier(0.18, 0.89, 0.32, 1.35);
}

@keyframes streakPop {
    0%   { transform: translateX(-50%) scale(0.9); }
    50%  { transform: translateX(-50%) scale(1.16); }
    100% { transform: translateX(-50%) scale(1); }
}

#streak-emote-img {
    width: 30px;
    height: 30px;
    object-fit: contain;
}

.streak-label {
    font-family: 'Racing Sans One', cursive;
    font-size: 16px;
    letter-spacing: 1.5px;
    color: #ccff90;
}

#streak-count {
    font-family: 'Racing Sans One', cursive;
    font-size: 22px;
    color: #76ff03;
    text-shadow: 0 0 8px rgba(118, 255, 3, 0.7);
}

/* =========================================================
   VIEWPORT Y BURBUJAS DE CHAT (FORMATO LIMPIO + MODO PARTY)
   ========================================================= */
#chat-viewport {
    position: relative;
    width: 100%;
    height: 100%;
    border-radius: 11px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    box-sizing: border-box;
    padding: 18px 18px;
}

#chat-messages {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 14px;
}

.chat-bubble-wrapper {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    width: 100%;
    animation: bubblePopIn 0.26s cubic-bezier(0.18, 0.89, 0.32, 1.25) forwards;
}

@keyframes bubblePopIn {
    0%   { opacity: 0; transform: translateY(14px) scale(0.96); }
    100% { opacity: 1; transform: translateY(0) scale(1); }
}

.chat-tag-pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: var(--tag-bg, #5eead4);
    color: #090c10;
    font-weight: 800;
    font-size: 13px;
    padding: 4px 12px 4px 9px;
    border-radius: 8px 8px 8px 0;
    position: relative;
    z-index: 2;
    margin-bottom: -1px;
    letter-spacing: 0.2px;
}

.badge-icon {
    width: 13px;
    height: 13px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
}

.badge-role-label {
    font-size: 9px;
    font-weight: 800;
    text-transform: uppercase;
    background: rgba(0, 0, 0, 0.18);
    padding: 1px 5px;
    border-radius: 4px;
    letter-spacing: 0.4px;
}

.chat-bubble-body {
    width: 100%;
    box-sizing: border-box;
    background: rgba(18, 22, 29, 0.94);
    border: 1.5px solid var(--tag-border, rgba(94, 234, 212, 0.55));
    border-radius: 0 12px 12px 12px;
    padding: 10px 14px 10px 16px;
    position: relative;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.45);
}

.chat-bubble-body::before {
    content: "";
    position: absolute;
    left: 6px;
    top: 8px;
    bottom: 8px;
    width: 3px;
    border-radius: 3px;
    background: var(--tag-bg, #5eead4);
}

.chat-bubble-text {
    color: #f8fafc;
    font-size: 14.5px;
    font-weight: 500;
    line-height: 1.45;
    word-wrap: break-word;
    padding-left: 4px;
}

/* Imágenes de emotes dentro del chat */
.chat-emote {
    height: 26px;
    width: auto;
    vertical-align: middle;
    margin: -4px 2px;
    display: inline-block;
}

/* Cuando el mensaje es solo emotes, se ven un poco más grandes */
.chat-bubble-text.emote-only .chat-emote {
    height: 36px;
    margin: 0 3px;
}

/* MODO PARTY EXCLUSIVO PARA !LURK (Mantiene formato normal de burbuja) */
.chat-bubble-wrapper.lurk-party {
    animation:
        bubblePopIn 0.26s cubic-bezier(0.18, 0.89, 0.32, 1.25) forwards,
        lurkPartyHue 2.2s linear infinite,
        lurkPartyBounce 0.7s ease-in-out infinite alternate;
}

@keyframes lurkPartyHue {
    0%   { filter: hue-rotate(0deg) saturate(1.35); }
    100% { filter: hue-rotate(360deg) saturate(1.35); }
}

@keyframes lurkPartyBounce {
    0%   { transform: translateY(0px); }
    100% { transform: translateY(-3px); }
}

/* Píldora centrada para eventos (Follow, Sub, Bits/Tips) */
.chat-event-pill {
    align-self: center;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background: rgba(16, 20, 28, 0.95);
    border: 1.5px solid var(--event-color, #38bdf8);
    border-radius: 999px;
    padding: 7px 18px;
    font-size: 13.5px;
    font-weight: 600;
    color: #f8fafc;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.45);
    animation: bubblePopIn 0.26s cubic-bezier(0.18, 0.89, 0.32, 1.25) forwards;
}

.chat-event-user {
    color: var(--event-color, #38bdf8);
    font-weight: 800;
}

/* =========================================================
   BURBUJA NEÓN FLOTANTE DE REDES SOCIALES (Abajo a la izquierda)
   ========================================================= */
#social-bubble {
    position: absolute;
    left: 45px;
    bottom: 38px;
    display: inline-flex;
    align-items: center;
    gap: 14px;
    padding: 11px 22px;
    background: rgba(13, 17, 15, 0.92);
    backdrop-filter: blur(8px);
    border: 2.5px solid #76ff03;
    border-radius: 999px;
    box-shadow:
        0 0 18px rgba(118, 255, 3, 0.55),
        0 0 36px rgba(118, 255, 3, 0.22),
        inset 0 0 14px rgba(118, 255, 3, 0.22);
    animation: floatSocialBubble 3.6s ease-in-out infinite;
    z-index: 25;
}

@keyframes floatSocialBubble {
    0%, 100% { transform: translateY(0px); }
    50%      { transform: translateY(-7px); }
}

.social-icons-group {
    display: flex;
    align-items: center;
    gap: 9px;
}

.social-icon-chip {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(118, 255, 3, 0.12);
    border: 1.5px solid rgba(118, 255, 3, 0.55);
    color: #ccff90;
    box-shadow: 0 0 10px rgba(118, 255, 3, 0.35);
}

.social-icon-chip svg {
    width: 17px;
    height: 17px;
}

.social-divider {
    width: 2px;
    height: 24px;
    background: linear-gradient(to bottom, transparent, #76ff03, transparent);
    opacity: 0.75;
}

.social-handle {
    font-family: 'Racing Sans One', cursive;
    font-size: 27px;
    letter-spacing: 2px;
    color: #ffffff;
    text-shadow:
        0 0 10px rgba(118, 255, 3, 0.7),
        2px 2px 0 #000;
}
