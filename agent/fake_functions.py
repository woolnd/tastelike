"""팀원의 함수가 나오기 전에 김치찌개로 흐름을 이어 보는 가짜 함수 파일이다.

메뉴 읽기 → 재료 짐작 → 질문 만들기 → 답 넣기 → 한국어 설명 흐름이다.
"""

from shared.menu import Ingredient, IngredientQuestion, MenuItem
from shared.state import MenuState


def call_menu_reader(state: MenuState) -> dict:
    """사진을 읽은 것처럼 김치찌개를 돌려준다."""
    return {"menu_items": [MenuItem(menu_item_id="item_01", name="김치찌개", price=9000)]}


def guess_ingredients(menu_items: list[MenuItem]) -> list[MenuItem]:
    """메뉴마다 정해 둔 재료와 맵기를 채운다."""
    guessed_values = {
        "ingredients": [Ingredient(name="두부"), Ingredient(name="새우젓")],
        "spicy_level": 2,
        "is_raw": False,
        "unconfirmed_allergens": ["대두", "새우"],
    }
    return [item.model_copy(update=guessed_values, deep=True) for item in menu_items]


def create_ingredient_questions(menu_items: list[MenuItem]) -> list[IngredientQuestion]:
    """확인 안 된 알레르기마다 질문을 하나씩 만든다."""
    return [
        IngredientQuestion(
            question_id=f"{item.menu_item_id}_{allergen}",
            menu_item_id=item.menu_item_id,
            question_type="allergen",
            subject=allergen,
            question_text=f"{item.name}에 {allergen}이(가) 들어가나요?",
        )
        for item in menu_items
        for allergen in item.unconfirmed_allergens
    ]


def apply_owner_answers(
    menu_items: list[MenuItem], answered_questions: list[IngredientQuestion]
) -> list[MenuItem]:
    """네라고 답한 알레르기는 확정하고, 답이 없는 것은 확인 안 됨으로 남긴다."""
    answered_items = []
    for item in menu_items:
        answers = {
            question.subject: question.answer
            for question in answered_questions
            if question.menu_item_id == item.menu_item_id
        }
        allergens = [name for name in item.unconfirmed_allergens if answers.get(name) == "yes"]
        unconfirmed = [name for name in item.unconfirmed_allergens if answers.get(name) is None]
        answered_items.append(
            item.model_copy(update={"allergens": allergens, "unconfirmed_allergens": unconfirmed})
        )
    return answered_items


def write_korean_descriptions(menu_items: list[MenuItem]) -> list[MenuItem]:
    """메뉴마다 정해 둔 한국어 설명을 넣는다."""
    return [item.model_copy(update={"description": "새콤하고 매운 찌개"}) for item in menu_items]
