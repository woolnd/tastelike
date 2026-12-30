"""FLUX.2로 배경 그림을 그리는 서버 파일이다.

모델 켜기 → 주문서 받기 → 그림 그리기 → PNG로 돌려주기 흐름이다.
"""

import asyncio
import gc
import os
import traceback
import uuid
import torch
import httpx
import httpx2._decoders as _httpx2_decoders
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from diffusers import Flux2KleinPipeline

# 함수 충돌해결(brotli)
def _safe_brotli_decode(self, data: bytes):
    if not data:
        return
    self.seen_data = True
    decompressed = self._decompress(data)
    if decompressed:
        yield decompressed

_httpx2_decoders.BrotliDecoder.decode = _safe_brotli_decode


app = FastAPI()
gpu_lock = asyncio.Lock()

VLLM_URL = os.getenv("VLLM_URL", "http://vllm-service:8000")
MODEL_ID = os.getenv("FLUX_MODEL_ID", "black-forest-labs/FLUX.2-klein-4B")
OUTPUT_DIR = os.getenv("FILE_STORAGE_PATH", "/data/matpuri")

class GenerateRequest(BaseModel):
    prompt: str
    width: int = 1024
    height: int = 1024

@app.get("/health")
async def health():
    return {"status": "ok"}

async def sleep_vllm():
    async with httpx.AsyncClient(timeout=60.0) as client:
        res = await client.post(f"{VLLM_URL}/sleep", params={"level": 2})
        res.raise_for_status()

async def wake_vllm():
    async with httpx.AsyncClient(timeout=180.0) as client:
        res = await client.post(f"{VLLM_URL}/wake_up", params={"tags": "weights"})
        res.raise_for_status()
        res = await client.post(
            f"{VLLM_URL}/collective_rpc",
            json={"method": "reload_weights"},
        )
        res.raise_for_status()
        res = await client.post(f"{VLLM_URL}/wake_up", params={"tags": "kv_cache"})
        res.raise_for_status()
        res = await client.post(f"{VLLM_URL}/reset_prefix_cache")
        res.raise_for_status()

def run_flux_sync(prompt: str, width: int, height: int) -> str:
    pipe = None
    try:
        pipe = Flux2KleinPipeline.from_pretrained(
            MODEL_ID,
            dtype=torch.bfloat16,
        ).to("cuda")

        image = pipe(
            prompt=prompt,
            width=width,
            height=height,
            num_inference_steps=4,
        ).images[0]

        os.makedirs(OUTPUT_DIR, exist_ok=True)
        file_path = os.path.join(OUTPUT_DIR, f"bg_{uuid.uuid4().hex[:8]}.png")
        image.save(file_path)
        return file_path
    finally:
        if pipe is not None:
            del pipe
        gc.collect()
        if torch.cuda.is_available():
            torch.cuda.empty_cache()
            torch.cuda.ipc_collect()

@app.post("/generate")
async def generate(req: GenerateRequest):
    async with gpu_lock:
        try:
            await sleep_vllm()
            file_path = await asyncio.to_thread(
                run_flux_sync, req.prompt, req.width, req.height
            )
            return {"image_path": file_path}
        except Exception as e:
            traceback.print_exc()
            raise HTTPException(status_code=500, detail=str(e))
        finally:
            await wake_vllm()

