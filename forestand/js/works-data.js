// 프로젝트 데이터
// type: web(노트북 목업) / mobile(휴대폰 목업) / cards(카드 묶음) / flow(화면 대신 데이터 흐름)
window.WORKS = [
    {
        id: 'landing',
        company: '티앤제이비즈',
        filter: 'tnj',
        year: '2024~2026',
        type: 'cards',
        theme: '#0f3d7a',
        featured: true,
        title: '상담 신청 랜딩페이지 32종 (성형외과 5종 포함)',
        cardRole: '시안, PC와 모바일 퍼블리싱, 상담 신청 폼과 입력 검증',
        cardResult: '성형외과 모발이식, 정책자금, 암보험, 상조 상담 신청 페이지를 캠페인마다 만들었습니다.',
        thumb: '../musign/images/works/momo-01.jpg',
        screen: '../musign/images/works/policy-01.jpg',
        url: '',
        siteScroll: true,
        heroCards: ['../musign/images/works/momo-03.jpg', '../musign/images/works/momo-01.jpg', '../musign/images/works/policy-01.jpg'],
        landingSlider: true,
        period: '2024.02 ~ 2026.09',
        role: '시안 디자인, 반응형 퍼블리싱, jQuery 신청 폼 검증',
        team: '마케팅 부서(레퍼런스 전달)',
        tags: ['HTML5', 'CSS3', 'jQuery', 'Slick', 'AOS', '폼 검증'],
        situation: '광고 캠페인이 들어올 때마다 상담 신청 페이지가 필요했습니다. 성형외과 모발이식, 정책자금, 암보험, 상조처럼 업종마다 받아야 할 항목이 달랐고, 같은 업종이라도 광고 문구와 대상이 달라 매번 화면을 새로 잡아야 했습니다.',
        actions: [
            '마케팅 부서가 준 레퍼런스로 시안을 만들어 확인받은 뒤 PC와 모바일 화면으로 퍼블리싱했습니다.',
            '업종마다 다른 신청 항목에 맞춰 폼을 만들고, 이름, 전화번호, 필수 동의를 jQuery로 검증했습니다. 검증에 실패하면 해당 입력칸으로 포커스를 옮깁니다.',
            '슬라이더, 스크롤 모션, 폼 검증 코드는 공통 파일로 묶어 두고 새 캠페인에서 바로 가져다 썼습니다.',
            '후반에는 Gemini로 마크업 초안을 만들고, 신청 폼 연결과 여백, 색 같은 세부 수정은 직접 했습니다.'
        ],
        results: [],
        captures: []
    },
    {
        id: 'adapi',
        company: '티앤제이비즈',
        filter: 'tnj',
        year: '2024~2026',
        type: 'flow',
        theme: '#14382b',
        featured: true,
        title: '상담 신청을 광고주 서버로 보내는 API 연동',
        cardRole: '사내 유일 개발자. 기존 연동 코드에 광고주 3곳 추가',
        cardResult: '실제로 보낸 값과 응답을 남기는 로그를 더해, 문의가 오면 우리 쪽 기록으로 확인하게 했습니다.',
        steps: ['랜딩페이지 신청 폼', '광고주 규격으로 변환', 'cURL POST 전송', '보낸 값과 응답 로그'],
        url: '',
        period: '2024.02 ~ 2026.09',
        role: '기존 연동 코드 분석, 광고주 3곳 추가, 규격 변경 대응, 전송 로그 추가',
        team: '',
        tags: ['PHP', 'cURL', 'iconv', 'MySQL', 'HTTP POST', 'Cafe24'],
        situation: '랜딩페이지로 들어온 상담 신청을 광고주 서버로 넘기는 코드가 입사 전부터 있었습니다. 광고주마다 받는 주소, 항목, 형식이 달랐고, 기존 전송 기록에는 실제로 보낸 값이 남지 않아 결과를 광고주에게 계속 물어야 했습니다.',
        actions: [
            '기존 연동 코드를 읽어 가며 광고주 3곳을 추가하고, 필수 값 변경과 보조 키 추가 같은 규격 변경에 그때마다 맞췄습니다.',
            '생년월일 6자리를 8자리로, 성별을 숫자 코드로 바꾸고, EUC-KR 사이트는 iconv로 UTF-8 변환해 보냈습니다.',
            '기존 로그 테이블은 그대로 두고, 실제로 보낸 값과 광고주 응답을 텍스트 파일로 남겼습니다. 고객 정보가 담긴 파일이라 관리자만 열 수 있는 경로에 두고, 일정 용량을 넘으면 지워지게 했습니다.',
            'curl_errno(), curl_getinfo()로 통신 오류와 HTTP 코드를 확인했습니다.'
        ],
        results: [
            '광고주 3곳의 연동과 여러 번의 규격 변경을 혼자 처리했습니다.',
            '우리 쪽 전송 기록을 근거로 광고주에게 저장 여부만 확인받게 돼 연락이 짧아졌습니다.'
        ],
        code: '// 광고주 규격에 맞춘 전송 값 일부 (키 값은 가림)\n$param = array(\n    iconv("EUC-KR", "UTF-8", "api_key")  => iconv("EUC-KR", "UTF-8", "[MASKED_API_KEY]"),\n    iconv("EUC-KR", "UTF-8", "cust_nm")  => trim(iconv("EUC-KR", "UTF-8", preg_replace("/\\s+/", "", $_POST["M_name"]))),\n    iconv("EUC-KR", "UTF-8", "sex")      => ($_POST["M_items_value_18"] === "여") ? "2" : "1",\n    iconv("EUC-KR", "UTF-8", "birth_dt") => $birthDay\n);',
        captures: []
    },
    {
        id: 'payment',
        company: '마이패스',
        filter: 'mypass',
        year: '2022',
        type: 'flow',
        theme: '#14382b',
        featured: true,
        title: '결제 교체, 환불 관리자, 알림톡, 소셜 로그인',
        cardRole: '토스페이먼츠, 퍼플북 알림톡, 소셜 로그인 5곳 연동과 환불 관리자 개발',
        cardResult: '상사가 만든 환불 계산 코드를 규정대로 고쳐, 개발자가 아닌 담당자도 환불을 처리하게 됐습니다.',
        steps: ['토스페이먼츠 결제', '결제 성공 처리', '퍼플북 알림톡 발송', '실패하면 문자로 발송'],
        url: '',
        period: '2022.07 ~ 2022.09',
        role: '결제사 교체, 환불 계산 수정과 환불 관리자, 알림톡과 소셜 로그인 연동',
        team: '실장(기획)',
        tags: ['PHP', 'MySQL', '토스페이먼츠', '퍼플북 알림톡', '소셜 로그인', 'CI보드'],
        situation: '교육 사이트 6곳의 결제사를 이니시스에서 토스페이먼츠로 바꿔야 했습니다. 환불은 계산이 규정과 어긋나는 경우가 있어 담당자가 하나씩 확인하고 구글 시트에 기록하고 있었습니다.',
        actions: [
            '두 결제사의 성공 코드를 모두 처리해 이전 결제 기록도 함께 조회되게 했습니다.',
            '상사가 만든 환불 계산 코드를 열어 규정(7일, 2강 이하, 위약금 10%, 교재 정가와 배송비 차감)과 어긋나는 분기를 고치고, 계산기 값과 테스트 상품으로 대조했습니다.',
            '환불 테이블과 처리 화면을 새로 만들어 구글 시트 기록을 관리자 기록으로 옮겼습니다.',
            '퍼플북 템플릿을 만들어 승인받고, 결제가 일어나면 구매자와 관리자에게 알림톡이 가게 했습니다. 실패하면 문자로 대신 가게 설정하고, 발송 내역은 관리자에 남겼습니다.',
            '카카오, 네이버, 구글, 페이스북, 트위터 5곳의 API를 CI보드 로그인 기능에 연결하고 가입할 때 휴대폰 인증을 더했습니다.'
        ],
        results: [
            '개발자가 아닌 담당자도 관리자에서 환불액을 확인하고 처리하게 됐습니다.'
        ],
        flow: {
            title: '환불이 처리되는 순서',
            rows: [['규정대로 환불액 자동 계산', '토스페이먼츠에서 환불', '관리자에서 환불완료 처리', '환불 테이블에 기록']]
        },
        captures: []
    },
    {
        id: 'dokgong',
        company: '마이패스',
        filter: 'mypass',
        year: '2021',
        type: 'web',
        theme: '#2f3f63',
        featured: true,
        title: '독한공무원 반응형 전환과 교육 사이트 6곳 적용',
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
        id: 'solution',
        company: '마이패스',
        filter: 'mypass',
        year: '2022',
        type: 'web',
        theme: '#3b5f3a',
        featured: true,
        title: '대학마다 메뉴와 강의가 다른 콘텐츠 솔루션',
        cardRole: '4인 중 PHP 개발. 학교 코드 구조, 학교별 관리자',
        cardResult: '학교가 늘어도 코드를 고치지 않고 관리자에서 등록만 하면 되는 구조로 약 5개 대학을 운영했습니다.',
        thumb: '../images/preview_solution.jpg',
        screen: '../images/preview_solution.jpg',
        url: '',
        period: '2022.03 ~ 2023.03',
        role: 'PHP 개발. 학교 코드 구조, 학생 화면, 학교별 관리자를 화면부터 DB까지 구현',
        team: '기획자, 사내 디자이너, 퍼블리셔',
        tags: ['PHP', 'CI보드', 'MySQL', 'JavaScript', 'jQuery', '반응형'],
        situation: '대학에 계정을 주고 온라인 강의와 모의고사를 제공하는 사이트였습니다. 학교마다 받을 강의와 메뉴가 달랐고, 학교 담당자는 소속 학생이 공부했는지 볼 화면이 필요했습니다. 로그인이 필요한 사이트라 이미지로 보여드립니다.',
        actions: [
            '학교 정보와 메뉴를 DB 테이블로 나누고, 학교 코드가 붙은 주소로 들어오면 그 학교의 메뉴와 강의를 불러오게 했습니다.',
            '학교마다 넣을 강의를 골라 등록하면 전체 메뉴가 자동으로 구성되는 관리자를 만들었습니다.',
            '같은 관리자 화면에서 전체 관리자는 모든 학교를, 학교 담당자는 자기 학교 학생만 보게 권한을 나눴습니다.',
            '학생별 출석일수와 학습 시간, 이용 통계, 엑셀 다운로드를 만들었습니다.'
        ],
        results: [
            '학교가 늘어도 코드 수정 없이 등록만으로 약 5개 대학을 운영했습니다.',
            '학교 담당자가 소속 학생의 학습 기록을 직접 확인하고 엑셀로 받게 됐습니다.'
        ],
        flow: {
            title: '학교별 화면이 나오는 순서',
            rows: [['학교 코드가 붙은 주소로 접속', '학교 코드를 쿠키에 저장', '로그인 확인', '그 학교의 메뉴와 강의 출력']]
        },
        captures: [
            { src: '../images/preview_solution.jpg', alt: '대학 콘텐츠 솔루션 학생용 메인 화면', label: '학생용 메인 화면' }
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
        cardRole: '3인 중 수험생 화면 프론트엔드와 백엔드',
        cardResult: '1~2일 걸리던 성적 산출을 시험 종료 즉시로 바꿨습니다.',
        thumb: '../musign/images/works/webtest.jpg',
        screen: '../musign/images/works/webtest.jpg',
        url: 'https://job.dokgong.com/webtest/sample',
        urlLabel: 'job.dokgong.com/webtest/sample',
        period: '2021.06 ~ 2022.04 (약 10개월)',
        role: '수험생 화면 전체와 답안 저장, 채점, 결과표',
        team: '사수(기획, 관리자 문제은행 등록), 외주 디자이너(전체 화면 시안)',
        tags: ['PHP', 'MySQL', 'jQuery', 'AJAX', 'Chart.js', '@media print'],
        situation: '시험이 끝나면 종이 OMR을 리더기로 판독하고 엑셀로 채점해 성적이 나오기까지 1~2일이 걸렸습니다. 수험생은 PC, 태블릿, 모바일을 섞어 썼습니다.',
        actions: [
            '회원번호, 시험 번호, 문항 번호, 선택한 답을 담는 임시 답안 테이블을 직접 설계하고, 사수의 문제은행 테이블과 기존 성적 테이블에 이었습니다.',
            '문항을 고를 때마다 AJAX로 저장해 새로고침이나 접속 끊김에도 풀던 답이 복원되게 했습니다.',
            '제출하면 PHP로 채점해 성적 테이블에 저장하고, SELECT로 저장을 확인한 뒤에만 임시 답안을 지웠습니다.',
            '영역별 평균, 표준편차, 상위 비율을 SQL로 집계해 Chart.js 결과표로 그리고, 학교 제출용 A4 성적표를 만들었습니다.',
            '글자 크기, 라이트와 다크 모드, OMR 위치 등 화면설정 10가지를 수험생별로 저장하게 했습니다.',
            '태블릿을 돌릴 때 OMR이 지문을 가리던 문제는 기존 OMR 위치 함수를 다시 부르게 바꿔 해결했습니다.'
        ],
        results: [
            '1~2일 걸리던 성적 산출이 시험 종료 즉시로 바뀌었습니다.',
            '대학 학과 단위 위탁 모의고사로 운영됐습니다(회당 약 100명).'
        ],
        flow: {
            title: '답안이 저장되고 채점되는 순서',
            rows: [['문항 선택', 'AJAX로 임시 답안 저장', '제출 시 PHP 채점', '성적 테이블 저장 확인', '임시 답안 삭제']]
        },
        compareTitle: '시안과 구현',
        captures: [
            { src: '../images/preview_webtest.png', alt: '구현한 웹테스트 응시 화면을 노트북과 휴대폰에서 본 모습', label: '구현 화면: PC와 모바일 응시 화면' },
            { src: '../m2/images/webtest-design-dark.jpg', alt: '외주 디자이너가 만든 웹테스트 메인 다크 모드 시안. 화면설정 안내 상자와 영역별 응시 표가 있다', label: '외주 디자이너 시안: 메인 다크 모드', half: true },
            { src: '../m2/images/webtest-design-light.jpg', alt: '외주 디자이너가 만든 웹테스트 메인 라이트 모드 시안', label: '외주 디자이너 시안: 메인 라이트 모드', half: true },
            { src: '../m2/images/webtest-design-answer.jpg', alt: '외주 디자이너가 만든 정답 및 해설 PC 시안. 정답표, 문항별 정답률과 선택 비율 그래프, 해설 영역이 있다', label: '외주 디자이너 시안: 정답 및 해설 PC', wide: true },
            { src: '../m2/images/webtest-design-answer-mo.jpg', alt: '외주 디자이너가 만든 정답 및 해설 모바일 시안', label: '외주 디자이너 시안: 정답 및 해설 모바일', narrow: true }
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
        cardRole: '사내 디자이너 시안 퍼블리싱, 신청 폼과 DB 저장',
        cardResult: '병뚜껑이 튕겨 나가는 인트로를 영상 없이 CSS 트랜지션으로 만들었습니다.',
        thumb: '../musign/images/works/tnjad.jpg',
        screen: '../m2/images/tnjad-mo.jpg',
        url: 'https://tnjbiz1.mycafe24.com/intro/6811772779117/',
        urlLabel: '사이트 보기',
        period: '2024.04 ~ 2024.05',
        role: '사내 디자이너 시안을 받아 퍼블리싱, 인터랙션 구현',
        team: '사내 디자이너(시안)',
        tags: ['HTML5', 'CSS3', 'jQuery', 'Slick', 'AOS', 'CSS Keyframes'],
        situation: '병원 마케팅 광고 랜딩페이지입니다. 광고로 들어오는 사람 대부분이 모바일이라는 마케팅 담당자의 말을 듣고 본문을 모바일 폭에 맞췄고, 긴 페이지 어디서든 바로 상담을 남길 수 있어야 했습니다.',
        actions: [
            '시안의 병뚜껑 인트로를 영상 없이 CSS 트랜지션과 상태 클래스로 구현했습니다.',
            '화면 아래에 접었다 펴는 신청 폼을 고정하고, 전화번호를 정규식으로 검증한 뒤 신청 값을 DB에 저장하게 했습니다.',
            'PC에서는 본문을 왼쪽에 두고 남는 오른쪽에 홈페이지, 블로그, 인스타그램 링크를 고정했습니다.'
        ],
        results: [
            '사내 디자이너 시안의 인트로 모션, 형광펜 효과, 숫자 카운팅을 약 2주 만에 구현했습니다.'
        ],
        captures: [
            { src: '../images/preview_tnjad.png', alt: 'T&J AD 병원 마케팅 랜딩페이지 화면', label: '랜딩 화면' }
        ]
    },
    {
        id: 'tnjt',
        company: '티앤제이비즈',
        filter: 'tnj',
        year: '2024',
        type: 'web',
        theme: '#26303f',
        title: 'T&JT 기업 사이트 수정과 8개 언어 번역 메뉴',
        cardRole: '기존 사이트 내용 수정, 번역 메뉴 구현',
        cardResult: '구글 번역 스크립트로 8개 언어 선택 메뉴를 붙였습니다.',
        thumb: '../musign/images/works/tnjt.jpg',
        screen: '../musign/images/works/tnjt.jpg',
        url: 'http://www.tnjt.co.kr/',
        urlLabel: 'www.tnjt.co.kr',
        period: '2024.10.07 ~ 2024.10.17',
        role: '기존 사이트 내용 수정과 추가, 구글 번역 스크립트 연동, 국기 드롭다운 메뉴',
        team: '',
        tags: ['HTML5', 'CSS3', 'JavaScript', '구글 번역'],
        situation: '오래 업데이트되지 않은 기업 사이트의 사업 내용과 제품 정보를 고치고, 해외 사업 때문에 여러 언어로 볼 수 있게 해야 했습니다.',
        actions: [
            '한국어, 영어, 중국어, 일본어, 스페인어, 러시아어, 몽골어, 우즈베크어를 고르는 국기 메뉴를 만들고 구글 번역 스크립트에 연결했습니다.',
            '번역이 한 번 실행되면 메뉴 글자가 font 태그로 감싸져 언어를 다시 바꿀 수 없었습니다. 누른 요소에서 부모 요소로 거슬러 올라가 언어 값을 찾게 해 고쳤습니다.',
            '메뉴의 언어 이름은 번역되지 않게 notranslate를 넣었습니다.',
            '한국어보다 문장이 길어지는 언어에서 화면이 깨지지 않는지 여백과 줄바꿈을 확인했습니다.'
        ],
        results: ['사이트를 8개 언어로 볼 수 있게 됐고, 번역한 뒤 다른 언어로 다시 바꿀 때 멈추던 문제를 고쳤습니다.'],
        code: '// 번역기가 감싼 FONT, SPAN 태그를 지나 언어 값을 가진 a 태그 찾기\nlet el = event.target;\nwhile (el.nodeName == "FONT" || el.nodeName == "SPAN") {\n    el = el.parentElement;\n}\nconst tolang = el.dataset.lang;',
        captures: []
    },
    {
        id: 'tnjbiz',
        company: '티앤제이비즈',
        filter: 'tnj',
        year: '2025',
        type: 'web',
        theme: '#2d6f5e',
        title: '티앤제이비즈 홈페이지 재구축',
        cardRole: '1인 작업: 시안, 퍼블리싱, PHP include 공통 구조, 문의 메일 발송',
        cardResult: '다음 담당자가 고치기 쉽게 공통 영역과 페이지별 파일을 나눠 1개월 만에 다시 열었습니다.',
        thumb: '../images/preview_tnjbiz.png',
        screen: '../m2/images/tnjbiz.webp',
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
            '모바일 메뉴와 햄버거에서 X로 바뀌는 버튼은 라이브러리 없이 클래스 전환으로 만들었습니다.',
            '문의 폼은 AJAX로 새로고침 없이 회사 메일로 전달되게 하고, 카카오맵 API로 오시는 길을 붙였습니다.'
        ],
        results: [
            '약 1개월 만에 사이트를 다시 열었고, 지금도 운영 중입니다.'
        ],
        code: 'www/\n├── includes/   header.php, footer.php, majorbox.php, send_mail.php\n├── css/        common.css, style.css, about.css, services.css, contact.css\n└── js/         common.js, script.js, services.js, contact.js, about.js',
        captures: [
            { src: '../images/preview_tnjbiz.png', alt: '티앤제이비즈 홈페이지를 여러 기기에서 본 모습', label: '여러 기기 화면' }
        ]
    },
    {
        id: 'delivery',
        company: '마이패스',
        filter: 'mypass',
        year: '2022',
        type: 'flow',
        theme: '#14382b',
        title: '교재 배송관리 시스템',
        cardRole: '기획서를 받아 1인 구현',
        cardResult: '상품별 교재 연결부터 송장 입력까지 출판팀이 한 화면에서 처리하게 했습니다.',
        steps: ['상품에 교재 연결', '결제', '발송 대기와 확인', '송장 입력 후 완료'],
        url: '',
        period: '첫 버전 2022.01, 업그레이드 2022.11 ~ 2023.01',
        role: '배송 테이블 설계, 출판팀 관리자, 수강생 배송 조회 화면',
        team: '실장(기획서와 검수)',
        tags: ['PHP', 'MySQL', 'jQuery', 'AJAX', 'CI보드'],
        situation: '강의 상품에 교재가 들어가면 출판팀이 보내야 했는데, 어떤 상품에 어떤 교재를 언제 보내는지 정리돼 있지 않아 메일과 카톡으로 요청이 오갔습니다.',
        actions: [
            '교재, 상품과 교재 연결, 회차별 배송방법, 결제별 발송 기록을 담는 구조를 기획서를 보고 직접 설계했습니다.',
            '배송 회차를 바꿔도 이미 보낸 기록은 발송 시점 회차로 남게 했습니다.',
            '송장번호가 없으면 완료되지 않게 하고, 1회차를 완료하면 2회차 대기가 자동으로 생기게 했습니다.',
            '송장 일괄 입력, 엑셀 다운로드, 사이트별 필터와 검색을 넣었습니다.'
        ],
        results: ['출판팀이 상품별로 보낼 교재와 회차를 관리자에서 확인하고 송장 입력까지 한 화면에서 처리하게 됐습니다.'],
        captures: []
    }
];

// 전체 프로젝트 아카이브
// detail: 상세 화면이 있는 프로젝트 id / url: 사이트 / sub: 묶음 안의 개별 페이지
window.ARCHIVE = [
    {
        filter: 'tnj', company: '티앤제이비즈', kind: '디자인, 퍼블리싱',
        title: '모모성형외과 상담 랜딩 5종', prefix: 'momo', series: '모모성형외과',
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
        filter: 'tnj', company: '티앤제이비즈', kind: '퍼블리싱, 신청 폼',
        title: 'T&J AD 병원 마케팅 랜딩',
        desc: '사내 디자이너 시안을 모바일 기준으로 퍼블리싱하고, 화면 아래 고정한 신청 폼의 값을 DB에 저장했습니다.',
        period: '2024.04 ~ 2024.05', detail: 'tnjad', url: 'https://tnjbiz1.mycafe24.com/intro/6811772779117/'
    },
    {
        filter: 'tnj', company: '티앤제이비즈', kind: '수정, 번역 메뉴',
        title: 'T&JT 기업 사이트 8개 언어 메뉴',
        desc: '기존 사이트 내용을 고치고 구글 번역을 이용한 언어 선택 메뉴를 붙였습니다.',
        period: '2024.10', detail: 'tnjt', url: 'http://www.tnjt.co.kr/'
    },
    {
        filter: 'tnj', company: '티앤제이비즈', kind: '디자인, 퍼블리싱, PHP',
        title: '티앤제이비즈 홈페이지 재구축',
        desc: '공통 영역을 PHP include로 나누고 문의 메일 발송과 카카오맵을 붙여 약 1개월 만에 새로 만들었습니다.',
        period: '2025.04 ~ 2025.05', detail: 'tnjbiz', url: 'http://www.tnjbiz.co.kr/'
    },
    {
        filter: 'mypass', company: '마이패스', kind: 'PHP, DB 설계',
        title: '교재 배송관리 시스템',
        desc: '기획서를 받아 배송 테이블 설계부터 출판팀 관리자, 수강생 배송 조회까지 혼자 구현했습니다.',
        period: '2022.01, 2022.11 ~ 2023.01', detail: 'delivery'
    },
    {
        filter: 'mypass', company: '마이패스', kind: '퍼블리싱, 데이터 출력',
        title: '독한소방 교수님 소개 페이지',
        desc: '교수님 소개 화면을 퍼블리싱하고, PHP와 MySQL로 카테고리에 맞는 교수님 데이터를 불러오게 했습니다.',
        period: '2021.04 ~ 2021.06', url: 'https://sobang.dokgong.com/professor'
    },
    {
        filter: 'tnj', company: '티앤제이비즈', kind: '디자인, 퍼블리싱',
        title: '정책자금 상담 랜딩 13종', prefix: 'policy', series: '정책자금',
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
        title: '암보험 상담 랜딩 10종', prefix: 'cancer', series: '암보험',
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
        title: '상조 상담 랜딩 4종', prefix: 'sangjo', series: '상조',
        desc: '상조 상담 신청 랜딩페이지입니다.',
        sub: [
            { title: '상조 랜딩 4', date: '2024.06.07', url: 'https://thedbpro.co.kr/intro/6791718077783/' },
            { title: '상조 랜딩 3', date: '2024.05.28', url: 'https://thedbpro.co.kr/intro/6771716867573/' },
            { title: '상조 랜딩 2', date: '2024.05.16', url: 'https://thedbpro.co.kr/intro/6751715845637/' },
            { title: '상조 랜딩 1', date: '2024.02.20', url: 'https://thedbpro.co.kr/intro/6741715845618/' }
        ]
    }
];
