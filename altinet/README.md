# altinet / 알티넷솔루션 지원용 포트폴리오

(주)알티넷솔루션 FAP팀 프론트엔드 개발자 공고(2026.11)에 맞춰 만든 폴더입니다.
저장소 루트의 기존 포트폴리오와 musign 폴더는 건드리지 않았습니다.

## 주소

https://6hyein.github.io/portfolio/altinet/

## 파일

- `index.html` 페이지 전체 (경력, 기술 스택, 대표 프로젝트 4개, 연동 경험, 그 밖의 작업, 연락처)
- `css/style.css` 스타일 (색과 글꼴은 회사 사이트 분위기에 맞춤: #377dff, 남색 그라데이션, Noto Sans KR)
- `js/main.js` 모바일 메뉴, 스크롤 등장 (IntersectionObserver)

이미지는 저장소의 `images/`, `musign/images/works/`에 있는 것을 상대 경로로 씁니다.

## 접근성

- 본문 바로가기 링크, 키보드 포커스 테두리
- 모바일 메뉴: aria-expanded, ESC로 닫고 메뉴 버튼으로 포커스 복귀
- 이미지 alt
- 움직임 줄이기 설정(prefers-reduced-motion)을 켜 사용자는 애니메이션 없이 표시
- JS가 꺼져 있으면 숨김 없이 모든 내용 표시
