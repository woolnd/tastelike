"""AI를 실제로 부르지 않고 shared/model_client.py를 시험하는 파일이다.

가짜 답 → generate_text, generate_from_image, generate_json → 결과 확인 흐름이다.
"""

import base64
from io import BytesIO
from unittest.mock import MagicMock

import pytest
from PIL import Image

from shared import model_client

INGREDIENT_SCHEMA = {
    "type": "object",
    "properties": {"ingredients": {"type": "array", "items": {"type": "string"}}},
    "required": ["ingredients"],
}
GOOD_ANSWER = '{"ingredients": ["김치", "돼지고기"]}'


@pytest.fixture
def client(monkeypatch):
    """LiteLLM 대신 쓰는 가짜 연결."""
    fake_client = MagicMock()
    monkeypatch.setattr(model_client, "create_client", lambda: fake_client)
    return fake_client


def chat_answer(text):
    response = MagicMock()
    response.choices[0].message.content = text
    return response


def test_client_does_not_retry(monkeypatch):
    monkeypatch.setenv("LITELLM_BASE_URL", "http://localhost")
    monkeypatch.setenv("LITELLM_API_KEY", "test")

    assert model_client.create_client().max_retries == 0


def test_generate_text(client):
    create = client.chat.completions.create
    create.return_value = chat_answer("김치로 끓인 찌개")

    assert model_client.generate_text("api-model", "설명해 줘") == "김치로 끓인 찌개"
    assert create.call_args.kwargs["model"] == "api-model"
    assert create.call_args.kwargs["messages"][0]["content"] == "설명해 줘"


@pytest.mark.parametrize("empty_answer", ["", None])
def test_empty_answer_is_error(client, empty_answer):
    client.chat.completions.create.return_value = chat_answer(empty_answer)

    with pytest.raises(ValueError):
        model_client.generate_text("api-model", "설명해 줘")
    with pytest.raises(ValueError):
        model_client.generate_from_image("menu-model", "읽어 줘", Image.new("RGB", (4, 4)))


def test_generate_from_image_sends_upright_photo(client):
    """휴대폰처럼 눕혀서 저장한 사진도 바로 세워서 보낸다."""
    create = client.chat.completions.create
    create.return_value = chat_answer("김치찌개 9,000원")
    exif = Image.Exif()
    exif[0x0112] = 6  # 사진 방향: 시계 방향으로 90도 돌려서 봐야 한다
    photo_file = BytesIO()
    Image.new("RGB", (40, 30)).save(photo_file, format="JPEG", exif=exif)

    answer = model_client.generate_from_image("menu-model", "읽어 줘", Image.open(photo_file))

    text_part, image_part = create.call_args.kwargs["messages"][0]["content"]
    header, image_text = image_part["image_url"]["url"].split(",")
    sent_photo = Image.open(BytesIO(base64.b64decode(image_text)))
    assert answer == "김치찌개 9,000원"
    assert text_part["text"] == "읽어 줘"
    assert header == "data:image/jpeg;base64"
    assert sent_photo.format == "JPEG"
    assert sent_photo.size == (30, 40)


def test_generate_from_image_accepts_transparent_photo(client):
    client.chat.completions.create.return_value = chat_answer("김치찌개")

    photo = Image.new("RGBA", (4, 4))
    assert model_client.generate_from_image("menu-model", "읽어 줘", photo) == "김치찌개"


@pytest.mark.parametrize("wrong_answer", ["김치예요", '{"name": "김치"}', None])
def test_generate_json_asks_again_once(client, wrong_answer):
    create = client.chat.completions.create
    create.side_effect = [chat_answer(wrong_answer), chat_answer(GOOD_ANSWER)]

    answer = model_client.generate_json("api-model", "재료를 알려 줘", INGREDIENT_SCHEMA)

    assert answer == {"ingredients": ["김치", "돼지고기"]}
    assert create.call_count == 2


def test_generate_json_fails_after_two_wrong_answers(client):
    create = client.chat.completions.create
    create.return_value = chat_answer("김치예요")

    with pytest.raises(ValueError, match="형식"):
        model_client.generate_json("api-model", "재료를 알려 줘", INGREDIENT_SCHEMA)
    assert create.call_count == 2


def test_generate_json_does_not_retry_connection_error(client):
    create = client.chat.completions.create
    create.side_effect = ConnectionError

    with pytest.raises(ConnectionError):
        model_client.generate_json("api-model", "재료를 알려 줘", INGREDIENT_SCHEMA)
    assert create.call_count == 1


def test_generate_json_uses_web_search_only_when_asked(client):
    client.chat.completions.create.return_value = chat_answer(GOOD_ANSWER)
    client.responses.create.return_value.output_text = GOOD_ANSWER

    model_client.generate_json("api-model", "재료를 알려 줘", INGREDIENT_SCHEMA)
    client.responses.create.assert_not_called()

    answer = model_client.generate_json(
        "api-model", "재료를 알려 줘", INGREDIENT_SCHEMA, use_web_search=True
    )
    assert answer == {"ingredients": ["김치", "돼지고기"]}
    assert client.responses.create.call_args.kwargs["tools"] == [{"type": "web_search"}]
