
// dev_03_multi_turn_context: 다중 턴 문맥 유지·수정형 테스트 데이터

const conversationHistory = [
    {
        id: "d3-t1-u",
        role: "user",
        turn: 1,
        content: "기숙사 거주자끼리 가전제품이나 생활용품을 신입 입사자에게 중고거래하는 서비스를 만들고 싶어요. 웹으로만 만들고, 회원가입 없이 학교 이메일 인증만 사용하고 싶어요. 거래 수수료는 무료로 하고 처음에는 보증금 결제도 고려하고 있어요."
    },
    {
        id: "d3-t1-a",
        role: "assistant",
        agent: "Planner",
        turn: 1,
        content: "기숙사 거주자 사이의 생활용품 거래를 돕는 웹 서비스로 이해했습니다. 학교 이메일 인증만으로 이용자를 확인하고 거래 수수료는 무료로 제공하는 방향이며, 보증금 결제는 초기 검토 사항으로 기록하겠습니다."
    },
    {
        id: "d3-t2-u",
        role: "user",
        turn: 2,
        content: "퇴사와 입사 시기가 겹치는 짧은 기간에 거래가 몰려요. 기존 당근마켓은 외부인도 포함되어 있고, 짧은 기간에 짐을 한꺼번에 처분하기 어려워요. 판매자는 일괄 처분을 원하고 구매자는 저렴하고 같은 기숙사 안에서 안전하게 직거래하고 싶어요."
    },
    {
        id: "d3-t2-a",
        role: "assistant",
        agent: "Interviewer",
        turn: 2,
        content: "핵심 문제는 입·퇴사 시기의 짧은 거래 기간, 기숙사 외부인과 섞이는 거래 환경, 다수 물품의 개별 판매 부담으로 정리할 수 있습니다."
    },
    {
        id: "d3-t3-u",
        role: "user",
        turn: 3,
        content: "기숙사 거주자만 이용하도록 하고, 방 단위 묶음 판매와 건물별 게시글, 1:1 채팅을 제공하고 싶어요. 학교 구성원만 이용할 수 있다는 점과 건물 단위 묶음 판매를 차별점으로 생각하고 있어요."
    },
    {
        id: "d3-t3-a",
        role: "assistant",
        agent: "Planner",
        turn: 3,
        content: "기숙사 거주자 대상, 건물별 게시글, 방 단위 묶음 판매, 1:1 채팅을 핵심 방향으로 정리했습니다. 학교 이메일 인증은 가입 절차 대신 이용 자격 확인에 사용하는 조건으로 기록하겠습니다."
    },
    {
        id: "d3-t4-u",
        role: "user",
        turn: 4,
        content: "보증금은 구현과 환불 분쟁 때문에 완전히 제외할게요. 현장 직거래만 지원하고, MVP는 건물별 게시글, 묶음 판매, 1:1 채팅 세 가지 기능만 포함해 주세요. 보증금이나 앱, 별도 회원가입은 제외하고 한 대학 기숙사에서 4주 파일럿을 진행하고 싶어요."
    },
    {
        id: "d3-t4-a",
        role: "assistant",
        agent: "Planner",
        turn: 4,
        content: "조건 변경을 반영했습니다. 보증금 결제는 제외하고 현장 직거래만 지원합니다. 모바일 앱과 별도 회원가입도 제외하며, MVP는 건물별 게시글·묶음 판매·1:1 채팅 세 기능으로 제한합니다. 한 대학 기숙사에서 4주 파일럿을 진행하는 조건으로 갱신했습니다."
    },
    {
        id: "d3-t5-u",
        role: "user",
        turn: 5,
        content: "가장 큰 위험은 거래 약속을 잡고 나타나지 않는 노쇼일 것 같아요. 지금까지의 내용을 요약하고 아직 부족한 부분도 알려주세요."
    },
    {
        id: "d3-t5-a",
        role: "assistant",
        agent: "Critic",
        turn: 5,
        content: "현재 기획은 기숙사 거주자 전용 웹 중고거래 서비스이며, 학교 이메일 인증만 사용하고 별도 회원가입·보증금 결제·거래 수수료는 없습니다. 현장 직거래만 지원하고 4주 파일럿에서 세 가지 MVP 기능을 검증합니다. 주요 위험은 노쇼이며, 노쇼 대응 정책과 파일럿 운영·기술 구현 계획을 추가로 구체화해야 합니다.",
        issues: [
            {
                type: "RISK",
                category: "RISKS_AND_CONSIDERATIONS",
                title: "거래 노쇼 대응 방안 부족",
                description: "회원가입과 보증금 결제가 없는 조건에서 거래 약속 후 나타나지 않는 사용자를 어떻게 관리할지 정해지지 않았습니다.",
                suggestion: "거래 약속 확인, 취소·불참 기록, 신고 및 재발 방지 등 보증금 없이 적용할 수 있는 운영 정책을 검토하세요."
            },
            {
                type: "MISSING",
                category: "FEASIBILITY",
                title: "파일럿 실행 계획 부족",
                description: "4주 파일럿의 기술 스택, 개발 인력, 학교 이메일 인증 방식, 운영 담당자 및 참여자 모집 계획이 구체화되지 않았습니다.",
                suggestion: "파일럿에 필요한 개발 범위와 운영 절차, 학교 이메일 인증 구현 방식을 정리하세요."
            }
        ]
    }
];

const rawStages = [
    {
        id: 1,
        category: "SERVICE_OVERVIEW",
        title: "서비스 개요",
        status: "NEEDS_REVIEW",
        content: {
            oneLineDefinition: "한 대학 기숙사 거주자들이 생활용품을 건물별로 등록하고 현장 직거래하는 웹 기반 중고거래 플랫폼",
            serviceForm: "웹 서비스",
            coreValue: "같은 기숙사 거주자 간 거래와 퇴사 시기 생활용품의 빠른 처분을 지원",
            currentPolicy: ["기숙사 거주자 대상", "학교 이메일 인증", "별도 회원가입 없음", "거래 수수료 무료", "현장 직거래만 지원"],
            changedFromInitialIdea: "초기에는 보증금 결제를 고려했으나 4번째 대화에서 구현 및 환불 분쟁 우려로 완전히 제외"
        }
    },
    {
        id: 2,
        category: "PROBLEM_DEFINITION",
        title: "문제 정의",
        status: "NEEDS_REVIEW",
        content: {
            problemSituation: "기숙사 입·퇴사 시기가 겹치는 짧은 기간에 생활용품 거래 수요가 집중됩니다.",
            existingLimitations: ["일반 중고거래 플랫폼은 기숙사 외부인도 포함", "짧은 기간에 다수 물품을 개별 판매하기 어려움"],
            sellerPainPoints: ["퇴사 전 생활용품을 한꺼번에 처분하고 싶음"],
            buyerPainPoints: ["저렴하게 구매하고 싶음", "같은 기숙사 안에서 안전하게 직거래하고 싶음"]
        }
    },
    {
        id: 3,
        category: "TARGET_USER",
        title: "주요 타깃 사용자",
        status: "NEEDS_REVIEW",
        content: {
            primaryTarget: "한 대학 기숙사에 거주하는 학생",
            sellerTarget: "퇴사 시 생활용품을 빠르게 처분하려는 기숙사 거주자",
            buyerTarget: "입사 또는 거주 중 생활용품을 저렴하게 구매하려는 기숙사 거주자",
            eligibility: "학교 이메일 인증을 통한 기숙사 이용 자격 확인",
            missing: "대상 기숙사 범위와 학교 이메일 인증의 실제 검증 절차는 구체화가 필요합니다."
        }
    },
    {
        id: 4,
        category: "USER_NEEDS",
        title: "사용자 니즈",
        status: "NEEDS_REVIEW",
        content: {
            sellerNeeds: ["짧은 퇴사 기간 안에 여러 물품을 한 번에 처분하고 싶음"],
            buyerNeeds: ["저렴한 가격으로 생활용품을 구매하고 싶음", "같은 기숙사 거주자와 편리하게 직거래하고 싶음"],
            sharedNeeds: ["기숙사 건물 기준으로 거래 대상을 확인하고 싶음", "거래 상대와 1:1로 소통하고 싶음"]
        }
    },
    {
        id: 5,
        category: "SOLUTION_STRATEGY",
        title: "해결 전략",
        status: "NEEDS_REVIEW",
        content: {
            solutionMethod: "학교 이메일 인증으로 이용 자격을 확인하고, 건물별 게시글과 방 단위 묶음 판매 및 1:1 채팅을 제공한 뒤 현장 직거래로 연결",
            process: ["학교 이메일 인증", "건물별 게시글 확인", "개별 또는 묶음 상품 등록·탐색", "1:1 채팅으로 거래 약속", "기숙사 내 현장 직거래"],
            transactionPolicy: "현장 직거래만 지원하며 보증금·에스크로 결제는 제공하지 않음"
        }
    },
    {
        id: 6,
        category: "DIFFERENTIATION",
        title: "기존 서비스와의 차별성",
        status: "NEEDS_REVIEW",
        content: {
            comparisonTarget: "지역 기반 일반 중고거래 플랫폼",
            differentiators: [
                { title: "기숙사 거주자 중심", description: "학교 이메일 인증을 통해 한 대학 기숙사 이용자를 대상으로 함" },
                { title: "건물별 게시글", description: "기숙사 건물 단위로 거래 게시글을 확인할 수 있음" },
                { title: "방 단위 묶음 판매", description: "여러 생활용품을 묶어 한 번에 처분할 수 있도록 지원" }
            ],
            positioning: "한 대학 기숙사 입·퇴사 시기의 생활용품 거래에 집중하는 웹 플랫폼"
        }
    },
    {
        id: 7,
        category: "CORE_FEATURES",
        title: "핵심 기능",
        status: "NEEDS_REVIEW",
        content: {
            featureList: [
                { name: "건물별 게시글", description: "기숙사 건물별로 거래 게시글을 등록하고 확인" },
                { name: "묶음 판매", description: "여러 생활용품을 하나의 묶음으로 등록하고 판매" },
                { name: "1:1 채팅", description: "판매자와 구매자가 거래 조건 및 현장 만남을 조율" }
            ],
            excludedFeatures: ["보증금 결제", "모바일 앱", "별도 회원가입", "거래 수수료 결제"]
        }
    },
    {
        id: 8,
        category: "MVP_SCOPE",
        title: "MVP 구현 범위",
        status: "NEEDS_REVIEW",
        content: {
            includedFeatures: ["건물별 게시글", "묶음 판매", "1:1 채팅"],
            excludedFeatures: ["보증금 결제 및 에스크로", "모바일 앱", "별도 회원가입", "커뮤니티", "거래 수수료"],
            platform: "웹",
            transactionMethod: "현장 직거래",
            pilot: "한 대학 기숙사에서 4주 파일럿",
            constraints: ["학교 이메일 인증만 사용", "거래 수수료 무료"]
        }
    },
    {
        id: 9,
        category: "FEASIBILITY",
        title: "실현 가능성",
        status: "NOT_STARTED",
        content: null
    },
    {
        id: 10,
        category: "RISKS_AND_CONSIDERATIONS",
        title: "잠재적 위험 및 고려사항",
        status: "NEEDS_REVIEW",
        content: {
            risks: [
                { title: "거래 노쇼", description: "거래 약속을 잡은 사용자가 현장에 나타나지 않을 수 있음" },
                { title: "인증 및 이용 자격 확인", description: "학교 이메일 인증만으로 실제 기숙사 거주자를 확인할 수 있는지 검토가 필요함" },
                { title: "거래 분쟁", description: "보증금이나 결제 중재 없이 현장 직거래를 진행할 때 발생할 수 있는 분쟁 대응 정책이 필요함" }
            ],
            responsePlans: [],
            missing: "노쇼 대응 정책과 신고·분쟁 처리 절차는 아직 확정되지 않았습니다."
        }
    }
];

// 기획 항목 데이터 분리
const stages = rawStages.map(({ content, ...stage }) => ({
    ...stage,
    content: null,
    aiSuggestion: content,
    aiSuggestionStatus: content ? "PENDING" : null
}));

export const projectDetail = {
    id: 3,
    scenarioId: "dev_03_multi_turn_context",
    title: "캠퍼스 기숙사 중고거래 플랫폼",
    description:
        "기숙사생 간 생활용품 중고거래 웹 서비스. 다중 턴 문맥 유지와 조건 변경 반영을 검증하는 테스트",

    progress: 0,
    confirmedCount: 0,
    reviewCount: 9,

    currentStage: "SERVICE_OVERVIEW",
    currentStageTitle: "서비스 개요",

    providedCategories: [
        "SERVICE_OVERVIEW",
        "PROBLEM_DEFINITION",
        "TARGET_USER",
        "USER_NEEDS",
        "SOLUTION_STRATEGY",
        "DIFFERENTIATION",
        "CORE_FEATURES",
        "MVP_SCOPE"
    ],

    partialCategories: ["RISKS_AND_CONSIDERATIONS"],
    missingCategories: ["FEASIBILITY"],

    constraints: [
        "웹 서비스만 제공하고 모바일 앱은 제외",
        "별도 회원가입 없이 학교 이메일 인증만 사용",
        "거래 수수료 무료",
        "보증금 결제는 제외하고 현장 직거래만 지원",
        "한 대학 기숙사에서 4주 파일럿 진행"
    ],

    expectedIssues: [
        "회원가입과 보증금 결제가 없는 조건에서 노쇼 대응 방안 부족",
        "4주 파일럿의 기술 스택, 개발 인력, 학교 이메일 인증, 운영 계획 등 실현 가능성 정보 부족"
    ],

    conversationHistory,
    stages
};
