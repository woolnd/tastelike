# 맛풀이

처음 보는 한식을, 아는 맛으로 풀어 주는 메뉴판입니다. 식당 메뉴판 사진으로 외국인 손님용 메뉴판을 만듭니다.

## 준비물

- [uv](https://docs.astral.sh/uv/) (Python 3.12는 uv가 알아서 설치합니다)
- Node.js 22.13 이상의 22 버전, 또는 24 이상

## 처음 설정

저장소 맨 위 폴더에서 실행합니다.

```bash
uv sync
cp .env.example .env
npm ci --prefix frontend
```

`.env`의 값은 팀에서 따로 전달합니다. 저장소에 올리지 않습니다.

## 실행과 확인

```bash
npm run dev --prefix frontend     # 화면: http://localhost:3000

uv run pytest                     # Python 테스트
uv run ruff check .               # Python 코드 검사
uv run ruff format .              # Python 코드 정리
npm run lint --prefix frontend    # 화면 코드 검사
npm run build --prefix frontend   # 화면 빌드
```

Python 패키지는 `uv add 패키지이름`으로 추가하고, 바뀐 `pyproject.toml`과 `uv.lock`을 함께 올립니다.

## 폴더 구조

파일마다 맨 위에 어떤 파일인지 적혀 있습니다. 내용은 각 파트에서 채웁니다.

| 폴더 | 내용 |
|---|---|
| `shared/` | 함께 쓰는 데이터 형식, 모델 호출, 알레르기 이름표 |
| `agent/` | 에이전트 흐름, 단계, 프롬프트 |
| `mcp_servers/` | 메뉴판 읽기, 디자인, 게시 도구 |
| `backend/` | API와 데이터베이스 |
| `frontend/` | 사장님 화면과 손님 화면 |
| `evaluation/` | 파트별 평가와 북극성 지표 |
| `infrastructure/` | 서버, 배포, 모니터링 |
| `tests/` | 테스트 |
