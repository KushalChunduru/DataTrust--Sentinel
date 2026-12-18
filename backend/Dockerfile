FROM python:3.11-slim

WORKDIR /app

RUN pip install --no-cache-dir fastapi uvicorn[standard]

COPY <<'EOF' /app/main.py
from fastapi import FastAPI

app = FastAPI(title="DataTrust Sentinel API", version="0.0.1-stub")

@app.get("/health")
def health():
    return {"status": "ok", "version": "0.0.1-stub", "detail": "Waiting for 4.3"}
EOF

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
