"""흐름을 시작하고 이어 가는 함수가 멈춘 곳과 실패한 곳을 기억하는지 확인한다.

시작 → 멈춤 → 이어 가기 → 실패 → 실패한 단계부터 다시 하기 흐름이다.
"""

from contextlib import nullcontext

import pytest
from langgraph.checkpoint.memory import InMemorySaver

from agent import graph, runner


@pytest.fixture(autouse=True)
def use_memory(monkeypatch):
    checkpointer = InMemorySaver()  # 테스트에서는 데이터베이스 대신 메모리에 저장한다
    monkeypatch.setattr(runner, "open_checkpointer", lambda: nullcontext(checkpointer))


def test_waiting_for_changes_until_finished():
    state = runner.start_graph("menu", "job_01", {"image_paths": ["menu.jpg"]})
    assert state["waiting_for"] == "menu_and_prices"

    state = runner.resume_graph("menu", "job_01", {"menu_items": state["menu_items"]})
    assert state["waiting_for"] == "ingredient_questions"

    questions = [q.model_copy(update={"answer": "yes"}) for q in state["ingredient_questions"]]
    state = runner.resume_graph("menu", "job_01", {"ingredient_questions": questions})
    assert state["waiting_for"] == "korean_menu"

    state = runner.resume_graph("menu", "job_01", {"menu_items": state["menu_items"]})
    assert state["waiting_for"] is None


def test_failed_step_runs_again_with_owner_changes(monkeypatch):
    state = runner.start_graph("menu", "job_01", {"image_paths": ["menu.jpg"]})
    answer = {"menu_items": [i.model_copy(update={"price": 10000}) for i in state["menu_items"]]}

    def fail(menu_items):
        raise TimeoutError

    with monkeypatch.context() as patch:
        patch.setattr(graph, "guess_ingredients", fail)
        with pytest.raises(TimeoutError):
            runner.resume_graph("menu", "job_01", answer)

    state = runner.resume_graph("menu", "job_01", answer)
    assert state["waiting_for"] == "ingredient_questions"
    assert [item.price for item in state["menu_items"]] == [10000]
