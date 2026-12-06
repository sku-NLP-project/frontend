
// dev_01_missing_info: 정보 부족형 테스트 데이터

const rawStages = [
    {
        id: 1,
        category: "SERVICE_OVERVIEW",
        title: "서비스 개요",
        status: "NEEDS_REVIEW",
        content: {
            oneLineDefinition: "대학생을 위한 스터디 출석 관리 앱",
            serviceForm: "모바일 앱",
            missing: "스터디 운영 방식, 출석 확인 방식, 제공 가치 등은 아직 확인되지 않았습니다."
        },
        messages: [
            {
                id: "d1-m1",
                role: "user",
                content: "대학생을 위한 스터디 출석 관리 앱을 만들고 싶어요."
            },
            {
                id: "d1-m2",
                role: "assistant",
                agent: "Planner",
                content: "대학생 대상 스터디 출석 관리 앱이라는 기본 아이디어는 확인했습니다. 다만 출석을 어떤 방식으로 관리하고 어떤 문제를 해결하려는지는 아직 구체적이지 않습니다."
            },
            {
                id: "d1-m3",
                role: "assistant",
                agent: "Interviewer",
                content: "스터디에서 현재 출석을 관리할 때 가장 불편한 점은 무엇인가요? 예를 들어 출석 기록 누락, 지각 확인, 참여율 관리 중 어떤 문제에 가까운가요?",
                nextStage: "PROBLEM_DEFINITION",
                nextQuestion: "스터디 출석 관리에서 가장 해결하고 싶은 문제는 무엇인가요?"
            }
        ]
    },
    {
        id: 2,
        category: "PROBLEM_DEFINITION",
        title: "문제 정의",
        status: "NOT_STARTED",
        content: null,
        messages: []
    },
    {
        id: 3,
        category: "TARGET_USER",
        title: "주요 타깃 사용자",
        status: "NEEDS_REVIEW",
        content: {
            primaryTarget: "대학생",
            missing: "대학생 중에서도 스터디장, 일반 스터디원 등 구체적인 주요 사용자는 확인되지 않았습니다."
        },
        messages: [
            {
                id: "d1-m4",
                role: "assistant",
                agent: "Planner",
                content: "현재 확인된 타깃은 대학생입니다. 스터디장과 스터디원 중 누가 주로 앱을 사용하게 될지는 추가 확인이 필요합니다."
            }
        ]
    },
    {
        id: 4,
        category: "USER_NEEDS",
        title: "사용자 니즈",
        status: "NOT_STARTED",
        content: null,
        messages: []
    },
    {
        id: 5,
        category: "SOLUTION_STRATEGY",
        title: "해결 전략",
        status: "NOT_STARTED",
        content: null,
        messages: []
    },
    {
        id: 6,
        category: "DIFFERENTIATION",
        title: "기존 서비스와의 차별성",
        status: "NOT_STARTED",
        content: null,
        messages: []
    },
    {
        id: 7,
        category: "CORE_FEATURES",
        title: "핵심 기능",
        status: "NOT_STARTED",
        content: null,
        messages: []
    },
    {
        id: 8,
        category: "MVP_SCOPE",
        title: "MVP 구현 범위",
        status: "NOT_STARTED",
        content: null,
        messages: []
    },
    {
        id: 9,
        category: "FEASIBILITY",
        title: "실현 가능성",
        status: "NOT_STARTED",
        content: null,
        messages: []
    },
    {
        id: 10,
        category: "RISKS_AND_CONSIDERATIONS",
        title: "잠재적 위험 및 고려사항",
        status: "NOT_STARTED",
        content: null,
        messages: []
    }
];

// 프로젝트 전체 대화 내역
const conversationHistory = rawStages.flatMap(
    (stage) => stage.messages
);

// 기획 항목 데이터 분리
const stages = rawStages.map(({ messages, content, ...stage }) => ({
    ...stage,
    content: null,
    aiSuggestion: content,
    aiSuggestionStatus: content ? "PENDING" : null
}));

export const projectDetail = {
    id: 1,
    scenarioId: "dev_01_missing_info",
    title: "대학생 스터디 출석 관리 앱",
    description:
        "대학생을 위한 스터디 출석 관리 앱. 초기 아이디어에서 부족한 기획 요소를 탐지하는 정보 부족형 테스트",

    progress: 0,
    confirmedCount: 0,
    reviewCount: 2,

    currentStage: "SERVICE_OVERVIEW",
    currentStageTitle: "서비스 개요",

    providedCategories: [],
    partialCategories: ["SERVICE_OVERVIEW", "TARGET_USER"],

    missingCategories: [
        "PROBLEM_DEFINITION",
        "USER_NEEDS",
        "SOLUTION_STRATEGY",
        "DIFFERENTIATION",
        "CORE_FEATURES",
        "MVP_SCOPE",
        "FEASIBILITY",
        "RISKS_AND_CONSIDERATIONS"
    ],

    constraints: [
        "대학생 대상 스터디 출석 관리 앱"
    ],

    conversationHistory,
    stages
};
