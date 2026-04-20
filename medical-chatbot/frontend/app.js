/* ─────────────────────────────────────────────────────────────────────────────
   MediBot — Frontend Application Logic
   ───────────────────────────────────────────────────────────────────────────── */
function resolveApiBase() {
  const metaApiBase = document
    .querySelector('meta[name="medibot-api-base"]')
    ?.getAttribute("content")
    ?.trim();

  if (metaApiBase) return metaApiBase.replace(/\/$/, "");

  const { protocol, hostname, port, origin } = window.location;
  const isHttp = protocol === "http:" || protocol === "https:";
  const isBackendOrigin =
    isHttp &&
    (port === "3000" || (origin === "http://127.0.0.1:3000") || (origin === "http://localhost:3000"));

  if (isBackendOrigin) return origin;

  if (hostname === "127.0.0.1" || hostname === "localhost" || protocol === "file:") {
    return "http://127.0.0.1:3000";
  }

  return origin;
}

const API_BASE = resolveApiBase();

// ── DOM Elements ──────────────────────────────────────────────────────────────
const chatArea         = document.getElementById("chatArea");
const messagesContainer = document.getElementById("messagesContainer");
const welcomeScreen    = document.getElementById("welcomeScreen");
const messageInput     = document.getElementById("messageInput");
const sendBtn          = document.getElementById("sendBtn");
const charCount        = document.getElementById("charCount");
const clearBtn         = document.getElementById("clearBtn");
const menuBtn          = document.getElementById("menuBtn");
const sidebar          = document.getElementById("sidebar");
const sidebarClose     = document.getElementById("sidebarClose");
const overlay          = document.getElementById("overlay");

// ── State ─────────────────────────────────────────────────────────────────────
let sessionId = null;
let isLoading = false;

// ── Markdown Parser (lightweight) ─────────────────────────────────────────────
function parseMarkdown(text) {
  return text
    // Escape HTML
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    // Headers
    .replace(/^### (.+)$/gm, "<h3>$1</h3>")
    .replace(/^## (.+)$/gm,  "<h2>$1</h2>")
    .replace(/^# (.+)$/gm,   "<h1>$1</h1>")
    // Bold and italic
    .replace(/\*\*\*(.+?)\*\*\*/g, "<strong><em>$1</em></strong>")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    // Code
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    // Horizontal rule
    .replace(/^---$/gm, "<hr>")
    // Blockquote
    .replace(/^&gt; (.+)$/gm, "<blockquote>$1</blockquote>")
    // Unordered list items
    .replace(/^\s*[-*] (.+)$/gm, "<li>$1</li>")
    // Ordered list items
    .replace(/^\s*\d+\. (.+)$/gm, "<li>$1</li>")
    // Wrap consecutive <li> in <ul>
    .replace(/(<li>.*<\/li>\n?)+/g, (match) => {
      const items = match.trim();
      return `<ul>${items}</ul>`;
    })
    // Paragraphs (lines separated by blank lines)
    .replace(/\n\n/g, "</p><p>")
    .replace(/\n/g, "<br>")
    // Wrap in paragraph if not already block element
    .replace(/^(?!<[hH\d]|<ul|<ol|<li|<hr|<blockquote)(.+)/, "<p>$1</p>")
    // Clean up
    .replace(/<p><\/p>/g, "")
    .replace(/<br>(<\/?(ul|ol|li|h[1-6]|blockquote|hr))/g, "$1");
}

// ── Time Format ───────────────────────────────────────────────────────────────
function formatTime(date = new Date()) {
  return date.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
}

// ── Get User Initials ─────────────────────────────────────────────────────────
function getUserInitials() { return "You"; }

// ── Session Management ────────────────────────────────────────────────────────
async function initSession() {
  try {
    const stored = sessionStorage.getItem("medibot_session");
    if (stored) {
      // Verify it's still valid
      const res = await fetch(`${API_BASE}/api/session/${stored}`);
      if (res.ok) { sessionId = stored; return; }
    }
  } catch (e) { /* ignore */ }

  try {
    const res = await fetch(`${API_BASE}/api/session`, { method: "POST" });
    const data = await res.json();
    sessionId = data.sessionId;
    sessionStorage.setItem("medibot_session", sessionId);
  } catch (e) {
    console.error("Failed to create session:", e);
    showError(`Could not connect to ${API_BASE}. Start the backend server and try again.`);
  }
}

// ── Show/Hide Welcome ─────────────────────────────────────────────────────────
function hideWelcome() {
  if (welcomeScreen.style.display !== "none") {
    welcomeScreen.style.opacity = "0";
    welcomeScreen.style.transform = "scale(.97)";
    welcomeScreen.style.transition = "all .2s ease";
    setTimeout(() => { welcomeScreen.style.display = "none"; }, 200);
  }
}

// ── Render User Message ───────────────────────────────────────────────────────
function appendUserMessage(text) {
  hideWelcome();
  const div = document.createElement("div");
  div.className = "message user";
  div.innerHTML = `
    <div class="msg-avatar">You</div>
    <div class="msg-body">
      <div class="msg-meta">
        <span class="msg-name">You</span>
        <span class="msg-time">${formatTime()}</span>
      </div>
      <div class="msg-bubble">${text.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}</div>
    </div>
  `;
  messagesContainer.appendChild(div);
  scrollToBottom();
  return div;
}

// ── Render Bot Message ────────────────────────────────────────────────────────
function appendBotMessage(text) {
  const div = document.createElement("div");
  div.className = "message bot";
  div.innerHTML = `
    <div class="msg-avatar">🩺</div>
    <div class="msg-body">
      <div class="msg-meta">
        <span class="msg-name">MediBot</span>
        <span class="msg-time">${formatTime()}</span>
      </div>
      <div class="msg-bubble">${parseMarkdown(text)}</div>
    </div>
  `;
  messagesContainer.appendChild(div);
  scrollToBottom();
  return div;
}

// ── Typing Indicator ──────────────────────────────────────────────────────────
function showTyping() {
  const div = document.createElement("div");
  div.className = "message bot typing-indicator";
  div.id = "typingIndicator";
  div.innerHTML = `
    <div class="msg-avatar">🩺</div>
    <div class="msg-body">
      <div class="msg-bubble">
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
      </div>
    </div>
  `;
  messagesContainer.appendChild(div);
  scrollToBottom();
}

function hideTyping() {
  const el = document.getElementById("typingIndicator");
  if (el) el.remove();
}

// ── Error Banner ──────────────────────────────────────────────────────────────
function showError(message) {
  const div = document.createElement("div");
  div.className = "error-banner";
  div.innerHTML = `<span>⚠️</span><span>${message}</span>`;
  messagesContainer.appendChild(div);
  scrollToBottom();
  setTimeout(() => div.remove(), 8000);
}

// ── Scroll ────────────────────────────────────────────────────────────────────
function scrollToBottom() {
  requestAnimationFrame(() => {
    chatArea.scrollTop = chatArea.scrollHeight;
  });
}

// ── Send Message ──────────────────────────────────────────────────────────────
async function sendMessage(text) {
  text = text.trim();
  if (!text || isLoading) return;
  if (!sessionId) {
    showError("Session not initialized. Please refresh the page.");
    return;
  }

  isLoading = true;
  sendBtn.disabled = true;
  messageInput.disabled = true;
  messageInput.value = "";
  updateCharCount("");

  appendUserMessage(text);
  showTyping();

  try {
    const res = await fetch(`${API_BASE}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: text, sessionId }),
    });

    hideTyping();

    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: "Unknown error" }));
      showError(err.error || `Server error (${res.status}). Please try again.`);
      return;
    }

    const data = await res.json();
    appendBotMessage(data.reply);
  } catch (err) {
    hideTyping();
    console.error("Chat error:", err);
    showError("Network error. Please check your connection and try again.");
  } finally {
    isLoading = false;
    sendBtn.disabled = true;
    messageInput.disabled = false;
    messageInput.focus();
    autoResize();
  }
}

// ── Clear Conversation ────────────────────────────────────────────────────────
async function clearConversation() {
  if (!sessionId) return;
  if (messagesContainer.children.length === 0) return;

  if (!confirm("Clear the entire conversation? This cannot be undone.")) return;

  try {
    await fetch(`${API_BASE}/api/session/${sessionId}/history`, {
      method: "DELETE",
    });
  } catch (e) { /* ignore */ }

  messagesContainer.innerHTML = "";
  welcomeScreen.style.display = "";
  welcomeScreen.style.opacity = "";
  welcomeScreen.style.transform = "";
}

// ── Input Handling ────────────────────────────────────────────────────────────
function updateCharCount(value) {
  const len = value.length;
  charCount.textContent = `${len}/2000`;
  charCount.style.color = len > 1800 ? "var(--warn)" : "";
  sendBtn.disabled = len === 0 || isLoading;
}

function autoResize() {
  messageInput.style.height = "auto";
  messageInput.style.height = Math.min(messageInput.scrollHeight, 140) + "px";
}

messageInput.addEventListener("input", () => {
  updateCharCount(messageInput.value);
  autoResize();
});

messageInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    if (!sendBtn.disabled) sendMessage(messageInput.value);
  }
});

sendBtn.addEventListener("click", () => {
  if (!sendBtn.disabled) sendMessage(messageInput.value);
});

// ── Sidebar ───────────────────────────────────────────────────────────────────
function openSidebar() {
  sidebar.classList.add("open");
  overlay.classList.add("visible");
  document.body.style.overflow = "hidden";
}
function closeSidebar() {
  sidebar.classList.remove("open");
  overlay.classList.remove("visible");
  document.body.style.overflow = "";
}

menuBtn.addEventListener("click", openSidebar);
sidebarClose.addEventListener("click", closeSidebar);
overlay.addEventListener("click", closeSidebar);

// ── Topic Chips ───────────────────────────────────────────────────────────────
document.querySelectorAll(".topic-chip, .welcome-card").forEach((el) => {
  el.addEventListener("click", () => {
    const topic = el.dataset.topic;
    if (topic) {
      closeSidebar();
      messageInput.value = topic;
      updateCharCount(topic);
      autoResize();
      messageInput.focus();
      sendMessage(topic);
    }
  });
});

// ── Clear Button ──────────────────────────────────────────────────────────────
clearBtn.addEventListener("click", clearConversation);

// ── Init ──────────────────────────────────────────────────────────────────────
(async function init() {
  await initSession();
  messageInput.focus();

  // Warm greeting after short delay
  setTimeout(() => {
    if (messagesContainer.children.length === 0) {
      appendBotMessage(
        "👋 **Welcome to MediBot!** I'm your AI-powered medical assistant.\n\n" +
        "I can help you understand symptoms, learn about health conditions, " +
        "get wellness advice, and prepare for doctor visits.\n\n" +
        "**How can I assist your health journey today?**\n\n" +
        "*Remember: I provide general health information — for emergencies, always call **112** or visit your nearest ER.*"
      );
    }
  }, 600);
})();
