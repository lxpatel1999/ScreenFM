# MVP entry point for ScreenFM backend
# - Captures screen, runs OCR, infers topics, redacts PII, streams sanitized events

import asyncio
import mss
import pytesseract
import websockets
from presidio_analyzer import AnalyzerEngine
from presidio_anonymizer import AnonymizerEngine


# --- Ollama LLM integration stub ---
import requests
import json

def infer_topics_with_ollama(text):
    """
    Calls local Ollama API to infer topic and difficulty from sanitized text.
    Requires Ollama running locally with a suitable model (e.g., llama3, mistral, etc).
    """
    try:
        # Customize the prompt for your use case
        prompt = f"""
        Given the following screen text, infer the main topic and estimate the difficulty (easy/medium/hard):\n\n{text}\n\nRespond as JSON: {{\"topic\": <topic>, \"difficulty\": <difficulty>}}
        """
        response = requests.post(
            "http://localhost:11434/api/generate",
            json={
                "model": "llama3",  # Change to your preferred local model
                "prompt": prompt,
                "stream": False
            },
            timeout=10
        )
        response.raise_for_status()
        result = response.json()
        # Ollama returns {"response": "..."}
        content = result.get("response", "{}")
        # Try to parse JSON from the model's response
        start = content.find('{')
        end = content.rfind('}') + 1
        if start != -1 and end != -1:
            parsed = json.loads(content[start:end])
            return parsed
        return {"topic": "unknown", "difficulty": "unknown"}
    except Exception as e:
        print(f"Ollama inference error: {e}")
        return {"topic": "error", "difficulty": "error"}

# --- Azure OpenAI Realtime integration stub (for narration) ---
def send_to_azure_openai(topic_event):
    # TODO: Implement WebRTC/DataChannel client to Azure OpenAI Realtime
    # This is a stub for future integration
    pass

async def capture_and_stream(websocket, path):
    analyzer = AnalyzerEngine()
    anonymizer = AnonymizerEngine()
    with mss.mss() as sct:
        monitor = sct.monitors[1]  # Full screen; customize for region
        while True:
            sct_img = sct.grab(monitor)
            # Convert to PIL Image for pytesseract
            from PIL import Image
            img = Image.frombytes('RGB', sct_img.size, sct_img.rgb)
            text = pytesseract.image_to_string(img)
            # PII detection & redaction
            results = analyzer.analyze(text=text, entities=[], language='en')
            anonymized = anonymizer.anonymize(text=text, analyzer_results=results)
            sanitized_text = anonymized.text
            # --- Ollama topic inference ---
            topic_info = infer_topics_with_ollama(sanitized_text)
            topic_event = {"sanitized_text": sanitized_text, **topic_info}
            # --- Azure OpenAI Realtime stub ---
            send_to_azure_openai(topic_event)
            await websocket.send(str(topic_event))
            await asyncio.sleep(1)

async def main():
    async with websockets.serve(capture_and_stream, "localhost", 8765):
        await asyncio.Future()  # run forever

if __name__ == "__main__":
    asyncio.run(main())
