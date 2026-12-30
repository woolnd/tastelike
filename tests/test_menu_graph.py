"""메뉴판 흐름이 사장님 확인에서 멈췄다가 끝까지 이어지는지 확인한다.

시작 → 메뉴 확인 → 재료 질문 답변 → 한국어 메뉴판 확정 흐름이다.
"""

from langgraph.checkpoint.memory import InMemorySaver
from langgraph.types import Command

from agent.graph import build_menu_graph
from shared.menu import MenuItem

CONFIG = {"configurable": {"thread_id": "job_01"}}


def create_graph():
    graph = build_menu_graph()
    graph.checkpointer = InMemorySaver()  # 테스트에서는 멈춘 곳을 메모리에 저장한다
    return graph


def get_waiting_for(state):
    return state["__interrupt__"][0].value


def test_menu_graph_stops_three_times_and_keeps_owner_changes():
    graph = create_graph()

    state = graph.invoke({"image_paths": ["menu.jpg"]}, CONFIG)
    assert get_waiting_for(state) == "menu_and_prices"

    # 사장님이 가격을 고친다
    menu_items = [item.model_copy(update={"price": 10000}) for item in state["menu_items"]]
    state = graph.invoke(Command(resume={"menu_items": menu_items}), CONFIG)
    assert get_waiting_for(state) == "ingredient_questions"

    # 대두는 네, 새우는 아니오라고 답한다
    answers = {"대두": "yes", "새우": "no"}
    questions = [
        question.model_copy(update={"answer": answers[question.subject]})
        for question in state["ingredient_questions"]
    ]
    state = graph.invoke(Command(resume={"ingredient_questions": questions}), CONFIG)
    assert get_waiting_for(state) == "korean_menu"

    # 사장님이 설명을 고쳐서 확정한다
    menu_items = [
        item.model_copy(update={"description": "고친 설명"}) for item in state["menu_items"]
    ]
    state = graph.invoke(Command(resume={"menu_items": menu_items}), CONFIG)

    assert "__interrupt__" not in state
    assert len(state["menu_items"]) == 1
    menu_item = state["menu_items"][0]
    assert menu_item.price == 10000
    assert menu_item.allergens == ["대두"]
    assert menu_item.unconfirmed_allergens == []
    assert menu_item.description == "고친 설명"


def test_added_menu_skips_photo_reading():
    added_item = MenuItem(menu_item_id="item_02", name="된장찌개", price=8000)

    state = create_graph().invoke({"menu_items": [added_item]}, CONFIG)

    assert get_waiting_for(state) == "ingredient_questions"
    assert [item.name for item in state["menu_items"]] == ["된장찌개"]
