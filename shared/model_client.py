"""LiteLLM으로 AI 모델을 부르는 파일이며 모든 파트가 함께 사용한다.

프롬프트 → LiteLLM → menu-model이나 api-model → 모델의 답 흐름이다.
"""

import base64
import json
import os
from io import BytesIO

from jsonschema import ValidationError, validate
from openai import OpenAI
from PIL import Image, ImageOps


def create_client() -> OpenAI:
    """LiteLLM에 연결한다."""
    return OpenAI(
        base_url=os.environ["LITELLM_BASE_URL"],
        api_key=os.environ["LITELLM_API_KEY"],
        max_retries=0,  # 재시도는 에이전트 흐름이 맡는다.
    )


def generate_text(model_name: str, prompt: str) -> str:
    """프롬프트를 모델에게 보내고, 답을 글로 돌려준다."""
    response = create_client().chat.completions.create(
        model=model_name, messages=[{"role": "user", "content": prompt}]
    )
    answer = response.choices[0].message.content
    if not answer:
        raise ValueError("모델이 빈 답을 돌려줬다.")
    return answer


def generate_from_image(model_name: str, prompt: str, image: Image.Image) -> str:
    """사진과 프롬프트를 모델에게 보내고, 답을 글로 돌려준다."""

    # 사진의 회전 정보를 바로잡고 메모리에 JPEG로 저장한 뒤, 전송용 문자열(base64)로 바꾼다.
    buffer = BytesIO()
    image = ImageOps.exif_transpose(image)
    image.convert("RGB").save(buffer, format="JPEG")
    image_text = base64.b64encode(buffer.getvalue()).decode()

    response = create_client().chat.completions.create(
        model=model_name,
        messages=[
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": prompt},
                    {
                        "type": "image_url",
                        "image_url": {"url": f"data:image/jpeg;base64,{image_text}"},
                    },
                ],
            }
        ],
    )

    answer = response.choices[0].message.content
    if not answer:
        raise ValueError("모델이 빈 답을 돌려줬다.")
    return answer


def generate_json(
    model_name: str, prompt: str, output_schema: dict, use_web_search: bool = False
) -> dict:
    """정해진 형식의 답을 받는다. 형식이 틀리면 한 번 더 시킨다."""
    for _ in range(2):
        if use_web_search:
            response = create_client().responses.create(
                model=model_name,
                input=prompt,
                tools=[{"type": "web_search"}],
                text={"format": {"type": "json_schema", "name": "answer", "schema": output_schema}},
            )
            answer_text = response.output_text
        else:
            response = create_client().chat.completions.create(
                model=model_name,
                messages=[{"role": "user", "content": prompt}],
                response_format={
                    "type": "json_schema",
                    "json_schema": {"name": "answer", "schema": output_schema},
                },
            )
            answer_text = response.choices[0].message.content
        try:
            answer = json.loads(answer_text or "")
            validate(answer, output_schema)
            return answer
        except (json.JSONDecodeError, ValidationError) as error:
            last_error = error
    raise ValueError("모델의 답이 정해진 형식과 다르다.") from last_error
