const MAX_CHAT_ITEMS = 10;
let lurkHueTimeout = null;
let lurkPaletteIndex = 0;

const LURK_CLASSES = [
    "lurk-violet",
    "lurk-cyan",
    "lurk-magenta",
    "lurk-gold"
];

// Paletas claras y vibrantes si el usuario no tiene color configurado en Twitch
const FALLBACK_COLORS = [
    "#7dd3fc", // Celeste claro
    "#5eead4", // Turquesa brillante
    "#86efac", // Verde menta claro
    "#f0abfc", // Lila pastel
    "#fda4af", // Coral claro
    "#fde047"  // Amarillo brillante
];

function iniciarOverlay(obj) {
    // Listo para recibir eventos en vivo de StreamElements
}

function recibirEvento(obj) {
    if (!obj || !obj.detail) return;
    const listener = obj.detail.listener;
    const event = obj.detail.event;

    // 1. Alertas de Eventos (Follow, Sub, Cheers/Bits, Tips) -> Píldora centrada
    if (listener === "follower-latest") {
        agregarEventoPill(event.name || "Nuevo Follower", "just followed!", "#7dd3fc", "heart");
        return;
    }

    if (listener === "subscriber-latest") {
        const meses = event.amount ? ` - ${event.amount} months!` : "!";
        agregarEventoPill(event.name || "Suscriptor", `subscribed${meses}`, "#a5b4fc", "star");
        return;
    }

    if (listener === "cheer-latest") {
        agregarEventoPill(event.name || "Chatter", `cheered ${event.amount || ""} bits!`, "#fdba74", "coin");
        return;
    }

    if (listener === "tip-latest") {
        agregarEventoPill(event.name || "Donador", `tipped $${event.amount || ""}!`, "#fdba74", "coin");
        return;
    }

    // 2. Mensajes de Chat
    if (listener !== "message") return;

    const data = event.data;
    const displayName = data.displayName || "Usuario";
    const text = (data.text || "").trim();
    if (!text) return;

    // Detectar !lurk o lurk para cambiar zigzags e iluminar extra esa burbuja
    const esLurk = /\blurk\b/i.test(text);
    if (esLurk) {
        cambiarTonalidadZigzags();
    }

    const badgeInfo = obtenerEmblemaUsuario(data);
    const userColor = obtenerColorUsuario(data, displayName);

    agregarBurbujaChat(displayName, text, userColor, badgeInfo, esLurk);
}

// =========================================================
// CAMBIO DE TONALIDAD EN ZIGZAGS AL DETECTAR !LURK
// =========================================================
function cambiarTonalidadZigzags() {
    const zigzagLayer = document.getElementById("zigzag-layer");
    if (!zigzagLayer) return;

    LURK_CLASSES.forEach(cls => zigzagLayer.classList.remove(cls));

    const nextClass = LURK_CLASSES[lurkPaletteIndex % LURK_CLASSES.length];
    lurkPaletteIndex++;
    zigzagLayer.classList.add(nextClass);

    if (lurkHueTimeout) clearTimeout(lurkHueTimeout);
    lurkHueTimeout = setTimeout(() => {
        LURK_CLASSES.forEach(cls => zigzagLayer.classList.remove(cls));
    }, 12000);
}

// =========================================================
// DETECCIÓN DE EMBLEMAS Y ETIQUETAS PERSONALIZADAS
// =========================================================
function obtenerEmblemaUsuario(data) {
    let badgesStr = "";
    if (data.tags && data.tags.badges) {
        badgesStr = String(data.tags.badges).toLowerCase();
    }
    if (Array.isArray(data.badges)) {
        badgesStr += " " + data.badges.map(b => (b.type || b.name || "")).join(" ").toLowerCase();
    }

    if (badgesStr.includes("broadcaster")) {
        return { role: "HOST", icon: getBadgeSVG("crown") };
    }
    if (badgesStr.includes("moderator") || (data.tags && (data.tags.mod === "1" || data.tags.mod === true))) {
        return { role: "MOD", icon: getBadgeSVG("shield") };
    }
    if (badgesStr.includes("vip")) {
        return { role: "VIP", icon: getBadgeSVG("diamond") };
    }
    if (badgesStr.includes("subscriber") || (data.tags && (data.tags.subscriber === "1" || data.tags.subscriber === true))) {
        return { role: "SUB", icon: getBadgeSVG("star") };
    }
    return { role: "", icon: getBadgeSVG("play") };
}

function getBadgeSVG(type) {
    switch (type) {
        case "crown":
            return `<svg viewBox="0 0 16 16" fill="currentColor"><path d="M2 12h12l1-7-4 3-3-5-3 5-4-3 1 7zm0 1.5h12V15H2v-1.5z"/></svg>`;
        case "shield":
            return `<svg viewBox="0 0 16 16" fill="currentColor"><path d="M8 1L2 3.5v4.2c0 3.7 2.6 7.1 6 8.3 3.4-1.2 6-4.6 6-8.3V3.5L8 1z"/></svg>`;
        case "diamond":
            return `<svg viewBox="0 0 16 16" fill="currentColor"><path d="M8 1L2 8l6 7 6-7-6-7z"/></svg>`;
        case "star":
            return `<svg viewBox="0 0 16 16" fill="currentColor"><path d="M8 1.2l2.1 4.3 4.7.7-3.4 3.3.8 4.7L8 12l-4.2 2.2.8-4.7-3.4-3.3 4.7-.7L8 1.2z"/></svg>`;
        case "heart":
            return `<svg viewBox="0 0 16 16" fill="currentColor"><path d="M8 14s-5.5-3.6-5.5-7.6C2.5 4.2 4.2 2.5 6.2 2.5c1.1 0 1.8.6 1.8.6s.7-.6 1.8-.6c2 0 3.7 1.7 3.7 3.9C13.5 10.4 8 14 8 14z"/></svg>`;
        case "coin":
            return `<svg viewBox="0 0 16 16" fill="currentColor"><circle cx="8" cy="8" r="6.5"/></svg>`;
        default:
            return `<svg viewBox="0 0 16 16" fill="currentColor"><path d="M5 3.5l7 4.5-7 4.5v-9z"/></svg>`;
    }
}

function obtenerColorUsuario(data, username) {
    if (data.tags && data.tags.color && /^#[0-9A-F]{6}$/i.test(data.tags.color)) {
        return aclararColorTwitch(data.tags.color);
    }
    let hash = 0;
    for (let i = 0; i < username.length; i++) {
        hash = username.charCodeAt(i) + ((hash << 5) - hash);
    }
    return FALLBACK_COLORS[Math.abs(hash) % FALLBACK_COLORS.length];
}

// Convierte HEX a HSL y eleva la luminosidad para que ningún color de Twitch se vea oscuro
function aclararColorTwitch(hex) {
    const clean = hex.replace("#", "");
    let r = parseInt(clean.substring(0, 2), 16) / 255;
    let g = parseInt(clean.substring(2, 4), 16) / 255;
    let b = parseInt(clean.substring(4, 6), 16) / 255;

    let max = Math.max(r, g, b);
    let min = Math.min(r, g, b);
    let h = 0;
    let s = 0;
    let l = (max + min) / 2;

    if (max !== min) {
        let d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
            case r: h = (g - b) / d + (g < b ? 6 : 0); break;
            case g: h = (b - r) / d + 2; break;
            case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
    }

    let hueDeg = Math.round(h * 360);
    // Garantiza saturación vibrante y luminosidad alta (mínimo 72%)
    let satPct = Math.max(78, Math.round(s * 100));
    let lightPct = Math.max(72, Math.round(l * 100));

    return `hsl(${hueDeg}, ${satPct}%, ${lightPct}%)`;
}

// =========================================================
// RENDERIZADO DE BURBUJAS Y EVENTOS EN EL CHAT
// =========================================================
function agregarBurbujaChat(username, text, color, badgeInfo, esLurk = false) {
    const container = document.getElementById("chat-messages");
    if (!container) return;

    const wrapper = document.createElement("div");
    wrapper.className = esLurk ? "chat-bubble-wrapper lurk-highlight" : "chat-bubble-wrapper";
    wrapper.style.setProperty("--tag-bg", color);
    wrapper.style.setProperty("--tag-border", color);
    wrapper.style.setProperty("--tag-glow", color);
    wrapper.style.setProperty("--tag-inner-glow", "rgba(255, 255, 255, 0.05)");

    const tagPill = document.createElement("div");
    tagPill.className = "chat-tag-pill";

    const iconSpan = document.createElement("span");
    iconSpan.className = "badge-icon";
    iconSpan.innerHTML = badgeInfo.icon;
    tagPill.appendChild(iconSpan);

    const nameSpan = document.createElement("span");
    nameSpan.textContent = username;
    tagPill.appendChild(nameSpan);

    if (badgeInfo.role) {
        const roleSpan = document.createElement("span");
        roleSpan.className = "badge-role-label";
        roleSpan.textContent = badgeInfo.role;
        tagPill.appendChild(roleSpan);
    }

    const body = document.createElement("div");
    body.className = "chat-bubble-body";

    const textEl = document.createElement("div");
    textEl.className = "chat-bubble-text";
    textEl.textContent = text;

    body.appendChild(textEl);
    wrapper.appendChild(tagPill);
    wrapper.appendChild(body);
    container.appendChild(wrapper);

    limpiarExcesoChat(container);
}

function agregarEventoPill(username, actionText, color, iconType) {
    const container = document.getElementById("chat-messages");
    if (!container) return;

    const pill = document.createElement("div");
    pill.className = "chat-event-pill";
    pill.style.setProperty("--event-color", color);
    pill.style.setProperty("--event-glow", color);

    const iconSpan = document.createElement("span");
    iconSpan.className = "badge-icon";
    iconSpan.style.color = color;
    iconSpan.innerHTML = getBadgeSVG(iconType);

    const textSpan = document.createElement("span");
    textSpan.innerHTML = `<span class="chat-event-user">${escapeHTML(username)}</span> ${escapeHTML(actionText)}`;

    pill.appendChild(iconSpan);
    pill.appendChild(textSpan);
    container.appendChild(pill);

    limpiarExcesoChat(container);
}

function limpiarExcesoChat(container) {
    while (container.children.length > MAX_CHAT_ITEMS) {
        container.removeChild(container.firstChild);
    }
}

function escapeHTML(str) {
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}
