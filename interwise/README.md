# interwise / 인터와이즈 지원용 포트폴리오

인터와이즈 웹디자이너, AI 웹 퍼블리셔(반응형웹) 공고(2026.12)에 맞춰 만든 폴더입니다.
저장소 루트의 기존 포트폴리오와 musign, altinet 폴더는 건드리지 않았습니다.

## 주소

https://6hyein.github.io/portfolio/interwise/

## 파일

- `index.html` 페이지 전체 (Hero, 작업 방식, 대표 작업 4개, AI 이미지, AI 영상, 이 사이트를 만든 방식, 기술, 경력, 연락처)
- `css/style.css` 스타일 (어두운 섹션과 밝은 섹션을 번갈아 두는 구성, Montserrat와 Pretendard)
- `js/main.js` 모바일 메뉴

이미지는 저장소의 `images/`, `images/banner/`, `musign/images/works/`에 있는 것을 상대 경로로 씁니다.

## 만든 방식

Claude Code(웹)를 이 저장소에 연결해 브랜치, PR, 리뷰, 머지 순서로 작업했습니다.
PR마다 AI가 '확인해 주세요' 항목을 남기고, 제가 코멘트로 결정한 뒤 머지합니다.

| PR | 내용 |
|---|---|
| PR 1 | 골격, 색과 글꼴, 섹션 9개 내용 (모션 없음) |
| PR 2 | 히어로 등장, 메뉴 호버, 섹션 페이드, 숫자 카운트 (예정) |
| PR 3 | 작업 목록 효과, 커서, 모바일 검수 (예정) |
| PR 4 | AI 사용 기록 정리, OG 이미지 (예정) |

## 접근성

- 본문 바로가기 링크, 키보드 포커스 테두리
- 모바일 메뉴: aria-expanded, ESC로 닫고 메뉴 버튼으로 포커스 복귀
- 이미지 alt
- 움직임 줄이기 설정(prefers-reduced-motion)을 켠 사용자는 애니메이션 없이 표시
- JS가 꺼져 있으면 메뉴를 접지 않고 모든 내용 표시
