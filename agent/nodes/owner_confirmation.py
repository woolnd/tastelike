"""사장님이 확인하거나 답할 때까지 기다리는 파일이다.

흐름 멈춤 → 사장님 답 → 다음 단계 흐름이다.
"""

from langgraph.types import interrupt

from shared.state import MenuState


def wait_for_owner(state: MenuState, waiting_for: str) -> dict:
    """흐름을 멈추고 사장님 답을 기다린다."""
    return interrupt(
        waiting_for
    )  # 내부적으로 GraphInterrupt라는 예외를 발생시켜 노드의 실행을 일시정지 시킨다.
