const MAX_CHAT_MESSAGES = 14;

function iniciarOverlay(obj) {
    // Listo para recibir mensajes de StreamElements
}

function recibirEvento(obj) {
    if (!obj || !obj.detail) return;
    if (obj.detail.listener !== "message") return;

    const data = obj.detail.event.data;
    const displayName = data.displayName || "Usuario";
    const text = (data.text || "").trim();
    const color = (data.tags && data.tags.color) ? data.tags.color : "#76ff03";

    if (!text) return;
    agregarMensajeChat(displayName, text, color);
}

function agregarMensajeChat(username, text, userColor) {
    const container = document.getElementById("chat-messages");
    if (!container) return;

    const item = document.createElement("div");
    item.className = "chat-item";
    item.style.setProperty("--user-color", userColor);

    const userEl = document.createElement("div");
    userEl.className = "chat-user";
    userEl.textContent = username;

    const textEl = document.createElement("div");
    textEl.className = "chat-text";
    textEl.textContent = text;

    item.appendChild(userEl);
    item.appendChild(textEl);
    container.appendChild(item);

    while (container.children.length > MAX_CHAT_MESSAGES) {
        container.removeChild(container.firstChild);
    }
}
