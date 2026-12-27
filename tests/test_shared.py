"""김치찌개 예시 데이터와 알레르기 이름표가 정해 둔 형식에 맞는지 확인한다."""

import json
from pathlib import Path

import pytest

from shared.country_menu import CountryMenuItem
from shared.labels import ALLERGENS, LABELS, VERIFIED_LANGUAGES, get_label
from shared.menu import MenuItem

EXAMPLE = json.loads(Path("shared/examples/kimchi_jjigae.json").read_text(encoding="utf-8"))


def test_example_matches_data_format():
    menu_item = MenuItem(**EXAMPLE["menu_item"])
    country_menu_item = CountryMenuItem(**EXAMPLE["country_menu_item"])

    # 이름이 틀리거나 빠진 항목이 있으면 예시와 달라진다
    assert menu_item.model_dump() == EXAMPLE["menu_item"]
    assert country_menu_item.model_dump() == EXAMPLE["country_menu_item"]
    assert country_menu_item.menu_item_id == menu_item.menu_item_id


def test_example_names_are_in_labels():
    menu_item = MenuItem(**EXAMPLE["menu_item"])

    assert set(menu_item.allergens + menu_item.unconfirmed_allergens) <= set(ALLERGENS)
    assert [get_label(name, "en") for name in menu_item.meat_and_seafood] == ["Pork", "Seafood"]


def test_every_language_has_all_labels():
    assert len(ALLERGENS) == 23
    assert set(ALLERGENS) <= set(LABELS["en"])
    for language_code, labels in LABELS.items():
        assert set(labels) == set(LABELS["en"]), language_code
        assert all(labels.values()), language_code
    assert VERIFIED_LANGUAGES <= set(LABELS)


def test_get_label():
    assert get_label("대두", "en") == "Soy"
    assert get_label("돼지고기", "zh") == "猪肉"
    assert get_label("돼지고기", "zh-TW") == "豬肉"  # 번체는 간체와 따로 둔다
    assert get_label("대두", "ko") == "대두"
    assert get_label("대두", "it") == "Soy"  # 준비하지 않은 언어는 영어로
    with pytest.raises(KeyError):
        get_label("콩", "en")  # 이름표에 없는 이름은 조용히 넘기지 않는다
