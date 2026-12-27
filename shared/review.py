"""손님 리뷰와 설명 수정안의 데이터 형식이며 모든 파트가 함께 사용한다."""

from typing import Literal

from pydantic import BaseModel


class Review(BaseModel):
    """손님이 메뉴나 가게에 남긴 리뷰"""

    review_id: str | None = None  # 리뷰 번호. 서버가 붙인다. 없으면 None
    store_id: str  # 어느 가게의 리뷰인지
    menu_item_id: str | None = None  # 어느 메뉴의 리뷰인지. 가게 전체 리뷰면 None
    dish_id: str | None = None  # 음식 번호. 서버가 채운다. 가게 전체 리뷰면 None
    country_code: str  # 손님의 나라. 예: US
    language_code: str  # 리뷰를 쓴 언어. 예: en
    text: str  # 손님이 쓴 말 그대로
    is_visible: bool = False  # 보여 줘도 되는지. AI가 광고와 욕설을 거르기 전에는 숨긴다


class ReviewSuggestion(BaseModel):
    """같은 의견을 모아 사장님께 보여 주는 설명 수정안"""

    suggestion_id: str | None = None  # 수정안 번호. 서버가 붙인다. 없으면 None
    menu_item_id: str  # 어느 메뉴의 수정안인지
    dish_id: str  # 음식 번호. 메뉴판이 바뀌어도 수정안을 이어 준다
    country_code: str  # 어느 나라 설명을 고칠지. 예: US
    opinion: str  # 손님들의 같은 의견. 예: 짜다
    opinion_count: int  # 같은 의견을 낸 사람 수. 3명 이상일 때만 수정안을 만든다
    review_ids: list[str]  # 이 수정안에 쓴 리뷰 번호. 다음 분석에서 뺀다
    suggested_change: str  # 설명에 반영할 내용. 예: 조금 짠 편이라고 적기
    status: Literal["waiting", "approved", "rejected"] = "waiting"  # 사장님 승인 상태
