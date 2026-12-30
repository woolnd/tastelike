FROM pytorch/pytorch:2.5.1-cuda12.4-cudnn9-runtime

WORKDIR /app
RUN pip install --no-cache-dir --upgrade \
    torch torchvision \
    fastapi uvicorn httpx diffusers transformers accelerate sentencepiece protobuf pillow

# 일정 이상 버전이 필요한 dependency 사전 업데이트
RUN pip install --no-cache-dir --upgrade jinja2 brotli
COPY server.py .
CMD ["uvicorn", "server:app", "--host", "0.0.0.0", "--port", "8001"]
