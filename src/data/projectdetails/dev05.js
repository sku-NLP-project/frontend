// src/data/projectdetails/dev05_ai_review.js
// AI 제안 + Critic 검토 확인용 더미데이터
//
// 데이터 구조 (schemas_v4.json 기준)
// - stage.content: 사용자가 확정한 내용 (string | null)
// - stage.draftContent: 저장했지만 확정하지 않은 내용 (string | null)
// - stage.aiSuggestion: { content: string, reason?: string } | null
// - suggestion 메시지: content = stage.aiSuggestion 과 같은 { content, reason }
// - critic_review 메시지: content = { message, issues[] }
//     issues[] = { id, type, categories[], description, question }
//     type: CONTRADICTION(모순) | MISSING(누락) | UNCLEAR(불명확) | MISALIGNED(불일치) | RISK(위험)

// 주요 타깃 사용자: AI 제안 (채팅 카드와 우측 기획서가 같은 제안을 가리킴)
const targetUserSuggestion = {
    content:
        "주요 대상: 대학 생활 정보를 찾는 데 어려움을 겪는 신입생\n" +
        "보조 대상: 교내 시설 및 프로그램 정보를 자주 확인하는 재학생\n" +
        "특징: 학교 공지사항, 시설 운영시간, 교내 프로그램 정보를 여러 채널에서 확인하는 대학생",
    reason:
        "학교생활에 익숙하지 않은 신입생이 가장 필요하다고 하셨고, 재학생도 이용하길 원하셨기 때문입니다.",
};

// 핵심 기능: AI 제안
const coreFeaturesSuggestion = {
    content:
        "1. 학교 공지사항 및 주요 일정 통합 조회\n" +
        "2. 교내 시설 위치와 운영시간 안내\n" +
        "3. 교내 프로그램 및 행사 정보 제공\n" +
        "4. 관심 정보 즐겨찾기 및 알림",
    reason:
        "공지사항, 시설 위치, 운영시간, 행사 정보를 확인하고 싶다고 답하셨기 때문입니다.",
};

export const projectDetail = {
    id: 5,
    title: "대학생 맞춤형 캠퍼스 생활 지원 서비스",
    currentStage: "TARGET_USER",

    conversationHistory: [
        {
            id: 1,
            role: "user",
            content: "대학생들이 학교생활에 필요한 정보를 한곳에서 확인할 수 있는 서비스를 만들고 싶어요. 학교 공지나 시설 정보 등을 찾으려면 여러 사이트를 돌아다녀야 해서 불편하더라고요.",
        },
        {
            id: 2,
            role: "assistant",
            agent: "Planner",
            content: "좋은 아이디어예요. 여러 채널에 흩어진 캠퍼스 정보를 통합하는 서비스로 발전시킬 수 있겠네요. 우선 서비스 개요와 해결하려는 문제를 정리해 보겠습니다.",
        },
        {
            id: 3,
            role: "assistant",
            agent: "Planner",
            content: "현재 아이디어를 바탕으로 서비스 개요와 문제 정의를 정리했어요. 다음으로 이 서비스가 가장 필요한 사용자를 구체화해 볼게요.",
        },
        {
            id: 4,
            role: "assistant",
            agent: "Interviewer",
            content: "주요 타깃 사용자는 누구라고 생각하시나요? 신입생, 재학생, 졸업 예정자 등 구체적인 대상을 떠올려 보세요.",
        },
        {
            id: 5,
            role: "user",
            content: "학교에 처음 입학해서 학교생활에 익숙하지 않은 신입생이 가장 필요로 할 것 같아요. 재학생도 이용할 수 있으면 좋겠어요.",
        },
        {
            id: 6,
            role: "assistant",
            agent: "Interviewer",
            type: "suggestion",
            stageCategory: "TARGET_USER",
            content: targetUserSuggestion,
        },
        {
            id: 7,
            role: "assistant",
            agent: "Interviewer",
            content: "말씀해 주신 내용을 바탕으로 주요 타깃 사용자에 대한 AI 초안을 제안했어요. 오른쪽 기획서의 AI 제안 영역에서 내용을 확인하고 확정하거나 수정할 수 있습니다.",
        },
        {
            id: 8,
            role: "user",
            content: "신입생을 우선 대상으로 하는 게 좋겠어요. 처음 학교에 적응할 때 필요한 정보를 제공하는 데 집중하고 싶어요.",
        },
        {
            id: 9,
            role: "assistant",
            agent: "Interviewer",
            content: "좋아요. 신입생을 핵심 타깃으로 두고 재학생은 확장 대상으로 고려하는 방향이 적절하겠어요. 다음으로 핵심 기능을 구체화해 보겠습니다.",
        },
        {
            id: 10,
            role: "assistant",
            agent: "Interviewer",
            content: "이 서비스에서 가장 먼저 제공해야 할 기능은 무엇일까요? 공지사항 조회, 시설 안내, 교내 행사 정보 등을 생각해 볼 수 있어요.",
        },
        {
            id: 11,
            role: "user",
            content: "학교 공지사항이랑 시설 위치, 운영시간을 확인할 수 있으면 좋겠어요. 교내 행사나 프로그램 정보도 있으면 유용할 것 같아요.",
        },
        {
            id: 12,
            role: "assistant",
            agent: "Interviewer",
            type: "suggestion",
            stageCategory: "CORE_FEATURES",
            content: coreFeaturesSuggestion,
        },
        {
            id: 13,
            role: "assistant",
            agent: "Interviewer",
            content: "말씀하신 기능을 바탕으로 핵심 기능의 AI 제안을 작성했어요. 실제 MVP에서는 우선순위를 정해 핵심 기능부터 구현하는 것이 좋습니다.",
        },
        {
            id: 14,
            role: "assistant",
            agent: "Critic",
            type: "critic_review",
            content: {
                message: "현재 기획에서 구체화가 필요한 부분이 발견되었습니다.",
                issues: [
                    {
                        id: 1,
                        type: "MISSING",
                        categories: ["SERVICE_OVERVIEW"],
                        description:
                            "공지사항, 시설 정보, 프로그램 정보 중 어떤 정보를 우선 제공할지 아직 정해지지 않았습니다.",
                        question:
                            "초기 버전에서는 어떤 정보를 가장 먼저 제공하고 싶으신가요?",
                    },
                    {
                        id: 2,
                        type: "CONTRADICTION",
                        categories: ["TARGET_USER", "CORE_FEATURES"],
                        description:
                            "신입생과 재학생을 모두 대상으로 설정했지만 두 집단이 필요로 하는 정보가 달라, 핵심 기능의 방향이 충돌할 수 있습니다.",
                        question:
                            "가장 먼저 해결하고 싶은 사용자의 불편은 무엇인가요?",
                    },
                ],
            },
        },
        {
            id: 15,
            role: "assistant",
            agent: "Critic",
            content: "검토 결과, 서비스 제공 정보의 우선순위와 핵심 타깃을 더 구체화하면 좋겠습니다. 특히 서비스 개요는 이미 확정된 내용이므로 상태를 변경하지 않고 검토 이슈만 안내하고 있어요.",
        },
        {
            id: 16,
            role: "user",
            content: "초기에는 신입생을 대상으로 공지사항과 시설 정보를 먼저 제공하고 싶어요. 행사 정보는 이후에 추가해도 될 것 같습니다.",
        },
        {
            id: 17,
            role: "assistant",
            agent: "Interviewer",
            content: "좋습니다. 초기 서비스의 정보 범위를 공지사항과 시설 정보로 좁히면 MVP의 구현 범위도 더 명확해질 수 있겠네요. 해당 내용을 반영해 기획을 보완해 보세요.",
        },
        {
            id: 18,
            role: "user",
            content: "실현 가능성은 학교에서 제공하는 공개 정보를 활용하는 방향으로 생각하고 있어요. 다만 학교마다 정보 제공 방식이 다를 수 있을 것 같아요.",
        },
        {
            id: 19,
            role: "assistant",
            agent: "Interviewer",
            content: "학교별 데이터 제공 방식의 차이는 중요한 고려사항이에요. 초기에는 한 개 학교를 대상으로 데이터 수집과 갱신 방식을 검증하는 방향을 제안합니다.",
        },
    ],

    stages: [
        {
            id: 1,
            category: "SERVICE_OVERVIEW",
            title: "서비스 개요",
            status: "CONFIRMED",
            content:
                "한 줄 정의: 대학생에게 필요한 캠퍼스 생활 정보를 한곳에서 제공하는 통합 안내 서비스\n" +
                "서비스 형태: 모바일 애플리케이션\n" +
                "핵심 가치: 분산된 캠퍼스 정보를 통합해 대학생활 정보 탐색의 번거로움을 줄이는 것",
            draftContent: null,
            aiSuggestion: null,
        },
        {
            id: 2,
            category: "PROBLEM_DEFINITION",
            title: "문제 정의",
            status: "CONFIRMED",
            content:
                "주요 문제: 대학생들이 학교생활에 필요한 정보를 여러 채널에서 각각 찾아야 하는 불편이 있음\n" +
                "원인: 공지사항, 시설 정보, 교내 프로그램 등이 서로 다른 웹사이트와 게시판에 분산되어 있음\n" +
                "영향: 필요한 정보를 찾는 데 시간이 오래 걸리고 중요한 정보를 놓칠 수 있음",
            draftContent: null,
            aiSuggestion: null,
        },
        {
            id: 3,
            category: "TARGET_USER",
            title: "주요 타깃 사용자",
            status: "NEEDS_REVIEW",
            content: null,
            draftContent: null,
            aiSuggestion: targetUserSuggestion,
        },
        {
            id: 4,
            category: "USER_NEEDS",
            title: "사용자 니즈",
            status: "NOT_STARTED",
            content: null,
            draftContent: null,
            aiSuggestion: null,
        },
        {
            id: 5,
            category: "SOLUTION_STRATEGY",
            title: "해결 전략",
            status: "CONFIRMED",
            content:
                "전략: 학교생활에 필요한 정보를 하나의 플랫폼에서 통합 제공\n" +
                "접근 방식: 학교 공식 채널의 정보를 수집하고 사용자 목적에 맞게 분류하여 제공",
            draftContent: null,
            aiSuggestion: null,
        },
        {
            id: 6,
            category: "DIFFERENTIATION",
            title: "기존 서비스와의 차별성",
            status: "CONFIRMED",
            content:
                "기존 서비스의 한계: 학교 정보가 공식 홈페이지, 학과 게시판, 커뮤니티 등에 분산되어 있음\n" +
                "차별점: 여러 채널에 흩어진 캠퍼스 생활 정보를 한곳에서 탐색할 수 있도록 통합 제공",
            draftContent: null,
            aiSuggestion: null,
        },
        {
            id: 7,
            category: "CORE_FEATURES",
            title: "핵심 기능",
            status: "NEEDS_REVIEW",
            content: null,
            draftContent: null,
            aiSuggestion: coreFeaturesSuggestion,
        },
        {
            id: 8,
            category: "MVP_SCOPE",
            title: "MVP 구현 범위",
            status: "NOT_STARTED",
            content: null,
            draftContent: null,
            aiSuggestion: null,
        },
        {
            id: 9,
            category: "FEASIBILITY",
            title: "실현 가능성",
            status: "NEEDS_REVIEW",
            content: null,
            draftContent:
                "구현 계획: 초기에는 학교 공지사항과 교내 시설 정보부터 제공할 예정\n" +
                "필요 자원: 학교 정보 수집 및 정리를 위한 데이터 관리 기능\n" +
                "확인 필요: 학교 공식 데이터와 연동할 수 있는지 확인이 필요함",
            aiSuggestion: null,
        },
        {
            id: 10,
            category: "RISKS_AND_CONSIDERATIONS",
            title: "잠재적 위험 및 고려사항",
            status: "NOT_STARTED",
            content: null,
            draftContent: null,
            aiSuggestion: null,
        },
    ],
};