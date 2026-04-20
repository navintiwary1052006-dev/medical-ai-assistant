const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, ".env") });
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const Groq = require("groq-sdk");
const { v4: uuidv4 } = require("uuid");

const app = express();
const PORT = process.env.PORT || 3000;

if (!process.env.GROQ_API_KEY) {
  console.error("Missing GROQ_API_KEY. Add it to medical-chatbot/backend/.env");
  process.exit(1);
}

// ── Groq Client ─────────────────────────────────────────
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

// ── Middleware ──────────────────────────────────────────
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: process.env.ALLOWED_ORIGIN || "*" }));
app.use(express.json({ limit: "10kb" }));
app.use(morgan("dev"));

// Serve frontend (important for deployment)
app.use(express.static(path.join(__dirname, "../frontend")));

// ── Rate Limiter ────────────────────────────────────────
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
});
app.use("/api/chat", limiter);

// ── Session Store ───────────────────────────────────────
const sessions = new Map();
const SESSION_TTL = 30 * 60 * 1000;

function createSession() {
  const id = uuidv4();
  sessions.set(id, {
    id,
    messages: [],
    lastActive: Date.now(),
  });
  return id;
}

function getSession(id) {
  const session = sessions.get(id);
  if (!session) return null;

  if (Date.now() - session.lastActive > SESSION_TTL) {
    sessions.delete(id);
    return null;
  }

  session.lastActive = Date.now();
  return session;
}

// ── SYSTEM PROMPT ───────────────────────────────────────
const SYSTEM_PROMPT = `
You are MediBot, a helpful AI medical assistant.

- Be clear, simple, and helpful
- Do NOT diagnose
- Suggest doctor consultation
- Highlight emergency symptoms
- Use bullet points when helpful
`;

// ── ROUTES ──────────────────────────────────────────────

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// Create session
app.post("/api/session", (req, res) => {
  const sessionId = createSession();
  res.json({ sessionId });
});

// Validate session
app.get("/api/session/:id", (req, res) => {
  const session = getSession(req.params.id);
  if (!session) return res.status(404).json({ error: "Invalid session" });
  res.json({ sessionId: session.id });
});

// Chat endpoint
app.post("/api/chat", async (req, res) => {
  const { message, sessionId } = req.body;

  if (!message || !sessionId) {
    return res.status(400).json({ error: "Missing message or sessionId" });
  }

  const session = getSession(sessionId);
  if (!session) {
    return res.status(404).json({ error: "Session expired" });
  }

  session.messages.push({ role: "user", content: message });

  try {
    const response = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        ...session.messages,
      ],
      max_tokens: 800,
    });

    const reply = response.choices[0].message.content;

    session.messages.push({ role: "assistant", content: reply });

    res.json({ reply });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "AI response failed" });
  }
});

// Clear chat
app.delete("/api/session/:id/history", (req, res) => {
  const session = getSession(req.params.id);
  if (!session) return res.status(404).json({ error: "Session not found" });

  session.messages = [];
  res.json({ message: "Cleared" });
});

// Serve frontend
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/index.html"));
});

// ── START SERVER ────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
