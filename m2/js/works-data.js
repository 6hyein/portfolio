// 프로젝트 데이터
// type: web(노트북 목업) / mobile(휴대폰 목업)
window.WORKS = [
    {
        id: 'dokgong',
        company: '마이패스',
        filter: 'mypass',
        year: '2021',
        type: 'web',
        theme: '#2f3f63',
        featured: true,
        title: '독한공무원 반응형 리뉴얼과 교육 사이트 6곳 확장',
        cardRole: '반응형 화면 전체, 서브페이지 뷰 파일 작업',
        cardResult: '1200px 고정 폭 사이트를 반응형으로 바꾸고, 같은 구조를 교육 사이트 6곳에 옮겼습니다.',
        thumb: '../musign/images/works/dokgong.jpg',
        screen: '../musign/images/works/dokgong.jpg',
        url: 'https://www.dokgong.com/',
        urlLabel: 'www.dokgong.com',
        period: '2021.02 ~ 2021.06 (메인 2주, 서브페이지 약 3개월)',
        role: '반응형 화면 전체(HTML, CSS, JavaScript), 서브페이지 뷰 파일 작업',
        team: '실장님(초반 PHP 도움), 외부 디자이너(메인과 교수진 페이지 시안)',
        tags: ['HTML5', 'CSS3', 'jQuery', 'AJAX', 'PHP', '반응형', '크로스브라우징'],
        situation: 'PC 전용 1200px 고정 폭 사이트라 모바일에서 가로 스크롤이 생기고 레이아웃이 깨졌습니다. 수강생이 매일 쓰는 사이트라 작업 중에도 멈출 수 없었고, 같은 구조를 쓰는 교육 사이트가 여러 곳 있었습니다.',
        actions: [
            '기존 PC 화면은 px 그대로 두고, 모바일 구간에서만 px를 rem으로 바꾼 뒤 화면 폭에 따라 html 글자 크기를 단계별로 줄였습니다.',
            '수강후기는 PC에서 표, 모바일에서 목록으로 보여야 했습니다. HTML을 두 벌 두면 긴 페이지에서 같은 후기를 두 번 불러오게 되어, 같은 ul, li 마크업에 미디어쿼리로 배치만 바꿨습니다.',
            '수험생 중 IE와 삼성 인터넷 사용자가 많아 Grid 대신 Flexbox를 쓰고, 두 브라우저에서 따로 확인했습니다.',
            'CIBoard 공통 컨트롤러와 모델은 다른 페이지에 영향이 갈 수 있어 건드리지 않고, 해당 페이지 뷰 파일 안에서만 작업했습니다.',
            '독한공무원에서 문제가 없는 걸 확인한 뒤 같은 구조를 독한경찰, 독한소방, 마이패스에 옮기고, 사이트마다 다른 1~2페이지만 따로 맞췄습니다.'
        ],
        results: [
            '교육 사이트 6곳(독한공무원, 독한경찰, 독한소방, 독한취업, 지텔프, 경찰대편입)을 반응형으로 운영했고, 퇴사할 때까지 6곳을 유지보수했습니다.'
        ],
        flow: {
            title: '운영 중인 사이트에 반영한 순서',
            rows: [
                ['로컬에서 작업', '같은 구조의 테스트 사이트에서 확인', 'FTP로 운영 사이트 반영'],
                ['급한 수정은 서버에서 바로 수정', 'PHP 조건문으로 내 IP에서만 새 코드 노출', '확인 후 조건문 삭제']
            ]
        },
        code: '/* 1rem = 10px 기준, 모바일 구간에서만 비례 축소 */\n@media all and (max-width: 812px) { html { font-size: 62.5%; } }\n@media all and (max-width: 680px) { html { font-size: 59.375%; } }\n@media all and (max-width: 500px) { html { font-size: 43.75%; } }\n@media all and (max-width: 360px) { html { font-size: 31.25%; } }',
        captures: [
            { src: '../images/preview_main.png', alt: '독한공무원 메인 화면을 PC, 태블릿, 모바일에서 본 모습', label: 'PC, 태블릿, 모바일' },
            { src: '../musign/images/works/sobang-professor.jpg', alt: '같은 반응형 구조를 옮긴 독한소방 교수님 소개 화면의 PC와 모바일 모습', label: '같은 구조를 옮긴 독한소방 교수님 화면' }
        ]
    },
    {
        id: 'webtest',
        company: '마이패스',
        filter: 'mypass',
        year: '2021',
        type: 'web',
        theme: '#1d2333',
        featured: true,
        title: '웹테스트+ 온라인 모의고사',
        cardRole: '기획서와 외주 디자이너 시안으로 수험생 화면 전체 구현',
        cardResult: '1~2일 걸리던 성적 산출을 시험 종료 즉시로 바꾼 응시 화면을 새로 만들었습니다.',
        thumb: '../musign/images/works/webtest.jpg',
        screen: '../musign/images/works/webtest.jpg',
        url: 'https://job.dokgong.com/webtest/sample',
        urlLabel: 'job.dokgong.com/webtest/sample',
        period: '2021.06 ~ 2022.04 (약 10개월)',
        role: '기획서와 외주 디자이너의 PC, 모바일 시안을 받아 수험생 화면 전체를 새로 구현',
        team: '사수(기획, 관리자 문제은행 등록), 외주 디자이너(전체 화면 시안)',
        tags: ['HTML5', 'CSS3', 'JavaScript', 'jQuery', 'AJAX', 'Chart.js', '@media print'],
        situation: '종이 OMR 카드를 리더기로 읽고 엑셀로 채점해서 성적이 나오기까지 1~2일이 걸렸습니다. 수험생은 PC, 태블릿, 모바일을 섞어 쓰기 때문에 어떤 기기에서도 응시할 수 있는 화면이 필요했습니다.',
        actions: [
            '기획서에 있던 화면설정을 가장 먼저 만들었습니다. 글자 크기, 글씨체, 라이트와 다크 모드, 종료 알림, OMR 위치, 1단과 2단, 전체화면 등 10가지를 수험생별로 저장합니다.',
            'OMR 슬라이더는 translate3d와 터치 이벤트로 직접 만들고, 화면 크기와 OMR 위치에 따라 한 장에 들어가는 문항 수를 다르게 묶었습니다.',
            '지문을 스크롤하면 지금 보는 문제의 OMR 페이지로 자동으로 넘어가게 했습니다.',
            '태블릿을 돌릴 때 OMR이 지문을 가려 회전용 로직을 새로 짰더니 먼저 만든 화면설정 함수와 충돌했습니다. 새 로직 대신 기존 OMR 위치 함수를 다시 부르게 바꿔 해결했습니다.',
            'OMR 답안 radio마다 label을 for로 연결해 번호 글자를 눌러도 선택되게 했습니다.',
            '정답 및 해설은 시안대로 정답표에 마우스를 올리면 말풍선, 누르면 해당 해설로 이동하게 했습니다.',
            '학교에 내는 성적표라 @media print로 필요 없는 요소를 숨기고 차트 크기를 고정해 A4에 맞췄습니다.'
        ],
        results: [
            '성적이 나오기까지 1~2일 걸리던 과정이 시험 종료 즉시로 바뀌었습니다.',
            '대학 학과 단위 위탁 모의고사로 판매, 운영됐습니다(회당 약 100명 내외).'
        ],
        code: '// 스크롤 위치에 따라 OMR 슬라이드 이동\n$(document).scroll(function(){\n    var scrollBottom = $(document).scrollTop() + $(window).height() / 2;\n    for (key in arrExam) {\n        if (arrExam[key] <= scrollBottom && arrExam[key] + arrExamHeight[key] > scrollBottom) {\n            var idxDl = $(\'.examPaper .omr dl\').eq(key).parent(\'.box\').parent(\'article\').index();\n            if (oldIdxDl != idxDl) {\n                $(\'.slide_pagination li\').eq(idxDl).trigger(\'click\');\n            }\n        }\n    }\n});',
        compareTitle: '시안과 구현',
        captures: [
            { src: '../images/preview_webtest.png', alt: '구현한 웹테스트 응시 화면을 노트북과 휴대폰에서 본 모습', label: '구현 화면: PC와 모바일 응시 화면' },
            { src: './images/webtest-design-dark.jpg', alt: '외주 디자이너가 만든 웹테스트 메인 다크 모드 시안. 화면설정 안내 상자와 영역별 응시 표가 있다', label: '외주 디자이너 시안: 메인 다크 모드', half: true },
            { src: './images/webtest-design-light.jpg', alt: '외주 디자이너가 만든 웹테스트 메인 라이트 모드 시안', label: '외주 디자이너 시안: 메인 라이트 모드', half: true },
            { src: './images/webtest-design-answer.jpg', alt: '외주 디자이너가 만든 정답 및 해설 PC 시안. 정답표, 문항별 정답률과 선택 비율 그래프, 해설 영역이 있다', label: '외주 디자이너 시안: 정답 및 해설 PC', wide: true },
            { src: './images/webtest-design-answer-mo.jpg', alt: '외주 디자이너가 만든 정답 및 해설 모바일 시안', label: '외주 디자이너 시안: 정답 및 해설 모바일', narrow: true }
        ]
    },
    {
        id: 'tnjbiz',
        company: '티앤제이비즈',
        filter: 'tnj',
        year: '2025',
        type: 'web',
        theme: '#2d6f5e',
        featured: true,
        title: '티앤제이비즈 홈페이지 재구축',
        cardRole: '1인 작업: 시안, 퍼블리싱, include 공통 구조',
        cardResult: '다음 담당자가 고치기 쉽게 공통 영역과 페이지별 파일을 나눠 1개월 만에 다시 열었습니다.',
        thumb: '../musign/images/works/tnjbiz-home.jpg',
        screen: '../musign/images/works/tnjbiz-home.jpg',
        url: 'http://www.tnjbiz.co.kr/',
        urlLabel: 'www.tnjbiz.co.kr',
        period: '2025.04 ~ 2025.05 (약 1개월)',
        role: '1인 작업: XD 시안, 반응형 퍼블리싱과 인터랙션, PHP include 공통 구조, 문의 메일 발송',
        team: '',
        tags: ['HTML5', 'CSS3', 'JavaScript', 'jQuery', 'Swiper', 'AOS', 'PHP include'],
        situation: '호스팅 계약이 끝나면서 회사 사이트를 약 1개월 안에 새로 올려야 했습니다. 사내 개발자가 저 혼자라, 이후 유지보수도 제가 맡거나 다음 담당자에게 넘겨야 했습니다.',
        actions: [
            '헤더, 푸터, 파트너 로고 영역을 PHP include로 나누고, CSS는 공통과 페이지별 파일로, JS는 기능별 파일로 나눴습니다. 한 페이지를 고쳐도 다른 페이지에 영향이 없고, 다음 담당자가 파일 역할을 바로 알 수 있게 하려는 목적이었습니다.',
            '왼쪽 타이틀이 고정된 채 오른쪽 카드 6개가 지그재그로 올라오는 시안이었는데, position: sticky만으로는 여백과 정렬이 맞지 않았습니다. getBoundingClientRect로 섹션 시작과 끝, 좌우 여백을 계산해 고정과 해제 시점을 직접 잡았습니다.',
            'PC의 2열 카드를 모바일에 그대로 두면 너무 길어져서, 모바일에서는 같은 내용을 Swiper 가로 슬라이더로 바꿨습니다.',
            '모바일 메뉴와 햄버거에서 X로 바뀌는 버튼은 라이브러리 없이 클래스 전환으로 만들었습니다.'
        ],
        results: [
            '약 1개월 만에 사이트를 다시 열었고, 지금도 운영 중입니다.'
        ],
        code: 'www/\n├── includes/   header.php, footer.php, majorbox.php, send_mail.php\n├── css/        common.css, style.css, about.css, services.css, contact.css\n└── js/         common.js, script.js, services.js, contact.js, about.js',
        captures: [
            { src: '../images/preview_tnjbiz.png', alt: '티앤제이비즈 홈페이지를 여러 기기에서 본 모습', label: '여러 기기 화면' },
            { src: '../musign/images/works/tnjbiz-home.jpg', alt: '티앤제이비즈 홈페이지 메인 화면 전체', label: '메인 화면' }
        ]
    },
    {
        id: 'tnjad',
        company: '티앤제이비즈',
        filter: 'tnj',
        year: '2024',
        type: 'mobile',
        theme: '#1b6fb5',
        title: 'T&J AD 병원 마케팅 랜딩',
        cardRole: '사내 디자이너 시안 구현',
        cardResult: '병뚜껑이 튕겨 나가는 인트로를 영상 없이 CSS 트랜지션으로 만들었습니다.',
        thumb: '../musign/images/works/tnjad.jpg',
        screen: './images/tnjad-mo.jpg',
        url: 'https://tnjbiz1.mycafe24.com/intro/6811772779117/',
        urlLabel: '사이트 보기',
        period: '2024.04 ~ 2024.05',
        role: '사내 디자이너 시안을 받아 퍼블리싱, 인터랙션 구현',
        team: '사내 디자이너(시안)',
        tags: ['HTML5', 'CSS3', 'jQuery', 'Slick', 'AOS', 'CSS Keyframes'],
        situation: '병원 마케팅 광고 랜딩페이지로, 사내 디자이너가 만든 시안을 모바일 기준 화면으로 옮겨야 했습니다.',
        actions: [
            '시안의 병뚜껑 인트로를 영상 없이 CSS 트랜지션과 상태 클래스로 구현했습니다.',
            '모바일 기준으로 퍼블리싱하고, 신청 폼 입력값을 DB에 저장하게 연결했습니다.'
        ],
        results: [],
        captures: [
            { src: '../musign/images/works/tnjad.jpg', alt: 'T&J AD 병원 마케팅 랜딩페이지 화면', label: '랜딩 화면', narrow: true }
        ]
    },
    {
        id: 'landing',
        company: '티앤제이비즈',
        filter: 'tnj',
        year: '2024~2026',
        type: 'mobile',
        theme: '#0f3d7a',
        title: '상담 신청 랜딩페이지 32종',
        cardRole: '시안, 반응형 퍼블리싱, 신청 폼 검증',
        cardResult: '정책자금, 암보험, 상조, 병원 상담 신청 페이지를 캠페인마다 만들었습니다.',
        thumb: '../musign/images/works/policy-01.jpg',
        screen: '../musign/images/works/policy-01.jpg',
        url: '',
        period: '2024.02 ~ 2026.09',
        role: '시안 디자인, 반응형 퍼블리싱, jQuery 신청 폼 검증',
        team: '',
        tags: ['HTML5', 'CSS3', 'jQuery', 'Slick', 'AOS', '폼 검증'],
        situation: '광고 캠페인이 들어올 때마다 상담 신청 페이지가 필요했고, 같은 정책자금 랜딩이라도 광고 문구와 대상이 달라 매번 화면을 새로 잡아야 했습니다.',
        actions: [
            '슬라이더, 스크롤 모션, 신청 폼 검증 코드는 공통 파일로 묶어 두고 새 캠페인에서 바로 가져다 썼습니다.',
            'jQuery로 신청 폼을 검증하고, 검증에 실패하면 해당 입력칸으로 포커스를 옮겼습니다.'
        ],
        results: [],
        captures: [
            { src: '../musign/images/works/policy-01.jpg', alt: '사업자 정책자금 상담 신청 랜딩페이지 화면', label: '정책자금 랜딩', third: true },
            { src: '../musign/images/works/cancer-01.jpg', alt: '암보험 비교 견적 상담 신청 랜딩페이지 화면', label: '암보험 랜딩', third: true },
            { src: '../musign/images/works/sangjo-01.jpg', alt: '상조 상담 신청 랜딩페이지 화면', label: '상조 랜딩', third: true }
        ]
    },
    {
        id: 'solution',
        company: '마이패스',
        filter: 'mypass',
        year: '2022',
        type: 'web',
        theme: '#3b5f3a',
        title: '대학 콘텐츠 솔루션',
        cardRole: '기획서와 사내 디자이너 XD 시안 구현',
        cardResult: '기획자, 디자이너, 퍼블리셔와 4명이 일하며 복잡한 화면과 학교별 관리자 화면을 맡았습니다.',
        thumb: '../images/preview_solution.jpg',
        screen: '../images/preview_solution.jpg',
        url: '',
        period: '2022.03 ~ 2023.03',
        role: '기획서와 사내 디자이너 XD 시안을 받아 화면 구현, 후임 퍼블리셔와 화면을 나눠 복잡한 화면과 학교별 관리자 화면 담당',
        team: '기획자, 사내 디자이너, 후임 퍼블리셔',
        tags: ['HTML5', 'CSS3', 'jQuery', '반응형', 'Adobe XD'],
        situation: '대학마다 계정을 주고 온라인 강의와 웹테스트를 제공하는 사이트였습니다(약 5개 학교). 로그인이 필요한 사이트라 이미지로만 보여드립니다.',
        actions: [
            '기획서와 XD 시안을 기준으로 학생용 화면과 학교별 관리자 화면을 구현했습니다.',
            '후임 퍼블리셔와 화면을 나눠 맡고, 복잡한 화면은 제가 맡았습니다.'
        ],
        results: [],
        captures: [
            { src: '../images/preview_solution.jpg', alt: '대학 콘텐츠 솔루션 학생용 메인 화면', label: '학생용 메인 화면' }
        ]
    }
];

// 전체 프로젝트 아카이브
// detail: 상세 화면이 있는 프로젝트 id / url: 사이트 / sub: 묶음 안의 개별 페이지
window.ARCHIVE = [
    {
        filter: 'tnj', company: '티앤제이비즈', kind: '디자인, 퍼블리싱',
        title: '상담 신청 랜딩페이지 32종',
        desc: '캠페인마다 시안부터 신청 폼 검증까지 맡았고, 슬라이더와 폼 검증 코드는 공통 파일로 만들어 재사용했습니다. 종류별 목록은 아래 카드에 있습니다.',
        period: '2024.02 ~ 2026.09', detail: 'landing'
    },
    {
        filter: 'tnj', company: '티앤제이비즈', kind: '퍼블리싱',
        title: 'T&J AD 병원 마케팅 랜딩',
        desc: '사내 디자이너 시안을 모바일 기준으로 퍼블리싱하고, 병뚜껑 인트로를 CSS 트랜지션으로 구현했습니다.',
        period: '2024.04 ~ 2024.05', detail: 'tnjad', url: 'https://tnjbiz1.mycafe24.com/intro/6811772779117/'
    },
    {
        filter: 'tnj', company: '티앤제이비즈', kind: '디자인, 퍼블리싱',
        title: '정책자금 상담 랜딩 13종',
        desc: '사업자, 소상공인 정책자금 상담 신청 랜딩페이지입니다.',
        sub: [
            { title: '사업자 맞춤 정책자금 컨설팅', date: '2026.08.04', url: '../tnjbiz/9351789000033/' },
            { title: '초기비용으로 나도 사장님', date: '2026.07.23', url: '../tnjbiz/9101784857017/' },
            { title: '2026년 하반기 정책자금', date: '2026.07.06', url: '../tnjbiz/9111784864921/' },
            { title: '막막한 자금조달', date: '2026.06.15', url: '../tnjbiz/9141785810064/' },
            { title: '기업 맞춤형 AI 정책자금', date: '2026.04.07', url: '../tnjbiz/8861775540900/' },
            { title: '소상공인 정책자금 변형', date: '2026.01.05', url: '../tnjbiz/8691767836995/' },
            { title: '정책자금 진단여부', date: '2025.12.23', url: '../tnjbiz/8651766968312/' },
            { title: '소상공인 정책자금', date: '2025.12.17', url: '../tnjbiz/8631766376733/' },
            { title: '정부 정책자금', date: '2025.12.10', url: '../tnjbiz/8571765514911/' },
            { title: '정책자금 대출 A', date: '2025.12.03', url: '../tnjbiz/8551765159065/' },
            { title: '정책자금 대출 B', date: '2025.12.03', url: '../tnjbiz/8561765164738/' },
            { title: '사업자 정책자금 2', date: '2024.09.25', url: '../tnjbiz/7391727316520/' },
            { title: '사업자 정책자금 1', date: '2024.02.15', url: '../tnjbiz/6891708410582/' }
        ]
    },
    {
        filter: 'tnj', company: '티앤제이비즈', kind: '디자인, 퍼블리싱',
        title: '암보험 상담 랜딩 10종',
        desc: '보험사별 암보험 상담 신청 랜딩페이지입니다.',
        sub: [
            { title: '피플 암보험', date: '2026.03.09', url: '../tnjbiz/7121773033695/' },
            { title: '키움 암보험 특약', date: '2024.11.12', url: 'https://tnjtaboola.co.kr/intro/301731398476/' },
            { title: '암보험모아 3', date: '2024.06.21', url: 'https://kiwoomdb.co.kr/intro/151718944836/' },
            { title: '삼성 내돈내삼', date: '2024.06.17', url: 'https://kiwoomdb.co.kr/intro/91711093679/' },
            { title: '암보험모아 2', date: '2024.05.13', url: 'https://kiwoomdb.co.kr/intro/131715584355/' },
            { title: '암보험모아 1', date: '2024.05.07', url: 'https://kiwoomdb.co.kr/intro/121715311548/' },
            { title: '한화 암보험', date: '2024.03.19', url: 'https://kiwoomdb.co.kr/intro/81710993753/' },
            { title: '롯데 88플러스', date: '2024.03.13', url: 'https://kiwoomdb.co.kr/intro/61710740684' },
            { title: '삼성화재 56암', date: '2024.03.11', url: 'https://tnjbiz1.mycafe24.com/intro/6541711093739/' },
            { title: '암보험 1억 피플라이프', date: '2024.03.04', url: 'https://tnjtaboola.co.kr/intro/121710306671/' }
        ]
    },
    {
        filter: 'tnj', company: '티앤제이비즈', kind: '디자인, 퍼블리싱',
        title: '모모성형외과 상담 랜딩 5종',
        desc: '남성 모발이식 상담 신청 랜딩페이지 시리즈입니다.',
        sub: [
            { title: '남성 모발이식 5', date: '2025.09.02', url: '../tnjbiz/8001756872362/' },
            { title: '남성 모발이식 4', date: '2025.09.02', url: '../tnjbiz/8011756872376/' },
            { title: '남성 모발이식 3', date: '2025.09.02', url: '../tnjbiz/7991756872343/' },
            { title: '남성 모발이식 2', date: '2025.08.29', url: '../tnjbiz/7961756361750/' },
            { title: '남성 모발이식 1', date: '2025.08.21', url: 'https://tnjtaboola.co.kr/intro/451755584031/' }
        ]
    },
    {
        filter: 'tnj', company: '티앤제이비즈', kind: '디자인, 퍼블리싱',
        title: '상조 상담 랜딩 4종',
        desc: '상조 상담 신청 랜딩페이지입니다.',
        sub: [
            { title: '상조 랜딩 4', date: '2024.06.07', url: 'https://thedbpro.co.kr/intro/6791718077783/' },
            { title: '상조 랜딩 3', date: '2024.05.28', url: 'https://thedbpro.co.kr/intro/6771716867573/' },
            { title: '상조 랜딩 2', date: '2024.05.16', url: 'https://thedbpro.co.kr/intro/6751715845637/' },
            { title: '상조 랜딩 1', date: '2024.02.20', url: 'https://thedbpro.co.kr/intro/6741715845618/' }
        ]
    },
    {
        filter: 'tnj', company: '티앤제이비즈', kind: '구축, 수정',
        title: '자사, 파트너 사이트',
        desc: '회사와 파트너 사이트를 만들거나 고치고, 번역본을 반영했습니다.',
        sub: [
            { title: '바른비즈 랜딩페이지', date: '2026.04.06', url: 'https://bareunbiz.co.kr/basic' },
            { title: '한경비즈', date: '2025.04.09', url: 'https://www.hankyungbiz.co.kr/' },
            { title: 'T&JT 사이트 수정, 번역', date: '2024.10.07', url: 'http://www.tnjt.co.kr/' }
        ]
    },
    {
        filter: 'mypass', company: '마이패스', kind: '퍼블리싱',
        title: '대학 콘텐츠 솔루션',
        desc: '기획서와 사내 디자이너 XD 시안으로 학생용 화면과 학교별 관리자 화면을 구현했습니다.',
        period: '2022.03 ~ 2023.03', detail: 'solution'
    },
    {
        filter: 'mypass', company: '마이패스', kind: '퍼블리싱, 데이터 출력',
        title: '독한소방 교수님 소개 페이지',
        desc: '교수님 소개 화면을 퍼블리싱하고, PHP와 MySQL로 카테고리에 맞는 교수님 데이터를 불러오게 했습니다.',
        period: '2021.04 ~ 2021.06', url: 'https://sobang.dokgong.com/professor'
    },
    {
        filter: 'team', company: '팀 프로젝트', kind: '프론트엔드',
        title: '과일 MBTI 테스트',
        desc: '4명이 함께한 사이드 프로젝트에서 프론트엔드를 맡았습니다. Figma 시안을 보고 구현하고, Git으로 커밋과 코드 리뷰를 했습니다.',
        period: '2022.11 ~ 2022.12', url: 'https://fruitmbti.pages.dev/'
    }
];
