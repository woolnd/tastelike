"""실제 메뉴판에서 읽은 메뉴와 재료의 데이터 형식이며 모든 파트가 함께 사용한다."""

from typing import Literal

from pydantic import BaseModel, Field


class Ingredient(BaseModel):
    """AI가 짐작하고 사장님이 확인하는 메뉴의 재료"""

    name: str  # 재료명
    is_confirmed: bool = False  # 사장님이 확인했는지


class MenuItem(BaseModel):
    """사장님이 확정하면 손님에게 보이는 한국어 메뉴"""

    name: str  # 메뉴명
    price: int | None = None  # 가격(원). 못 읽었으면 None
    spicy_level: int | None = Field(default=None, ge=0, le=3)  # 맵기(0~3). 0은 안 매움, None은 모름
    ingredients: list[Ingredient] = []  # 재료 리스트
    menu_item_id: str | None = None  # 이 메뉴판에서의 메뉴 번호. 서버가 붙인다. 없으면 None
    dish_id: str | None = None  # 음식 번호. 메뉴판이 바뀌어도 그대로다. 서버가 붙인다. 없으면 None
    description: str = ""  # 메뉴 설명(한국어)
    allergens: list[str] = []  # 사장님이 확인한 알레르기
    unconfirmed_allergens: list[str] = []  # 사장님 답을 아직 못 들은 알레르기
    meat_and_seafood: list[str] | None = None  # 고기·해산물 종류. 없으면 빈 목록, None은 모름
    vegetarian_type: Literal["vegan", "vegetarian", "none"] | None = (
        None  # 채식 종류. 확정할 때 코드가 재료를 보고 정한다. none은 채식 아님, None은 모름
    )
    is_raw: bool | None = None  # 날것인지. None은 모름
    photo_url: str | None = None  # 음식 사진 주소. 없으면 None
    is_confirmed: bool = False  # 사장님이 확정한 메뉴인지. True만 손님에게 보인다


class IngredientQuestion(BaseModel):
    """알레르기와 고기·해산물을 사장님께 묻는 질문. 채식인지는 묻지 않는다"""

    question_id: str | None = None  # 질문 번호. 서버가 붙인다. 없으면 None
    menu_item_id: str  # 어느 메뉴의 질문인지
    question_type: Literal["allergen", "meat_and_seafood"]  # 질문 종류
    subject: str  # 무엇을 묻는지. 예: 새우, 돼지고기
    question_text: str  # 사장님께 보여줄 질문
    answer: Literal["yes", "no"] | None = None  # 사장님 답. 아직 못 들었으면 None
