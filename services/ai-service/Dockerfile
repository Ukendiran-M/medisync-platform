FROM python:3.11-slim

WORKDIR /app

# No local ffmpeg needed — audio transcription uses OpenAI Whisper cloud API
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]
