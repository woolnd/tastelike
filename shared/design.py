"""AI가 고른 메뉴판 디자인의 데이터 형식이며 모든 파트가 함께 사용한다."""

from pydantic import BaseModel


class DesignPlan(BaseModel):
    """가게 분위기에 맞춰 AI가 고른 메뉴판 디자인"""

    mood: str  # 가게 분위기. 예: 따뜻한 분식집
    template_name: str  # 배치 틀 이름
    font_name: str  # 글씨체 이름
    colors: list[str]  # 사용할 색 목록
    background_prompt: str = ""  # 배경 그림을 그릴 AI에게 줄 주문서. 디자인을 고를 때 함께 채운다
