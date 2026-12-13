const CHARACTERS = [
    {
        name: "Grass Wonder",
        pose: "https://i.imgur.com/7JToqBj.gif",
        stand: "https://i.imgur.com/YUvWQkI.gif",
        walkR: "https://i.imgur.com/gpy0jqE.gif",
        walkL: "https://i.imgur.com/8St2aH6.gif",
        runSlow: "https://i.imgur.com/lhLRvI1.gif",
        runFast: "https://i.imgur.com/Zw0MyPf.gif",
        celebrate: "https://i.imgur.com/bjadp5J.gif",
        happy: "https://i.imgur.com/NE6Ho06.gif"
    },
    {
        name: "Seiun Sky",
        pose: "https://i.imgur.com/tJWe63B.gif",
        stand: "https://i.imgur.com/LTWNk1T.gif",
        walkR: "https://i.imgur.com/fjjDKk9.gif",
        walkL: "https://i.imgur.com/U2GbU6K.gif",
        runSlow: "https://i.imgur.com/mwLOMeU.gif",
        runFast: "https://i.imgur.com/XBAsKNH.gif",
        celebrate: "https://i.imgur.com/u8awaYl.gif",
        happy: "https://i.imgur.com/vATAu5B.gif"
    },
    {
        name: "King Halo",
        pose: "https://i.imgur.com/W0Ab3t3.gif",
        stand: "https://i.imgur.com/diJjhBC.gif",
        walkR: "https://i.imgur.com/dMSN1Uc.gif",
        walkL: "https://i.imgur.com/cLKhOoP.gif",
        runSlow: "https://i.imgur.com/j0ncvmD.gif",
        runFast: "https://i.imgur.com/P2NAr0V.gif",
        celebrate: "https://i.imgur.com/oo6Om9l.gif",
        happy: "https://i.imgur.com/o0SUL7u.gif"
    },
    {
        name: "Special Week",
        pose: "https://i.imgur.com/dTuDedo.gif",
        stand: "https://i.imgur.com/cdgR5VS.gif",
        walkR: "https://i.imgur.com/H1tB3D6.gif",
        walkL: "https://i.imgur.com/xww75iv.gif",
        runSlow: "https://i.imgur.com/iYdVdvC.gif",
        runFast: "https://i.imgur.com/Hv90jWb.gif",
        celebrate: "https://i.imgur.com/UfQ48JV.gif",
        happy: "https://i.imgur.com/kdQsGeK.gif"
    },
    {
        name: "Condor Pasa",
        pose: "https://i.imgur.com/w34VrsB.gif",
        stand: "https://i.imgur.com/7WaM8zU.gif",
        walkR: "https://i.imgur.com/O4omK71.gif",
        walkL: "https://i.imgur.com/qUXgJzh.gif",
        runSlow: "https://i.imgur.com/6tCm8l9.gif",
        runFast: "https://i.imgur.com/njXH8mB.gif",
        celebrate: "https://i.imgur.com/6YnBydV.gif",
        happy: "https://i.imgur.com/5mmykDT.gif"
    }
];

let hallOfFame = {};
let lastRaceRanking = [];
let userColorsMemory = {};

let peekTimeout = null;
let ttsTimeout = null;

const DVD_DURATION_MS = 30000;
const DVD_WIDTH = 178;
const DVD_HEIGHT = 76;
const DVD_COLORS = [
    "#76ff03",
    "#00e5ff",
    "#ff4081",
    "#ffea00",
    "#b388ff",
    "#ff6e40",
    "#69f0ae",
    "#40c4ff"
];
let dvdBouncers = [];
let dvdAnimationId = null;
let dvdLastFrameTime = 0;

const MAX_IG_CHAT_ITEMS = 8;
const IG_CHAT_LIFETIME_MS = 12000;
let igCurrentStreakEmote = null;
let igCurrentStreakCount = 0;
let igStreakHideTimeout = null;

const IG_FALLBACK_COLORS = [
    "#7dd3fc",
    "#5eead4",
    "#86efac",
    "#f0abfc",
    "#fda4af",
    "#fde047"
];

let activeAnnouncementText = "";
let announcementInterval = null;
const ANNOUNCEMENT_REPEAT_MS = 180000;

let raceState = "IDLE";
let raceMode = "FREE";
let racePot = 0;
let raceRunners = {};
let raceTimer = 0;
let raceInterval = null;
let boostGrantInterval = null;

const IG_BOOST_COOLDOWN = 3500;
const SPECIAL_BOOST_DURATION = 4000;
const GOAL_DISTANCE = 2400;
const START_LINE_X = 210;

function iniciarOverlay(obj) {
    cargarDatosNube();
    setInterval(updateIngameRace, 100);
}

function cargarDatosNube() {
    if (typeof SE_API !== "undefined" && SE_API.store) {
        SE_API.store.get('uma_hall_of_fame').then(data => {
            if (data) hallOfFame = data;
            actualizarTablaUI();
        }).catch(() => {});
    }
}

function guardarDatosNube() {
    if (typeof SE_API !== "undefined" && SE_API.store) {
        SE_API.store.set('uma_hall_of_fame', hallOfFame);
    }
    actualizarTablaUI();
}

function asegurarUsuarioDB(userId, displayName) {
    if (!hallOfFame[userId]) {
        hallOfFame[userId] = { name: displayName, wins: 0, points: 1000 };
    } else {
        hallOfFame[userId].name = displayName;
        if (typeof hallOfFame[userId].points !== "number") hallOfFame[userId].points = 1000;
    }
}

function getRandomCharacter() {
    return CHARACTERS[Math.floor(Math.random() * CHARACTERS.length)];
}

function getCharacterByColor(hexColor) {
    if (!hexColor || typeof hexColor !== 'string') hexColor = "#FFFFFF";
    let num = parseInt(hexColor.replace('#', ''), 16);
    if (isNaN(num)) num = 0;
    return CHARACTERS[num % CHARACTERS.length];
}

function recibirEvento(obj) {
    if (!obj || !obj.detail) return;
    const listener = obj.detail.listener;
    const event = obj.detail.event;

    if (listener === "follower-latest") {
        agregarEventoChatIngame(event.name || "Nuevo Follower", "just followed!", "#7dd3fc", "heart");
        return;
    }
    if (listener === "subscriber-latest") {
        const meses = event.amount ? ` - ${event.amount} months!` : "!";
        agregarEventoChatIngame(event.name || "Suscriptor", `subscribed${meses}`, "#a5b4fc", "star");
        return;
    }
    if (listener === "cheer-latest") {
        agregarEventoChatIngame(event.name || "Chatter", `cheered ${event.amount || ""} bits!`, "#fdba74", "coin");
        return;
    }
    if (listener === "tip-latest") {
        agregarEventoChatIngame(event.name || "Donador", `tipped $${event.amount || ""}!`, "#fdba74", "coin");
        return;
    }

    const isRedemptionListener =
        listener === "redemption-latest" ||
        (listener === "event" && event && (event.type === "channelPointsRedemption" || event.type === "redemption")) ||
        (event && (event.type === "channelPointsRedemption" || event.type === "redemption"));

    if (isRedemptionListener) {
        const evData = (event && event.data) ? event.data : {};
        const redemptionObj = evData.redemption || (event && event.redemption) || {};
        const rewardObj = redemptionObj.reward || evData.reward || (event && event.reward) || {};

        let user =
            evData.displayName ||
            evData.username ||
            (redemptionObj.user && (redemptionObj.user.display_name || redemptionObj.user.login)) ||
            (event && (event.displayName || event.name || event.user)) ||
            "Chatter";

        let userId = user.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();

        let rewardTitle =
            rewardObj.title ||
            evData.rewardTitle ||
            evData.title ||
            evData.item ||
            (event && (event.rewardTitle || event.title || event.item)) ||
            "Recompensa";

        let userInput =
            redemptionObj.user_input ||
            evData.message ||
            evData.userInput ||
            (event && (event.message || event.userInput)) ||
            "";

        let color = userColorsMemory[userId] || "#76ff03";

        asegurarUsuarioDB(userId, user);
        hallOfFame[userId].points += 250;
        guardarDatosNube();

        if (/dvd/i.test(String(rewardTitle))) {
            spawnearLogoDVD();
        }

        activarCamaraPeek(user, "CANJE: " + String(rewardTitle).substring(0, 12), color, true);

        if (userInput && String(userInput).trim().length > 0) {
            activarTTSRunner(user, String(userInput), color);
        }

        if (raceState === "LOBBY" && !raceRunners[userId]) {
            unirseACarrera(userId, user, color, 100, true);
        }
        return;
    }

    if (listener !== "message") return;

    let data = event.data;
    let userId = data.nick || data.displayName.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
    let displayName = data.displayName;
    let text = (data.text || "").trim();
    if (!text) return;

    let lower = text.toLowerCase();
    let rawColor = (data.tags && data.tags.color) ? data.tags.color : "#FFFFFF";

    userColorsMemory[userId] = rawColor;
    asegurarUsuarioDB(userId, displayName);
    hallOfFame[userId].points += 5;

    let isModOrBroadcaster = false;
    if (data.tags && data.tags.badges) {
        isModOrBroadcaster = String(data.tags.badges).toLowerCase().includes("broadcaster") || String(data.tags.badges).toLowerCase().includes("moderator");
    }
    if (data.tags && (data.tags.mod === "1" || data.tags.mod === true)) {
        isModOrBroadcaster = true;
    }

    const esLurk = /\blurk\b/i.test(text);
    const parsedChat = renderizarTextoConEmotesIngame(text, data);
    actualizarEmoteStreakIngame(parsedChat.uniqueEmotes);
    const badgeInfo = obtenerEmblemaUsuarioIngame(data);
    const chatColor = obtenerColorChatIngame(data, displayName);
    agregarBurbujaChatIngame(displayName, parsedChat.html, parsedChat.emoteOnly, chatColor, badgeInfo, esLurk);

    if (lower.startsWith("!debug") && isModOrBroadcaster) {
        let sub = lower.split(" ")[1] || "peek";
        if (sub === "peek") {
            activarCamaraPeek(displayName, "DEBUG PEEK", rawColor, true);
        } else if (sub === "anuncio") {
            configurarAnuncioRecurrente("Este es un anuncio de prueba caminando por el stream!");
        } else if (sub === "tts") {
            activarTTSRunner(displayName, "Hola Mixxo, probando el sistema de TTS con animacion de entrada y modo stand.", rawColor);
        } else if (sub === "carrera") {
            iniciarDebugCarrera();
        } else if (sub === "dvd") {
            spawnearLogoDVD();
        }
        return;
    }

    if (userId === "soundalerts" || displayName.toLowerCase() === "soundalerts") {
        let matchUser = text.split(" ")[0] || displayName;
        let cleanId = matchUser.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
        let savedColor = userColorsMemory[cleanId] || "#00e5ff";
        activarTTSRunner(matchUser, text, savedColor);
        return;
    }

    if (lower.startsWith("!tts ")) {
        let ttsMsg = text.substring(5).trim();
        if (ttsMsg) activarTTSRunner(displayName, ttsMsg, rawColor);
        return;
    }

    if (esLurk) {
        activarCamaraPeek(displayName, "LURK", rawColor, true);
    }

    if (lower.startsWith("!anuncio") && isModOrBroadcaster) {
        let arg = text.substring(8).trim();
        if (arg.toLowerCase() === "off" || arg.toLowerCase() === "stop" || arg.toLowerCase() === "clear") {
            detenerAnuncioRecurrente();
        } else if (arg.length > 0) {
            configurarAnuncioRecurrente(arg);
        }
        return;
    }

    if (lower === "!top" || lower === "!tabla") {
        mostrarTablaTemporal();
        return;
    }

    if (lower.startsWith("!carrera") && isModOrBroadcaster) {
        if (raceState !== "IDLE") return;
        abrirLobbyCarrera(lower.includes("apuesta") ? "BET" : "FREE", 35, rawColor);
        return;
    }

    if (lower === "!p" || lower.startsWith("!p ")) {
        if (raceState !== "LOBBY") return;
        let partes = text.split(" ");
        let monto = parseInt(partes[1], 10);
        if (isNaN(monto) || monto <= 0) monto = 100;
        unirseACarrera(userId, displayName, rawColor, monto, false);
        return;
    }

    if (raceState === "RACING" && raceRunners[userId]) {
        let runner = raceRunners[userId];
        let now = Date.now();

        if (lower === "boost" || lower === "!boost") {
            if (runner.boostReady) {
                activarBoostEspecial(userId);
                return;
            }
        }

        if (now - runner.lastBoost >= IG_BOOST_COOLDOWN) {
            runner.speed = Math.min(24, runner.speed + 11);
            runner.lastBoost = now;
        }
    }
}

function getDVDLogoSVG() {
    return `
        <svg viewBox="0 0 226 96" xmlns="http://www.w3.org/2000/svg">
            <path d="M20 12h36c19 0 31 11 27 26-4 15-20 26-39 26H8l12-52zm24 13l-6 26h11c11 0 19-6 21-13 2-7-4-13-15-13H44z"/>
            <path d="M90 12h17l7 33 21-33h18l-36 52h-16L90 12z"/>
            <path d="M150 12h36c19 0 31 11 27 26-4 15-20 26-39 26h-36l12-52zm24 13l-6 26h11c11 0 19-6 21-13 2-7-4-13-15-13h-11z"/>
            <ellipse cx="111" cy="79" rx="102" ry="11"/>
            <ellipse cx="111" cy="79" rx="28" ry="3.8" fill="#0b0e0c"/>
        </svg>
    `;
}

function spawnearLogoDVD() {
    const stage = document.getElementById("dvd-stage");
    if (!stage) return;

    const el = document.createElement("div");
    el.className = "dvd-bouncer";
    el.innerHTML = getDVDLogoSVG();

    const colorIdx = Math.floor(Math.random() * DVD_COLORS.length);
    el.style.setProperty("--dvd-color", DVD_COLORS[colorIdx]);

    const maxX = 1920 - DVD_WIDTH;
    const maxY = 1080 - DVD_HEIGHT;
    const startX = Math.floor(Math.random() * Math.max(1, maxX));
    const startY = Math.floor(Math.random() * Math.max(1, maxY));

    const speed = 260 + Math.random() * 60;
    const dirX = Math.random() < 0.5 ? 1 : -1;
    const dirY = Math.random() < 0.5 ? 1 : -1;

    el.style.transform = `translate3d(${startX}px, ${startY}px, 0)`;
    stage.appendChild(el);

    requestAnimationFrame(() => {
        el.classList.add("visible");
    });

    const item = {
        el: el,
        x: startX,
        y: startY,
        vx: dirX * speed,
        vy: dirY * speed,
        colorIdx: colorIdx,
        expiresAt: Date.now() + DVD_DURATION_MS,
        fading: false
    };

    dvdBouncers.push(item);

    if (!dvdAnimationId) {
        dvdLastFrameTime = performance.now();
        dvdAnimationId = requestAnimationFrame(actualizarLogosDVD);
    }
}

function cambiarColorDVD(item) {
    item.colorIdx = (item.colorIdx + 1 + Math.floor(Math.random() * (DVD_COLORS.length - 1))) % DVD_COLORS.length;
    item.el.style.setProperty("--dvd-color", DVD_COLORS[item.colorIdx]);
}

function actualizarLogosDVD(nowPerf) {
    const dt = Math.min(0.05, (nowPerf - dvdLastFrameTime) / 1000);
    dvdLastFrameTime = nowPerf;
    const now = Date.now();

    const maxX = 1920 - DVD_WIDTH;
    const maxY = 1080 - DVD_HEIGHT;

    for (let i = dvdBouncers.length - 1; i >= 0; i--) {
        const item = dvdBouncers[i];

        if (!item.fading && now >= item.expiresAt - 850) {
            item.fading = true;
            item.el.classList.remove("visible");
            item.el.classList.add("fading-out");
        }

        if (now >= item.expiresAt) {
            if (item.el.parentNode) item.el.parentNode.removeChild(item.el);
            dvdBouncers.splice(i, 1);
            continue;
        }

        item.x += item.vx * dt;
        item.y += item.vy * dt;

        let hitX = false;
        let hitY = false;

        if (item.x <= 0) {
            item.x = 0;
            item.vx = Math.abs(item.vx);
            hitX = true;
        } else if (item.x >= maxX) {
            item.x = maxX;
            item.vx = -Math.abs(item.vx);
            hitX = true;
        }

        if (item.y <= 0) {
            item.y = 0;
            item.vy = Math.abs(item.vy);
            hitY = true;
        } else if (item.y >= maxY) {
            item.y = maxY;
            item.vy = -Math.abs(item.vy);
            hitY = true;
        }

        if (hitX || hitY) {
            cambiarColorDVD(item);
            if (hitX && hitY) {
                item.el.classList.add("corner-hit");
                setTimeout(() => item.el.classList.remove("corner-hit"), 900);
            }
        }

        item.el.style.transform = `translate3d(${item.x.toFixed(1)}px, ${item.y.toFixed(1)}px, 0)`;
    }

    if (dvdBouncers.length > 0) {
        dvdAnimationId = requestAnimationFrame(actualizarLogosDVD);
    } else {
        dvdAnimationId = null;
    }
}

function renderizarTextoConEmotesIngame(text, data) {
    const emoteMap = new Map();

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
            return `<img class="ig-chat-emote" src="${escapeHTMLIngame(url)}" alt="${escapeHTMLIngame(token)}" title="${escapeHTMLIngame(token)}">`;
        } else {
            hasNonEmoteText = true;
            return escapeHTMLIngame(token);
        }
    }).join("");

    return {
        html: html,
        uniqueEmotes: Array.from(uniqueEmotes.values()),
        emoteOnly: emoteCount > 0 && !hasNonEmoteText
    };
}

function actualizarEmoteStreakIngame(uniqueEmotesEnMensaje) {
    const bar = document.getElementById("ingame-streak-bar");
    const imgEl = document.getElementById("ig-streak-img");
    const countEl = document.getElementById("ig-streak-count");
    if (!bar || !imgEl || !countEl) return;

    if (!uniqueEmotesEnMensaje || uniqueEmotesEnMensaje.length === 0) {
        igCurrentStreakEmote = null;
        igCurrentStreakCount = 0;
        bar.classList.add("hidden");
        return;
    }

    let matched = null;
    if (igCurrentStreakEmote) {
        matched = uniqueEmotesEnMensaje.find(e => e.name === igCurrentStreakEmote.name);
    }

    if (matched) {
        igCurrentStreakCount++;
    } else {
        igCurrentStreakEmote = uniqueEmotesEnMensaje[0];
        igCurrentStreakCount = 1;
    }

    if (igCurrentStreakCount > 2) {
        imgEl.src = igCurrentStreakEmote.url;
        countEl.textContent = `x${igCurrentStreakCount}`;
        bar.classList.remove("hidden", "pulse");
        void bar.offsetWidth;
        bar.classList.add("pulse");

        if (igStreakHideTimeout) clearTimeout(igStreakHideTimeout);
        igStreakHideTimeout = setTimeout(() => {
            bar.classList.add("hidden");
            igCurrentStreakEmote = null;
            igCurrentStreakCount = 0;
        }, 12000);
    } else {
        bar.classList.add("hidden");
    }
}

function obtenerEmblemaUsuarioIngame(data) {
    let badgesStr = "";
    if (data.tags && data.tags.badges) {
        badgesStr = String(data.tags.badges).toLowerCase();
    }
    if (Array.isArray(data.badges)) {
        badgesStr += " " + data.badges.map(b => (b.type || b.name || "")).join(" ").toLowerCase();
    }

    if (badgesStr.includes("broadcaster")) {
        return { role: "HOST", icon: getBadgeSVGIngame("crown") };
    }
    if (badgesStr.includes("moderator") || (data.tags && (data.tags.mod === "1" || data.tags.mod === true))) {
        return { role: "MOD", icon: getBadgeSVGIngame("shield") };
    }
    if (badgesStr.includes("vip")) {
        return { role: "VIP", icon: getBadgeSVGIngame("diamond") };
    }
    if (badgesStr.includes("subscriber") || (data.tags && (data.tags.subscriber === "1" || data.tags.subscriber === true))) {
        return { role: "SUB", icon: getBadgeSVGIngame("star") };
    }
    return { role: "", icon: getBadgeSVGIngame("play") };
}

function getBadgeSVGIngame(type) {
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

function obtenerColorChatIngame(data, username) {
    if (data.tags && data.tags.color && /^#[0-9A-F]{6}$/i.test(data.tags.color)) {
        return aclararColorTwitchIngame(data.tags.color);
    }
    let hash = 0;
    for (let i = 0; i < username.length; i++) {
        hash = username.charCodeAt(i) + ((hash << 5) - hash);
    }
    return IG_FALLBACK_COLORS[Math.abs(hash) % IG_FALLBACK_COLORS.length];
}

function aclararColorTwitchIngame(hex) {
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

function agregarBurbujaChatIngame(username, renderedHtml, emoteOnly, color, badgeInfo, esLurk = false) {
    const container = document.getElementById("ingame-chat-messages");
    if (!container) return;

    const wrapper = document.createElement("div");
    wrapper.className = esLurk ? "ig-chat-wrapper lurk-party" : "ig-chat-wrapper";
    wrapper.style.setProperty("--tag-bg", color);

    const tagPill = document.createElement("div");
    tagPill.className = "ig-chat-tag";

    const iconSpan = document.createElement("span");
    iconSpan.className = "ig-badge-icon";
    iconSpan.innerHTML = badgeInfo.icon;
    tagPill.appendChild(iconSpan);

    const nameSpan = document.createElement("span");
    nameSpan.textContent = username;
    tagPill.appendChild(nameSpan);

    if (badgeInfo.role) {
        const roleSpan = document.createElement("span");
        roleSpan.className = "ig-badge-role";
        roleSpan.textContent = badgeInfo.role;
        tagPill.appendChild(roleSpan);
    }

    const body = document.createElement("div");
    body.className = "ig-chat-body";

    const textEl = document.createElement("div");
    textEl.className = emoteOnly ? "ig-chat-text emote-only" : "ig-chat-text";
    textEl.innerHTML = renderedHtml;

    body.appendChild(textEl);
    wrapper.appendChild(tagPill);
    wrapper.appendChild(body);
    container.appendChild(wrapper);

    programarDesaparicionBurbuja(wrapper);
    limpiarExcesoChatIngame(container);
}

function agregarEventoChatIngame(username, actionText, color, iconType) {
    const container = document.getElementById("ingame-chat-messages");
    if (!container) return;

    const pill = document.createElement("div");
    pill.className = "ig-chat-event-pill";
    pill.style.setProperty("--event-color", color);

    const iconSpan = document.createElement("span");
    iconSpan.className = "ig-badge-icon";
    iconSpan.style.color = color;
    iconSpan.innerHTML = getBadgeSVGIngame(iconType);

    const textSpan = document.createElement("span");
    textSpan.innerHTML = `<span class="ig-chat-event-user">${escapeHTMLIngame(username)}</span> ${escapeHTMLIngame(actionText)}`;

    pill.appendChild(iconSpan);
    pill.appendChild(textSpan);
    container.appendChild(pill);

    programarDesaparicionBurbuja(pill);
    limpiarExcesoChatIngame(container);
}

function desvanecerYRemoverBurbuja(el) {
    if (!el || !el.parentNode || el.dataset.fading === "1") return;
    el.dataset.fading = "1";
    void el.offsetWidth;
    el.classList.add("fading-out");
    setTimeout(() => {
        if (el.parentNode) el.parentNode.removeChild(el);
    }, 880);
}

function programarDesaparicionBurbuja(el) {
    setTimeout(() => {
        desvanecerYRemoverBurbuja(el);
    }, IG_CHAT_LIFETIME_MS);
}

function limpiarExcesoChatIngame(container) {
    const activos = Array.from(container.children).filter(el => el.dataset.fading !== "1");
    while (activos.length > MAX_IG_CHAT_ITEMS) {
        const masAntiguo = activos.shift();
        desvanecerYRemoverBurbuja(masAntiguo);
    }
}

function escapeHTMLIngame(str) {
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function activarCamaraPeek(username, badgeText, userColor, useColorFixed = true) {
    const actor = document.getElementById("cam-peek-actor");
    const img = document.getElementById("peek-img");
    const badge = document.getElementById("peek-badge");
    const userEl = document.getElementById("peek-user");

    const selectedChar = useColorFixed ? getCharacterByColor(userColor) : getRandomCharacter();

    if (peekTimeout) clearTimeout(peekTimeout);
    actor.classList.remove("active");

    setTimeout(() => {
        img.src = selectedChar.happy;
        badge.innerText = badgeText;
        userEl.innerText = username;
        actor.style.setProperty('--peek-color', userColor || "#1a1a1a");

        actor.classList.add("active");

        peekTimeout = setTimeout(() => {
            actor.classList.remove("active");
        }, 5500);
    }, 150);
}

function configurarAnuncioRecurrente(mensaje) {
    activeAnnouncementText = mensaje.toUpperCase();
    if (announcementInterval) clearInterval(announcementInterval);

    lanzarAnuncio(activeAnnouncementText);

    announcementInterval = setInterval(() => {
        if (activeAnnouncementText) {
            lanzarAnuncio(activeAnnouncementText);
        }
    }, ANNOUNCEMENT_REPEAT_MS);
}

function detenerAnuncioRecurrente() {
    activeAnnouncementText = "";
    if (announcementInterval) {
        clearInterval(announcementInterval);
        announcementInterval = null;
    }
}

function lanzarAnuncio(mensaje) {
    const track = document.getElementById("announcement-track");
    const randomChar = getRandomCharacter();
    const goRight = Math.random() < 0.5;
    const dirClass = goRight ? "dir-right" : "dir-left";
    const walkSprite = goRight ? randomChar.walkR : randomChar.walkL;

    const group = document.createElement("div");
    group.className = `announcer-group ${dirClass}`;

    group.innerHTML = `
        <img class="announcer-runner" src="${walkSprite}" alt="Runner">
        <div class="announcer-rope"></div>
        <div class="announcer-banner">${mensaje.toUpperCase()}</div>
    `;

    track.appendChild(group);

    setTimeout(() => {
        group.remove();
    }, 12500);
}

function activarTTSRunner(username, mensaje, colorStr) {
    const actor = document.getElementById("tts-actor");
    const img = document.getElementById("tts-img");
    const bubble = document.getElementById("tts-bubble");
    const authorEl = document.getElementById("tts-author");
    const textEl = document.getElementById("tts-text");

    const charData = getCharacterByColor(colorStr);

    if (ttsTimeout) clearTimeout(ttsTimeout);

    actor.classList.remove("walk-in", "standing");
    bubble.classList.remove("visible");

    setTimeout(() => {
        img.src = charData.walkL;
        authorEl.innerText = username;
        textEl.innerText = mensaje;
        bubble.style.setProperty('--tts-color', colorStr || "#1a1a1a");

        actor.classList.add("walk-in");

        setTimeout(() => {
            actor.classList.add("standing");
            img.src = charData.stand;
            bubble.classList.add("visible");
        }, 1100);

        let readDuration = Math.min(14000, Math.max(6500, mensaje.length * 110));

        ttsTimeout = setTimeout(() => {
            bubble.classList.remove("visible");
            actor.classList.remove("standing");
            img.src = charData.walkR;
            actor.classList.remove("walk-in");
        }, 1100 + readDuration);
    }, 150);
}

function abrirLobbyCarrera(modo, segundosLobby = 35, triggerColor = "#76ff03") {
    raceState = "LOBBY";
    raceMode = modo;
    racePot = 0;
    raceRunners = {};
    raceTimer = segundosLobby;

    document.getElementById("ingame-runners-container").innerHTML = "";
    document.getElementById("ingame-finish-line").classList.remove("show");
    const startLine = document.getElementById("ingame-start-line");
    startLine.classList.remove("slide-out");
    startLine.classList.add("visible");

    document.getElementById("ingame-race-wrapper").classList.remove("hidden");

    activarCamaraPeek("A CORRER!", modo === "BET" ? "CARRERA APUESTA" : "CARRERA FREE", triggerColor, true);

    const titleEl = document.getElementById("race-status-title");
    const subEl = document.getElementById("race-status-sub");
    const potEl = document.getElementById("race-pot");

    if (modo === "BET") {
        titleEl.innerText = "CARRERA CON APUESTA";
        subEl.innerHTML = `Escribe <span class="cmd-highlight">!p [puntos]</span> para apostar y correr`;
        potEl.style.display = "block";
        potEl.innerText = `POZO: 0 PTS`;
    } else {
        titleEl.innerText = "CARRERA GRATIS ABIERTA";
        subEl.innerHTML = `Escribe <span class="cmd-highlight">!p</span> en el chat para entrar`;
        potEl.style.display = "none";
    }

    actualizarRelojCarrera();

    if (raceInterval) clearInterval(raceInterval);
    raceInterval = setInterval(() => {
        if (raceState === "LOBBY") {
            raceTimer--;
            actualizarRelojCarrera();
            if (raceTimer <= 0) {
                clearInterval(raceInterval);
                caminarAlPuntoDePartida();
            }
        }
    }, 1000);
}

function unirseACarrera(userId, displayName, colorStr, monto, esCanjeCanal, isBot = false) {
    if (raceRunners[userId]) return;

    if (!isBot) {
        asegurarUsuarioDB(userId, displayName);
        if (raceMode === "BET" && !esCanjeCanal) {
            if (hallOfFame[userId].points < monto) monto = hallOfFame[userId].points;
            if (monto <= 0) {
                monto = 50;
                hallOfFame[userId].points = 50;
            }
            hallOfFame[userId].points -= monto;
            racePot += monto;
            document.getElementById("race-pot").innerText = `POZO: ${racePot} PTS`;
            guardarDatosNube();
        } else if (raceMode === "BET" && esCanjeCanal) {
            racePot += 250;
            document.getElementById("race-pot").innerText = `POZO: ${racePot} PTS`;
        }
    }

    const container = document.getElementById("ingame-runners-container");
    const charData = getCharacterByColor(colorStr);
    const laneY = Math.floor(Math.random() * 95);
    const spawnX = 10 + Math.floor(Math.random() * 80);

    const box = document.createElement("div");
    box.className = "ig-runner-box";
    box.id = `ig-runner-${userId}`;
    box.style.bottom = (laneY + 8) + "px";
    box.style.left = spawnX + "px";
    box.style.zIndex = 200 - laneY;
    box.style.setProperty('--user-color', colorStr || "#FFFFFF");

    box.innerHTML = `
        <div class="ig-boost-tag">BOOST!</div>
        <div class="ig-runner-name">${displayName}</div>
        <div class="ig-stamina-bar">
            <div class="ig-stamina-fill" id="ig-stamina-${userId}"></div>
        </div>
        <img class="ig-runner-img" id="ig-img-${userId}" src="${charData.stand}">
    `;

    container.appendChild(box);

    raceRunners[userId] = {
        element: box,
        sprites: charData,
        x: 0,
        speed: 0,
        state: "stand",
        lastBoost: 0,
        boostReady: false,
        boostActiveUntil: 0,
        displayName: displayName,
        bet: monto,
        isBot: isBot
    };
}

function caminarAlPuntoDePartida() {
    if (Object.keys(raceRunners).length === 0) {
        cerrarCarreraIngame();
        return;
    }

    raceState = "WALKING_TO_START";
    document.getElementById("race-status-title").innerText = "A SUS POSICIONES";
    document.getElementById("race-status-sub").innerText = "Las corredoras se acercan al punto de partida...";

    for (let u in raceRunners) {
        let r = raceRunners[u];
        r.element.classList.add("walking-to-start");
        let img = document.getElementById(`ig-img-${u}`);
        if (img) img.src = r.sprites.walkR;
        r.state = "walkR";
        r.element.style.left = START_LINE_X + "px";
    }

    setTimeout(() => {
        iniciarCuentaRegresiva();
    }, 2300);
}

function iniciarCuentaRegresiva() {
    raceState = "COUNTDOWN";
    document.getElementById("race-status-title").innerText = "PREPARADAS";
    document.getElementById("race-status-sub").innerText = "Preparate para escribir en el chat!";

    for (let u in raceRunners) {
        let r = raceRunners[u];
        r.element.classList.remove("walking-to-start");
        let img = document.getElementById(`ig-img-${u}`);
        if (img) img.src = r.sprites.pose;
        r.state = "pose";
    }

    const banner = document.getElementById("race-countdown-banner");
    const pasos = ["3", "2", "1", "YA!"];
    let idx = 0;

    function mostrarPaso() {
        banner.innerText = pasos[idx];
        banner.classList.remove("pop");
        void banner.offsetWidth;
        banner.classList.add("pop");

        if (idx === pasos.length - 1) {
            iniciarCarreraIngame();
            setTimeout(() => {
                banner.classList.remove("pop");
            }, 650);
        } else {
            idx++;
            setTimeout(mostrarPaso, 1000);
        }
    }

    mostrarPaso();
}

function iniciarCarreraIngame() {
    raceState = "RACING";
    raceTimer = 60;

    document.getElementById("ingame-start-line").classList.add("slide-out");
    document.getElementById("race-status-title").innerText = "EN MARCHA!";
    document.getElementById("race-status-sub").innerHTML = `Chatea para acelerar o escribe <span class="cmd-highlight">BOOST</span> cuando te toque!`;

    let now = Date.now();
    for (let u in raceRunners) {
        raceRunners[u].speed = 7;
        raceRunners[u].lastBoost = now - IG_BOOST_COOLDOWN;
        raceRunners[u].state = "runSlow";
        let img = document.getElementById(`ig-img-${u}`);
        if (img) img.src = raceRunners[u].sprites.runSlow;
    }

    if (boostGrantInterval) clearInterval(boostGrantInterval);
    boostGrantInterval = setInterval(() => {
        if (raceState !== "RACING") return;
        otorgarBoostAleatorio();
    }, 8000);

    if (raceInterval) clearInterval(raceInterval);
    raceInterval = setInterval(() => {
        if (raceState === "RACING") {
            raceTimer--;
            actualizarRelojCarrera();
            if (raceTimer <= 0) finalizarCarreraIngame();
        }
    }, 1000);
}

function otorgarBoostAleatorio() {
    let now = Date.now();
    let elegibles = Object.keys(raceRunners).filter(u => {
        let r = raceRunners[u];
        return !r.boostReady && now > r.boostActiveUntil;
    });

    if (elegibles.length === 0) return;

    let elegido = elegibles[Math.floor(Math.random() * elegibles.length)];
    let r = raceRunners[elegido];
    r.boostReady = true;
    r.element.classList.add("boost-ready");

    if (r.isBot) {
        setTimeout(() => {
            if (raceState === "RACING" && r.boostReady) {
                activarBoostEspecial(elegido);
            }
        }, 1500);
    }
}

function activarBoostEspecial(userId) {
    let r = raceRunners[userId];
    if (!r || !r.boostReady) return;

    r.boostReady = false;
    r.boostActiveUntil = Date.now() + SPECIAL_BOOST_DURATION;
    r.speed = 28;

    r.element.classList.remove("boost-ready");
    r.element.classList.add("boost-active");
}

function updateIngameRace() {
    if (raceState !== "RACING") return;

    let maxDist = 0;
    let now = Date.now();
    let someoneReachedGoal = false;

    for (let u in raceRunners) {
        let r = raceRunners[u];

        if (r.isBot && now - r.lastBoost >= IG_BOOST_COOLDOWN && Math.random() < 0.25) {
            r.speed = Math.min(24, r.speed + 11);
            r.lastBoost = now;
        }

        if (now < r.boostActiveUntil) {
            r.speed = 28;
        } else {
            if (r.element.classList.contains("boost-active")) {
                r.element.classList.remove("boost-active");
            }
            if (r.speed > 0.6) {
                r.speed = Math.max(0.6, r.speed - 0.55);
            }
        }

        r.x += r.speed;
        if (r.x > maxDist) maxDist = r.x;
        if (r.x >= GOAL_DISTANCE) someoneReachedGoal = true;
    }

    for (let u in raceRunners) {
        let r = raceRunners[u];
        let leaderScreenX = Math.min(1480, START_LINE_X + (maxDist * 0.65));
        let distanceBehindLeader = maxDist - r.x;
        let screenX = leaderScreenX - (distanceBehindLeader * 1.15);

        r.element.style.left = Math.max(-180, screenX) + "px";

        let targetState = r.speed > 5.5 ? "runFast" : "runSlow";
        if (r.state !== targetState) {
            r.state = targetState;
            let img = document.getElementById(`ig-img-${u}`);
            if (img) img.src = r.sprites[targetState];
        }

        let elapsed = now - r.lastBoost;
        let fill = document.getElementById(`ig-stamina-${u}`);
        if (fill) {
            let pct = Math.min(100, Math.floor((elapsed / IG_BOOST_COOLDOWN) * 100));
            fill.style.height = pct + "%";
            fill.style.backgroundColor = pct >= 100 ? "#76ff03" : "#00e5ff";
        }
    }

    if (someoneReachedGoal) {
        finalizarCarreraIngame();
    }
}

function finalizarCarreraIngame() {
    if (raceState !== "RACING") return;
    raceState = "FINISHING";
    if (raceInterval) clearInterval(raceInterval);
    if (boostGrantInterval) clearInterval(boostGrantInterval);

    document.getElementById("ingame-finish-line").classList.add("show");

    let ordenadas = Object.keys(raceRunners)
        .map(id => ({
            id: id,
            name: raceRunners[id].displayName,
            x: raceRunners[id].x,
            isBot: raceRunners[id].isBot
        }))
        .sort((a, b) => b.x - a.x);

    lastRaceRanking = ordenadas;
    let winnerId = ordenadas.length > 0 ? ordenadas[0].id : null;

    for (let u in raceRunners) {
        raceRunners[u].element.classList.remove("boost-ready", "boost-active");
    }

    setTimeout(() => {
        if (winnerId && raceRunners[winnerId]) {
            let w = raceRunners[winnerId];
            let premioTexto = "";

            if (!w.isBot) {
                asegurarUsuarioDB(winnerId, w.displayName);
                hallOfFame[winnerId].wins += 1;
                if (raceMode === "BET" && racePot > 0) {
                    hallOfFame[winnerId].points += racePot;
                    premioTexto = ` (+${racePot} PTS)`;
                } else {
                    hallOfFame[winnerId].points += 150;
                    premioTexto = ` (+150 PTS)`;
                }
                guardarDatosNube();
            }

            document.getElementById("race-status-title").innerText = `GANADORA: ${w.displayName.toUpperCase()}`;
            document.getElementById("race-status-sub").innerText = w.isBot ? "Carrera de prueba finalizada!" : `Victoria registrada en el Ranking General!${premioTexto}`;
        }

        for (let u in raceRunners) {
            let img = document.getElementById(`ig-img-${u}`);
            if (!img) continue;
            if (u === winnerId) {
                raceRunners[u].element.style.left = "1620px";
                img.src = raceRunners[u].sprites.celebrate;
            } else {
                img.src = raceRunners[u].sprites.stand;
            }
        }

        mostrarTablasTemporales(true);

        setTimeout(() => {
            cerrarCarreraIngame();
        }, 8000);
    }, 650);
}

function cerrarCarreraIngame() {
    if (raceInterval) clearInterval(raceInterval);
    if (boostGrantInterval) clearInterval(boostGrantInterval);
    raceState = "IDLE";
    document.getElementById("ingame-race-wrapper").classList.add("hidden");
    const startLine = document.getElementById("ingame-start-line");
    startLine.classList.remove("visible", "slide-out");
}

function actualizarRelojCarrera() {
    let min = Math.floor(raceTimer / 60).toString().padStart(2, '0');
    let sec = (raceTimer % 60).toString().padStart(2, '0');
    document.getElementById("race-timer").innerText = `${min}:${sec}`;
}

function iniciarDebugCarrera() {
    if (raceState !== "IDLE") cerrarCarreraIngame();
    abrirLobbyCarrera("FREE", 6, "#76ff03");

    const bots = [
        { id: "bot1", name: "Bot_Sky", color: "#00BFFF" },
        { id: "bot2", name: "Bot_Halo", color: "#32CD32" },
        { id: "bot3", name: "Bot_Spe", color: "#FF69B4" },
        { id: "bot4", name: "Bot_Condor", color: "#FF4500" }
    ];

    bots.forEach((b, i) => {
        setTimeout(() => {
            if (raceState === "LOBBY") {
                unirseACarrera(b.id, b.name, b.color, 100, false, true);
            }
        }, (i + 1) * 700);
    });
}

function actualizarTablaUI() {
    const list = document.getElementById("lb-list");
    if (!list) return;

    let sorted = Object.values(hallOfFame).sort((a, b) => b.wins - a.wins).slice(0, 6);
    if (sorted.length === 0) {
        list.innerHTML = `<div class="lb-row"><span>Sin registros aun</span></div>`;
        return;
    }

    let html = "";
    sorted.forEach((u, index) => {
        html += `
            <div class="lb-row">
                <span>${index + 1}. ${u.name}</span>
                <span class="lb-stats">${u.wins}W | ${u.points || 0}P</span>
            </div>
        `;
    });
    list.innerHTML = html;
}

function actualizarTopCarreraUI() {
    const list = document.getElementById("race-lb-list");
    if (!list) return;

    if (lastRaceRanking.length === 0) {
        list.innerHTML = `<div class="lb-row"><span>Sin carrera reciente</span></div>`;
        return;
    }

    let maxDist = Math.max(1, lastRaceRanking[0].x);
    let html = "";
    lastRaceRanking.slice(0, 6).forEach((r, index) => {
        let pct = Math.min(100, Math.round((r.x / maxDist) * 100));
        let label = index === 0 ? "1ST" : `${pct}%`;
        html += `
            <div class="lb-row">
                <span>${index + 1}. ${r.name}</span>
                <span class="lb-stats race-stat">${label}</span>
            </div>
        `;
    });
    list.innerHTML = html;
}

let lbTimeout = null;
function mostrarTablasTemporales(incluirTopCarrera = false) {
    actualizarTablaUI();
    const generalPanel = document.getElementById("leaderboard-panel");
    const racePanel = document.getElementById("race-ranking-panel");

    generalPanel.classList.remove("hidden");

    if (incluirTopCarrera && lastRaceRanking.length > 0) {
        actualizarTopCarreraUI();
        racePanel.classList.remove("hidden");
    } else {
        racePanel.classList.add("hidden");
    }

    if (lbTimeout) clearTimeout(lbTimeout);
    lbTimeout = setTimeout(() => {
        generalPanel.classList.add("hidden");
        racePanel.classList.add("hidden");
    }, 10000);
}

function mostrarTablaTemporal() {
    mostrarTablasTemporales(lastRaceRanking.length > 0);
}
