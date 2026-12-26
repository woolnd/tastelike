"""설치한 패키지가 가이드에서 쓰는 이름 그대로 불러와지는지 확인한다."""


def test_guide_packages_are_importable():
    from langgraph.checkpoint.postgres import PostgresSaver
    from langgraph.graph import StateGraph
    from mcp.server import MCPServer  # 1 버전의 FastMCP

    assert all((PostgresSaver, StateGraph, MCPServer))
