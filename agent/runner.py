"""에이전트 흐름을 시작하고, 멈춘 곳에서 이어 가는 파일이다.

start_graph → 사장님 확인에서 멈춤 → resume_graph → 다음 단계 흐름이다.
"""

import os
from collections.abc import Iterator
from contextlib import contextmanager

from langgraph.checkpoint.postgres import PostgresSaver
from langgraph.checkpoint.serde.jsonplus import JsonPlusSerializer
from langgraph.graph.state import CompiledStateGraph
from langgraph.types import Command

from agent.graph import build_menu_graph
from shared.menu import Ingredient, IngredientQuestion, MenuItem
from shared.state import MenuState

GRAPH_BUILDERS = {"menu": build_menu_graph}

# 데이터베이스에서 다시 읽을 수 있게 등록하는 데이터 형식
SAVED_TYPES = [Ingredient, IngredientQuestion, MenuItem]


@contextmanager
def open_checkpointer() -> Iterator[PostgresSaver]:
    """멈춘 곳을 저장할 데이터베이스에 연결한다."""
    with PostgresSaver.from_conn_string(os.environ["DATABASE_URL"]) as checkpointer:
        checkpointer.serde = JsonPlusSerializer(allowed_msgpack_modules=SAVED_TYPES)
        checkpointer.setup()  # 저장할 표가 없으면 만든다
        yield checkpointer


def run_graph(graph: CompiledStateGraph, graph_input: object, config: dict) -> MenuState:
    """흐름을 실행하고, 멈췄으면 무엇을 기다리는지 상태에 넣는다."""
    result = graph.invoke(graph_input, config)
    interrupts = result.pop("__interrupt__", [])
    result["waiting_for"] = interrupts[0].value if interrupts else None
    return result


def start_graph(graph_name: str, job_id: str, state: MenuState) -> MenuState:
    """흐름을 처음부터 시작한다."""
    graph = GRAPH_BUILDERS[graph_name]()
    config = {"configurable": {"thread_id": job_id}}
    with open_checkpointer() as checkpointer:
        graph.checkpointer = checkpointer
        return run_graph(graph, state, config)


def resume_graph(graph_name: str, job_id: str, owner_answer: dict) -> MenuState:
    """멈춘 곳에서 이어 간다. 실패한 흐름이면 실패한 단계부터 다시 한다."""
    graph = GRAPH_BUILDERS[graph_name]()
    config = {"configurable": {"thread_id": job_id}}
    with open_checkpointer() as checkpointer:
        graph.checkpointer = checkpointer
        is_waiting = bool(graph.get_state(config).interrupts)
        # 실패한 흐름에는 사장님 답이 이미 저장되어 있어서 다시 넣지 않는다
        return run_graph(graph, Command(resume=owner_answer) if is_waiting else None, config)
