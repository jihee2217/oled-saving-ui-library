# OLED 절감형 UI 토큰 가져오기 (Figma 플러그인)

계산기의 「Figma 토큰 내보내기 (.zip)」 묶음을 Figma에 넣는 플러그인 소스다. 정본은 Figma 계정 라이브러리의
생성형 플러그인(id `9e04d2f7-5691-4212-a963-955d203973e2`)이고, 이 폴더는 기록용 사본이다.
고친 뒤에는 Figma 쪽 플러그인도 같은 내용으로 갱신한다.

- `code.ts` — Figma 샌드박스: 변수 컬렉션 Color(모드 최대 6) · Space · Shape · Typescale · State · Motion,
  텍스트 스타일 `baseline/*` · `emphasized/*` · 절감형 `saving-dark/*` · `saving-light/*`(Typescale 변수에 글꼴 · 크기 · 줄 높이 · 굵기 · 자간 연결),
  이펙트 스타일 `elevation/*`. 같은 이름이 있으면 값만 고친다. 변수마다 스코프 · 코드 표기(`var(--…)`)를 단다.
- `ui.html` — 패널: zip(또는 .tokens.json 여러 개) 고르기, 가져올 것 선택, 색 모드 선택(Starter 플랜은 하나만).
- **공식 M3 키트 사본에서 실행하면**(M3 컬렉션에 `Schemes/Primary`가 있는 파일) 우리 이름 체계 대신 키트의 변수에 넣는다:
  `M3` 컬렉션의 `Schemes/*` · `State Layers/*`(6개 모드: Light · Dark × 기본 · Medium · High Contrast),
  `Font theme`의 글꼴(Brand · Plain), `Typescale`의 `Saving-Dark` · `Saving-Light` 모드 굵기. 텍스트 · 그림자 스타일과 간격 · 모서리는 키트 것을 둔다.
  11-30부터 `Schemes/Primary On Bg` · `Secondary On Bg` · `Error On Bg`(글자 · 아이콘으로 쓰는 대비 보정 역할, 사이트 `--primary-on-bg` 등)가 없으면 만들고 값을 넣는다.
  레이어를 이 역할에 묶는 일은 배포 키트 파일에서 한 번 해 두었고, 플러그인은 하지 않는다.
- 패널 안내에 라이브러리 사이트 링크가 있다. 이름은 11-30에 「OLED 절감형 UI 토큰 가져오기」로 바꿨다(정본 버전 `74828ad`).
