const MAX_CHAT_ITEMS = 9;
let lurkHueTimeout = null;
let lurkPaletteIndex = 0;

// Estado del Emote Streak (entre mensajes distintos)
let currentStreakEmote = null; // { name, url }
let currentStreakCount = 0;
let streakHideTimeout = null;

const LURK_CLASSES = [
    "lurk-violet",
    "lurk-cyan",
    "lurk-magenta",
    "lurk-gold"
];

const FALLBACK_COLORS = [
    "#7dd3fc",
    "#5eead4",
    "#86efac",
    "#f0abfc",
    "#fda4af",
    "#fde047"
];

function iniciarOverlay(obj) {
    // Listo para recibir eventos de StreamElements
}

function recibirEvento(obj) {
    if (!obj || !obj.detail) return;
    const listener = obj.detail.listener;
    const event = obj.detail.event;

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

    if (listener !== "message") return;

    const data = event.data;
    const displayName = data.displayName || "Usuario";
    const text = (data.text || "").trim();
    if (!text) return;

    // Detectar !lurk o lurk -> Modo party en burbuja + cambio de zigzags
    const esLurk = /\blurk\b/i.test(text);
    if (esLurk) {
        cambiarTonalidadZigzags();
    }

    // Procesar emotes públicos (Twitch) y personalizados (Canal, 7TV, BTTV, FFZ)
    const parsed = renderizarTextoConEmotes(text, data);
    actualizarEmoteStreak(parsed.uniqueEmotes);

    const badgeInfo = obtenerEmblemaUsuario(data);
    const userColor = obtenerColorUsuario(data, displayName);

    agregarBurbujaChat(displayName, parsed.html, parsed.emoteOnly, userColor, badgeInfo, esLurk);
}

// =========================================================
// PARSEO DE EMOTES PÚBLICOS Y PERSONALIZADOS (TWITCH / 7TV / BTTV / FFZ)
// =========================================================
function renderizarTextoConEmotes(text, data) {
    const emoteMap = new Map();

    // 1. Emotes estructurados de StreamElements (incluye emotes personalizados de Twitch, 7TV, BTTV, FFZ)
    if (Array.isArray(data.emotes)) {
        data.emotes.forEach(em => {
            const name = em.name || em.code;
            let url = "";
            if (em.urls) {
                url = em.urls["4"] || em.urls["2"] || em.urls["1"] || Object.values(em.urls)[0];
            } else if (em.url) {
                url = em.url;
            } else if (em.id) {
                url = `https://static-cdn.jtvnw.net/emoticons/v2/${em.id}/default/dark/3.0`;
            }
            if (name && url) {
                emoteMap.set(name, url);
            }
        });
    }

    // 2. Respaldo desde tags.emotes crudos de IRC/Twitch (ej. "25:0-4,6-10/emotesv2_xxx:12-20")
    if (data.tags && typeof data.tags.emotes === "string" && data.tags.emotes.length > 0) {
        const grupos = data.tags.emotes.split("/");
        grupos.forEach(grupo => {
            const [emoteId, posiciones] = grupo.split(":");
            if (!emoteId || !posiciones) return;
            const primerRango = posiciones.split(",")[0];
            const [inicio, fin] = primerRango.split("-").map(Number);
            if (!isNaN(inicio) && !isNaN(fin)) {
                const code = Array.from(text).slice(inicio, fin + 1).join("");
                if (code && !emoteMap.has(code)) {
                    emoteMap.set(code, `https://static-cdn.jtvnw.net/emoticons/v2/${emoteId}/default/dark/3.0`);
                }
            }
        });
    }

    // Reemplazar tokens manteniendo el texto escapado de forma segura
    const tokens = text.split(/(\s+)/);
    const uniqueEmotes = new Map();
    let hasNonEmoteText = false;
    let emoteCount = 0;

    const html = tokens.map(token => {
        if (!token) return "";
        if (/^\s+$/.test(token)) return token;

        if (emoteMap.has(token)) {
            const url = emoteMap.get(token);
            emoteCount++;
            if (!uniqueEmotes.has(token)) {
                uniqueEmotes.set(token, { name: token, url: url });
            }
            return `<img class="chat-emote" src="${escapeHTML(url)}" alt="${escapeHTML(token)}" title="${escapeHTML(token)}">`;
        } else {
            hasNonEmoteText = true;
            return escapeHTML(token);
        }
    }).join("");

    return {
        html: html,
        uniqueEmotes: Array.from(uniqueEmotes.values()),
        emoteOnly: emoteCount > 0 && !hasNonEmoteText
    };
}

// =========================================================
// EMOTE STREAK SUPERIOR (SOLO SI > 2 EN MENSAJES DISTINTOS)
// =========================================================
function actualizarEmoteStreak(uniqueEmotesEnMensaje) {
    const bar = document.getElementById("emote-streak-bar");
    const imgEl = document.getElementById("streak-emote-img");
    const countEl = document.getElementById("streak-count");
    if (!bar || !imgEl || !countEl) return;

    if (!uniqueEmotesEnMensaje || uniqueEmotesEnMensaje.length === 0) {
        currentStreakEmote = null;
        currentStreakCount = 0;
        bar.classList.add("hidden");
        return;
    }

    // Buscar si alguno de los emotes de este mensaje continúa la racha actual
    let matched = null;
    if (currentStreakEmote) {
        matched = uniqueEmotesEnMensaje.find(e => e.name === currentStreakEmote.name);
    }

    if (matched) {
        currentStreakCount++;
    } else {
        currentStreakEmote = uniqueEmotesEnMensaje[0];
        currentStreakCount = 1;
    }

    // Solo mostrar cuando hay más de 2 del mismo emote en mensajes distintos
    if (currentStreakCount > 2) {
        imgEl.src = currentStreakEmote.url;
        countEl.textContent = `x${currentStreakCount}`;
        bar.classList.remove("hidden", "pulse");
        void bar.offsetWidth;
        bar.classList.add("pulse");

        if (streakHideTimeout) clearTimeout(streakHideTimeout);
        streakHideTimeout = setTimeout(() => {
            bar.classList.add("hidden");
            currentStreakEmote = null;
            currentStreakCount = 0;
        }, 12000);
    } else {
        bar.classList.add("hidden");
    }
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
// EMBLEMAS Y COLORES DE USUARIO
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
    let satPct = Math.max(78, Math.round(s * 100));
    let lightPct = Math.max(72, Math.round(l * 100));

    return `hsl(${hueDeg}, ${satPct}%, ${lightPct}%)`;
}

// =========================================================
// RENDERIZADO DE BURBUJAS Y EVENTOS
// =========================================================
function agregarBurbujaChat(username, renderedHtml, emoteOnly, color, badgeInfo, esLurk = false) {
    const container = document.getElementById("chat-messages");
    if (!container) return;

    const wrapper = document.createElement("div");
    wrapper.className = esLurk ? "chat-bubble-wrapper lurk-party" : "chat-bubble-wrapper";
    wrapper.style.setProperty("--tag-bg", color);
    wrapper.style.setProperty("--tag-border", color);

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
    textEl.className = emoteOnly ? "chat-bubble-text emote-only" : "chat-bubble-text";
    textEl.innerHTML = renderedHtml;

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
