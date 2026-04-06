# ⚽ Sports AI Scout

A full-stack Agentic AI app — **CrewAI + FastAPI backend** with a **React frontend**.

---

## 📁 Project Structure

```
sports-ai-scout/
├── backend/
│   ├── server.py          ← FastAPI + CrewAI agent
│   ├── requirements.txt
│   └── .env               ← Your OpenRouter API key
└── frontend/
    ├── src/
│   │   ├── App.jsx        ← Main React component
│   │   └── main.jsx       ← Entry point
    ├── index.html
    ├── package.json
    └── vite.config.js
```

---

## 🚀 Setup & Run

### 1. Backend (FastAPI + CrewAI)

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start the server
uvicorn server:app --reload --port 8000
```

Backend will run at: **http://localhost:8000**

---

### 2. Frontend (React + Vite)

Open a **new terminal**:

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

Frontend will run at: **http://localhost:5173**

---

## ✅ Usage

1. Start the backend first (`uvicorn server:app --reload --port 8000`)
2. Start the frontend (`npm run dev`)
3. Open **http://localhost:5173** in your browser
4. Type any sports question and press **Enter** or click **▶ ANALYZE**

---

## 🔑 API Key

The OpenRouter API key is pre-configured in `backend/.env`.  
To update it, edit `backend/.env`:

```
OPENROUTER_API_KEY=sk-or-v1-your-key-here
```

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| AI Agent | CrewAI |
| LLM | GPT-3.5-Turbo via OpenRouter |
| Backend | FastAPI + Uvicorn |
| Frontend | React 18 + Vite |
| Styling | Pure CSS-in-JS |
