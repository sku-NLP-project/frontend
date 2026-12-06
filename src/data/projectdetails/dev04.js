// dev_04_analysis_failed: AI 초기 분석 실패 테스트 데이터
//
// 데이터 구조 (schemas_v4.json 기준)
// - category: 10개 enum 값 (SERVICE_OVERVIEW ~ RISKS_AND_CONSIDERATIONS)
// - content: 사용자가 확정한 내용 (string | null)
// - draftContent: 사용자가 저장했지만 아직 확정하지 않은 내용 (string | null)
// - aiSuggestion: { content: string, reason?: string } | null
//     planner.drafts[] 는 reason 없이, interviewer.suggestions[] 는 reason 포함
// - status: NOT_STARTED | NEEDS_REVIEW | CONFIRMED (서버가 판단하는 값, AI 출력 아님)

const stages = [
    {
        id: 1,
        category: "SERVICE_OVERVIEW",
        title: "서비스 개요",
        status: "NOT_STARTED",
        content: null,
        draftContent: null,
        aiSuggestion: null
    },
    {
        id: 2,
        category: "PROBLEM_DEFINITION",
        title: "문제 정의",
        status: "NOT_STARTED",
        content: null,
        draftContent: null,
        aiSuggestion: null
    },
    {
        id: 3,
        category: "TARGET_USER",
        title: "주요 타깃 사용자",
        status: "NOT_STARTED",
        content: null,
        draftContent: null,
        aiSuggestion: null
    },
    {
        id: 4,
        category: "USER_NEEDS",
        title: "사용자 니즈",
        status: "NOT_STARTED",
        content: null,
        draftContent: null,
        aiSuggestion: null
    },
    {
        id: 5,
        category: "SOLUTION_STRATEGY",
        title: "해결 전략",
        status: "NOT_STARTED",
        content: null,
        draftContent: null,
        aiSuggestion: null
    },
    {
        id: 6,
        category: "DIFFERENTIATION",
        title: "기존 서비스와의 차별성",
        status: "NOT_STARTED",
        content: null,
        draftContent: null,
        aiSuggestion: null
    },
    {
        id: 7,
        category: "CORE_FEATURES",
        title: "핵심 기능",
        status: "NOT_STARTED",
        content: null,
        draftContent: null,
        aiSuggestion: null
    },
    {
        id: 8,
        category: "MVP_SCOPE",
        title: "MVP 구현 범위",
        status: "NOT_STARTED",
        content: null,
        draftContent: null,
        aiSuggestion: null
    },
    {
        id: 9,
        category: "FEASIBILITY",
        title: "실현 가능성",
        status: "NOT_STARTED",
        content: null,
        draftContent: null,
        aiSuggestion: null
    },
    {
        id: 10,
        category: "RISKS_AND_CONSIDERATIONS",
        title: "잠재적 위험 및 고려사항",
        status: "NOT_STARTED",
        content: null,
        draftContent: null,
        aiSuggestion: null
    }
];

export const projectDetail = {
    id: 4,
    scenarioId: "dev_04_analysis_failed",
    title: "AI 맞춤형 진로 탐색 서비스",
    description:
        "사용자의 관심사와 역량을 분석해 적합한 진로를 추천하는 서비스. AI 초기 분석 오류 및 재분석 요청을 검증하는 테스트",

    // planner.next_stage (분석 전이라 null) / 헤더 표시용 문구
    currentStage: null,
    currentStageTitle: "초기 분석",

    // planner.missing_categories
    missingCategories: [
        "SERVICE_OVERVIEW",
        "PROBLEM_DEFINITION",
        "TARGET_USER",
        "USER_NEEDS",
        "SOLUTION_STRATEGY",
        "DIFFERENTIATION",
        "CORE_FEATURES",
        "MVP_SCOPE",
        "FEASIBILITY",
        "RISKS_AND_CONSIDERATIONS"
    ],

    // 초기 분석 실패 정보
    analysisStatus: "FAILED",

    analysisError: {
        code: "AI_ANALYSIS_FAILED",
        message:
            "AI 분석 중 일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.",
        occurredAt: "2026-12-04 09:30:00",
        retryable: true
    },

    // 프로젝트 전체 대화 내역
    // type 없음  → 일반 말풍선
    // type: "error" → 오류 카드 (title, retryable 사용)
    // type: "suggestion" → AI 제안 카드 (stageCategory + content)
    // type: "critic_review" → Critic 검토 카드 (content = { message, issues[] })
    conversationHistory: [
        {
            id: "d4-m1",
            role: "user",
            content:
                "사용자의 관심사와 역량을 분석해서 적합한 진로를 추천해 주는 AI 서비스를 만들고 싶어요."
        },
        {
            id: "d4-m2",
            role: "assistant",
            agent: "Planner",
            content:
                "입력하신 아이디어를 바탕으로 서비스의 핵심 목적과 주요 기획 요소를 분석하고 있습니다."
        },
        {
            id: "d4-m3",
            role: "assistant",
            agent: "System",
            type: "error",
            title: "서버 연결 오류",
            content:
                "AI 분석 중 일시적인 오류가 발생했습니다. 분석 결과를 생성하지 못했습니다.\n잠시 후 다시 분석을 요청해 주세요.",
            errorCode: "AI_ANALYSIS_FAILED",
            retryable: true
        }
    ],

    stages
};