"""에이전트의 단계들이 주고받는 상태의 데이터 형식이며 모든 파트가 함께 사용한다.

흐름: 메뉴 인식 → 나라별 설명 → 디자인 → 게시 → 리뷰
"""

from typing import Literal, TypedDict

from shared.country_menu import CountryMenuItem
from shared.menu import IngredientQuestion, MenuItem
from shared.review import Review, ReviewSuggestion


class MenuState(TypedDict, total=False):
    """단계마다 필요한 값만 꺼내 쓰고 바뀐 값만 돌려주는 공유 상태"""

    # 메뉴 인식
    job_id: str  # 작업 번호
    store_id: str  # 가게 번호
    menu_board_id: str  # 메뉴판 번호
    image_paths: list[str]  # 올린 메뉴판 사진들의 위치. 최대 5장
    menu_items: list[MenuItem]  # 한국어 메뉴 목록
    ingredient_questions: list[IngredientQuestion]  # 사장님께 물을 재료 질문
    waiting_for: str | None  # 사장님의 어떤 확인을 기다리는지. 없으면 None

    # 나라별 설명
    country_code: str  # 나라. 예: US
    language_code: str  # 언어. 예: en
    country_menu_items: list[CountryMenuItem]  # 나라별 메뉴 설명

    # 디자인과 게시
    store_name: str  # 가게 이름
    store_photo_path: str | None  # 가게 사진의 위치. 없으면 None
    mood: str  # 가게 분위기
    paper_size: Literal["A4", "A3", "TABLE"]  # 종이 크기. TABLE은 테이블용 작은 메뉴판
    pdf_path: str  # 완성된 PDF의 위치
    preview_path: str  # 미리보기 그림의 위치
    customer_url: str  # 손님 화면 주소
    qr_code_url: str  # QR 그림 주소

    # 리뷰
    review_task: Literal["filter", "analyze", "rewrite"]  # 리뷰 거르기, 수정안 만들기, 다시 쓰기
    reviews: list[Review]  # 살펴볼 리뷰
    is_visible: bool  # 거른 결과. 손님에게 보여 줘도 되는지
    review_suggestions: list[ReviewSuggestion]  # 새로 만들었거나 승인한 수정안
