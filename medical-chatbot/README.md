# MediBot - AI Medical Assistant

A professional, full-stack AI-powered medical chatbot built with **Node.js**, **Express**, and the **Groq API**. Features a beautiful, responsive frontend UI with real-time chat.

---

## Features

- AI-powered chat with Groq
- Conversational session memory
- Responsive medical assistant UI
- Built-in rate limiting and security middleware
- Quick-topic health prompts
- Emergency-care guidance

---

## Project Structure

```
medical-chatbot/
├── backend/
│   ├── server.js          # Express server + Groq integration
│   ├── package.json       # Node.js dependencies
│   └── .env.example       # Environment variable template
├── frontend/
│   ├── index.html         # Main HTML page
│   ├── styles.css         # Professional CSS (no frameworks)
│   └── app.js             # Frontend JavaScript
└── README.md
```

---

## Quick Start

### Prerequisites
- **Node.js** v18 or higher
- A **Groq API key** (get one at [console.groq.com](https://console.groq.com/))

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment

```bash
# Copy the example file
copy .env.example .env

# Edit .env and add your API key
notepad .env
```

Your `.env` should look like:
```
GROQ_API_KEY=gsk_your_groq_api_key_here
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

Visit **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## API Endpoints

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

## Configuration

| Variable | Default | Description |
|----------|---------|-------------|
| `GROQ_API_KEY` | *(required)* | Your Groq API key |
| `PORT` | `3000` | Server port |
| `NODE_ENV` | `development` | Environment mode |
| `ALLOWED_ORIGIN` | `*` | CORS allowed origin |

---

## Deployment

### Deploy to Railway
1. Push code to GitHub
2. Connect to [railway.app](https://railway.app)
3. Add `GROQ_API_KEY` as an environment variable
4. Deploy

### Deploy to Render
1. Create new Web Service on [render.com](https://render.com)
2. Set root directory to `backend/`
3. Build command: `npm install`
4. Start command: `node server.js`
5. Add `GROQ_API_KEY` env var

### Deploy to Heroku
```bash
heroku create your-medibot
heroku config:set GROQ_API_KEY=gsk_...
git push heroku main
```

---

## Medical Disclaimer

MediBot is designed to provide **general health information only**. It is **not** a substitute for professional medical advice, diagnosis, or treatment. Always seek the advice of your physician or qualified health provider.

For medical emergencies: **Call 112 (India) or your local emergency number immediately.**

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| AI Model | Groq `llama-3.3-70b-versatile` |
| Backend | Node.js + Express |
| Frontend | Vanilla HTML/CSS/JavaScript |
| Fonts | Google Fonts (DM Serif Display + DM Sans) |
| Security | Helmet.js + express-rate-limit |

---

## License

MIT License - feel free to use and modify for your projects.
