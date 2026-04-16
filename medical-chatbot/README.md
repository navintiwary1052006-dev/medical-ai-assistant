# 🏥 MediBot — AI Medical Assistant

A professional, full-stack AI-powered medical chatbot built with **Node.js**, **Express**, and the **Anthropic Claude API**. Features a beautiful, responsive frontend UI with real-time chat.

---

## ✨ Features

- 🤖 **AI-Powered** — Driven by Claude claude-opus-4-5 (Anthropic's latest model)
- 💬 **Conversational** — Maintains full session context across a conversation
- 🎨 **Professional UI** — Clean clinical design with smooth animations
- 📱 **Responsive** — Works perfectly on mobile, tablet, and desktop
- 🚦 **Rate Limited** — Protects your API quota (50 requests / 15 min)
- 🔒 **Secure** — Helmet.js headers, CORS protection, input validation
- ⚡ **Quick Topics** — One-click access to common health questions
- 🚨 **Emergency Guidance** — Always highlights when to seek emergency care

---

## 📁 Project Structure

```
medical-chatbot/
├── backend/
│   ├── server.js          # Express server + Anthropic integration
│   ├── package.json       # Node.js dependencies
│   └── .env.example       # Environment variable template
├── frontend/
│   ├── index.html         # Main HTML page
│   ├── styles.css         # Professional CSS (no frameworks)
│   └── app.js             # Frontend JavaScript
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** v18 or higher
- An **Anthropic API key** (get one at [console.anthropic.com](https://console.anthropic.com/))

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment

```bash
# Copy the example file
cp .env.example .env

# Edit .env and add your API key
nano .env   # or open with any text editor
```

Your `.env` should look like:
```
ANTHROPIC_API_KEY=sk-ant-api03-xxxxxxxx...
PORT=3000
NODE_ENV=development
```

### 3. Start the Server

```bash
# Production
npm start

# Development (auto-restart on file changes)
npm run dev
```

### 4. Open the App

Visit **[http://localhost:3000](http://localhost:3000)** in your browser. 🎉

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET`  | `/api/health` | Server health check |
| `POST` | `/api/session` | Create a new chat session |
| `GET`  | `/api/session/:id` | Get session info |
| `POST` | `/api/chat` | Send a message and get a response |
| `DELETE` | `/api/session/:id/history` | Clear conversation history |

### Example Chat Request

```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "your-session-id",
    "message": "What are the symptoms of high blood pressure?"
  }'
```

---

## ⚙️ Configuration

| Variable | Default | Description |
|----------|---------|-------------|
| `ANTHROPIC_API_KEY` | *(required)* | Your Anthropic API key |
| `PORT` | `3000` | Server port |
| `NODE_ENV` | `development` | Environment mode |
| `ALLOWED_ORIGIN` | `*` | CORS allowed origin |

---

## 🏗️ Deployment

### Deploy to Railway
1. Push code to GitHub
2. Connect to [railway.app](https://railway.app)
3. Add `ANTHROPIC_API_KEY` as an environment variable
4. Deploy! 🚂

### Deploy to Render
1. Create new Web Service on [render.com](https://render.com)
2. Set root directory to `backend/`
3. Build command: `npm install`
4. Start command: `node server.js`
5. Add `ANTHROPIC_API_KEY` env var

### Deploy to Heroku
```bash
heroku create your-medibot
heroku config:set ANTHROPIC_API_KEY=sk-ant-...
git push heroku main
```

---

## ⚠️ Medical Disclaimer

MediBot is designed to provide **general health information only**. It is **not** a substitute for professional medical advice, diagnosis, or treatment. Always seek the advice of your physician or qualified health provider.

For medical emergencies: **Call 112 (India) or your local emergency number immediately.**

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| AI Model | Anthropic Claude claude-opus-4-5 |
| Backend | Node.js + Express |
| Frontend | Vanilla HTML/CSS/JavaScript |
| Fonts | Google Fonts (DM Serif Display + DM Sans) |
| Security | Helmet.js + express-rate-limit |

---

## 📄 License

MIT License — feel free to use and modify for your projects.
