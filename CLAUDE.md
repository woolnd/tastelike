# 맛풀이

식당 메뉴판 사진 한 장으로 외국인 손님용 메뉴판을 만드는 웹 서비스다.
흐름: 메뉴 인식 → 나라별 설명 → 디자인 → 게시 → 리뷰

폴더 구조와 처음 설정은 @README.md 를 따른다.

## 대화

- 한국어로 쉽고 짧게 설명한다. 팀원 대부분이 초보다.
- 요청한 것만 만든다. 나중에 쓸 것 같은 코드나 설정을 미리 넣지 않는다.

## 명령어

저장소 맨 위 폴더에서 실행한다. Python은 `pip`이 아니라 `uv`를 쓴다.

```bash
uv run pytest                     # 테스트
uv run ruff check .               # 코드 검사
uv run ruff format .              # 코드 정리
uv add 패키지이름                  # 패키지 추가
npm run dev --prefix frontend     # 화면 실행
npm run lint --prefix frontend    # 화면 코드 검사
npm run build --prefix frontend   # 화면 빌드
```

Python을 고치면 `pytest`, `ruff check`, `ruff format`을, 화면을 고치면 `lint`와 `build`를 돌려 본 뒤 끝났다고 말한다.

## 데이터 규칙

- 파트끼리 주고받는 데이터는 `shared/`의 형식을 쓴다. 같은 형식을 다른 폴더에 새로 만들지 않는다.
- `shared/`를 바꾸면 모든 파트에 영향이 간다. 바꾸기 전에 사용자에게 알린다.
- `menu_item_id`는 메뉴판별 메뉴 번호이고, `dish_id`는 음식 번호다.
- 파일 위치는 서버 안에서는 `path`, 화면에 줄 때는 `url`로 쓴다.
- 알레르기는 `shared/labels.py`의 `ALLERGENS`에 있는 한국어 이름으로 저장하고, 손님에게 보여 줄 때 `get_label`로 바꾼다.
- 확인되지 않은 재료와 알레르기를 AI가 확정하지 않는다. 사장님이 확인하기 전에는 "확인 안 됨"으로 보여 준다.
- `VERIFIED_LANGUAGES`에는 그 언어를 아는 사람이 번역을 확인한 언어만 넣는다. AI가 스스로 추가하지 않는다.

## 코드 규칙

- 모든 `.py` 파일 맨 위에 어떤 파일인지 한국어 한 줄로 적는다. 흐름이 있으면 `A → B → C`로 함께 적는다.
- 클래스 설명과 주석은 짧고 자연스러운 한국어로 쓴다.
- 이름은 줄이지 않고 뜻이 보이게 짓는다.
- MCP는 2 버전이다. 예전 예제의 `FastMCP` 대신 `MCPServer`를 쓴다.
- AI 모델은 실제 모델 이름이 아니라 `menu-model`(사진 읽기, 재료 질문, 한국어 설명, 디자인), `api-model`(나라별 설명, 리뷰)로 부른다.

## Git

- 순서: 이슈 → 브랜치 → PR → 스쿼시 머지. `main`에 바로 올리지 않는다.
- 브랜치 이름: `feat/3-shared-data` (종류/이슈번호-내용)
- 커밋과 PR 제목: `[Feat] 한국어 설명`. 종류는 Feat, Fix, Chore, Docs, Design, Refactor, Deploy다.
- PR은 `.github/PULL_REQUEST_TEMPLATE.md` 양식으로 쓰고 `Closes #이슈번호`를 넣는다. 하지 않은 테스트는 체크하지 않는다.
- 커밋, 푸시, 머지는 사용자가 요청할 때만 한다.

## 보안

- 공개 저장소다. API 키, 비밀번호, 서버 주소, 팀원 개인정보를 코드, 문서, 이슈, PR에 넣지 않는다.
- `.env`는 읽거나 출력하지 않는다. 새 환경 변수는 `.env.example`에 이름만 추가한다.
- AI Hub 데이터는 저장소, Colab, 외부 AI에 올리지 않는다.
