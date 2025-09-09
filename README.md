# ScreenFM

A privacy-first, local podcast-style live commentary tool based on your screen activity.

## Features
- Local screen capture and OCR (Tesseract)
- Local LLM topic inference (Ollama)
- PII redaction (Presidio)
- Streams sanitized topics to browser for live narration (Azure OpenAI Realtime)

## Prerequisites
- Windows (tested)
- Python 3.10+
- Node.js 18+
- Tesseract OCR (add to PATH)
- Ollama (local LLM, e.g., llama3, mistral)
- Azure OpenAI Realtime deployment + API key
## Ollama Setup

1. Install Ollama from https://ollama.com/download and start it.
2. Pull a suitable model (e.g., llama3):
	```powershell
	ollama pull llama3
	```
3. The backend expects Ollama to be running at `http://localhost:11434` with a model named `llama3` (edit `main.py` to change model).

## Azure OpenAI Realtime Integration (Outline)

- The backend includes a stub for sending topic events to Azure OpenAI Realtime (see `send_to_azure_openai` in `main.py`).
- Full integration requires a browser-side WebRTC client and Azure OpenAI DataChannel setup.
- See Azure documentation for deploying and connecting to the Realtime API.

## Project Structure
- `backend/` — Python backend (screen capture, OCR, LLM, PII redaction, WebSocket server)
- `frontend/` — Node.js/JS frontend (WebSocket client, WebRTC, UI)

## Quickstart

### 1. Backend Setup
```powershell
cd backend
pip install -r requirements.txt
```

### 2. Frontend Setup
```powershell
cd frontend
npm install
```

### 3. Running the App

#### Start backend (Python):
```powershell
python main.py
```

#### Start frontend (Node.js):
```powershell
node server.js
```

#### Open the frontend in your browser (see frontend/server.js for port)

---

## Notes
- Tesseract must be installed and added to your PATH.
- Ollama must be running locally for LLM topic inference.
- Azure OpenAI Realtime and API key required for narration (see frontend for config).

---

This is an MVP. See backend/main.py and frontend/ for details and extension points.