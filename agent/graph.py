"""에이전트가 일하는 순서를 정하는 파일이다.

메뉴 인식 → 재료 질문 → 한국어 메뉴판 → 나라별 설명 → 디자인 → 게시 → 리뷰 흐름이다.
"""

from langgraph.graph import END, START, StateGraph
from langgraph.graph.state import CompiledStateGraph

from agent.fake_functions import (
    apply_owner_answers,
    call_menu_reader,
    create_ingredient_questions,
    guess_ingredients,
    write_korean_descriptions,
)
from agent.nodes.owner_confirmation import wait_for_owner
from shared.state import MenuState


def confirm_menu_step(state: MenuState) -> dict:
    """사장님이 메뉴와 가격을 확인할 때까지 기다린다."""
    return wait_for_owner(state, "menu_and_prices")


def guess_ingredients_step(state: MenuState) -> dict:
    """확인한 메뉴의 속 재료를 짐작한다."""
    return {"menu_items": guess_ingredients(state["menu_items"])}


def create_questions_step(state: MenuState) -> dict:
    """사장님께 물을 재료 질문을 만든다."""
    return {"ingredient_questions": create_ingredient_questions(state["menu_items"])}


def answer_questions_step(state: MenuState) -> dict:
    """사장님이 재료 질문에 답할 때까지 기다린다."""
    return wait_for_owner(state, "ingredient_questions")


def apply_answers_step(state: MenuState) -> dict:
    """사장님 답을 메뉴에 넣는다."""
    return {"menu_items": apply_owner_answers(state["menu_items"], state["ingredient_questions"])}


def write_descriptions_step(state: MenuState) -> dict:
    """확인한 재료로 한국어 설명을 쓴다."""
    return {"menu_items": write_korean_descriptions(state["menu_items"])}


def confirm_korean_menu_step(state: MenuState) -> dict:
    """사장님이 한국어 메뉴판을 확정할 때까지 기다린다."""
    return wait_for_owner(state, "korean_menu")


def choose_start(state: MenuState) -> str:
    """메뉴가 이미 있으면 사진 읽기를 건너뛰고 재료 짐작부터 시작한다."""
    return "guess_ingredients" if state.get("menu_items") else "call_menu_reader"


def build_menu_graph() -> CompiledStateGraph:
    """사진 읽기부터 한국어 메뉴판 확정까지 잇는다."""
    graph = StateGraph(MenuState)

    # 1. 단계 8개를 등록한다.
    graph.add_node("call_menu_reader", call_menu_reader)
    graph.add_node("confirm_menu", confirm_menu_step)
    graph.add_node("guess_ingredients", guess_ingredients_step)
    graph.add_node("create_ingredient_questions", create_questions_step)
    graph.add_node("answer_questions", answer_questions_step)
    graph.add_node("apply_owner_answers", apply_answers_step)
    graph.add_node("write_korean_descriptions", write_descriptions_step)
    graph.add_node("confirm_korean_menu", confirm_korean_menu_step)

    # 2. 시작점을 고른다
    graph.add_conditional_edges(START, choose_start, ["call_menu_reader", "guess_ingredients"])

    # 3. 순서대로 잇는다
    graph.add_edge("call_menu_reader", "confirm_menu")
    graph.add_edge("confirm_menu", "guess_ingredients")
    graph.add_edge("guess_ingredients", "create_ingredient_questions")
    graph.add_edge("create_ingredient_questions", "answer_questions")
    graph.add_edge("answer_questions", "apply_owner_answers")
    graph.add_edge("apply_owner_answers", "write_korean_descriptions")
    graph.add_edge("write_korean_descriptions", "confirm_korean_menu")
    graph.add_edge("confirm_korean_menu", END)

    return graph.compile()
