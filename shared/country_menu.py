"""메뉴를 나라별로 풀어 쓴 데이터 형식이며 모든 파트가 함께 사용한다."""

from pydantic import BaseModel


class WaitingChange(BaseModel):
    """AI가 다시 써서 사장님 확인을 기다리는 새 설명"""

    name: str  # 소리 나는 대로 쓴 이름. 예: Kimchi-jjigae
    similar_food: str = ""  # 그 나라의 비슷한 음식. 한국어 메뉴판이면 비운다
    difference: str = ""  # 비슷한 음식과 다른 점. 한국어 메뉴판이면 비운다
    description: str  # 손님이 읽을 설명
    korean_explanation: str = ""  # 사장님이 확인할 한국어 풀이. 설명을 쓴 다음 단계에서 채운다


class CountryMenuItem(BaseModel):
    """그 나라 손님에게 맞춰 쓴 메뉴 설명"""

    country_menu_item_id: str | None = None  # 나라별 메뉴 번호. 서버가 붙인다. 없으면 None
    menu_item_id: str  # 어느 한국어 메뉴의 설명인지
    country_code: str  # 나라. 예: US
    language_code: str  # 언어. 예: en
    name: str  # 소리 나는 대로 쓴 이름. 손님이 주문할 때 쓴다
    similar_food: str = ""  # 그 나라의 비슷한 음식. 한국어 메뉴판이면 비운다
    difference: str = ""  # 비슷한 음식과 다른 점. 한국어 메뉴판이면 비운다
    description: str  # 손님이 읽을 설명
    korean_explanation: str = ""  # 사장님이 확인할 한국어 풀이. 설명을 쓴 다음 단계에서 채운다
    waiting_change: WaitingChange | None = None  # 사장님 확인을 기다리는 새 설명. 없으면 None
