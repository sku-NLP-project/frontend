// src/data/projectdetails/dev06_all_confirmed.js
// 모든 기획 단계 확정용 더미데이터
//
// 데이터 구조 (schemas_v4.json 기준)
// - stage.content: 사용자가 확정한 내용 (string)
// - stage.draftContent / stage.aiSuggestion: 모두 확정된 상태라 null
// - interviewer.next_stage 가 "DONE" → currentStage: "DONE"
// - 마지막 메시지: evaluator.message → 완료 안내(type: "complete")

export const projectDetail = {
    id: 6,
    title: "캠퍼스 생활 정보 통합 플랫폼",

    // 모든 항목 확정 → interviewer.next_stage === "DONE"
    currentStage: "DONE",
    currentStageTitle: "최종 검토",

    conversationHistory: [
        {
            id: 1,
            role: "user",
            content: "대학생들이 학교생활에 필요한 정보를 한곳에서 확인할 수 있는 서비스를 기획하고 싶어요.",
        },
        {
            id: 2,
            role: "assistant",
            agent: "Planner",
            content: "좋습니다. 먼저 서비스의 핵심 목적부터 정리해 볼게요. 학교생활에 필요한 정보를 통합 제공하는 모바일 플랫폼으로 이해했어요.",
        },
        {
            id: 3,
            role: "user",
            content: "네. 공지사항이나 시설 정보처럼 학교생활에 필요한 정보를 쉽게 찾을 수 있게 하고 싶어요.",
        },
        {
            id: 4,
            role: "assistant",
            agent: "Planner",
            content: "확인했습니다. 서비스 개요와 문제 정의를 정리했어요. 다음으로 주요 타깃 사용자를 구체화하겠습니다.",
        },
        {
            id: 5,
            role: "assistant",
            agent: "Interviewer",
            content: "이 서비스를 가장 필요로 하는 사용자는 누구인가요?",
        },
        {
            id: 6,
            role: "user",
            content: "학교에 입학한 지 얼마 되지 않은 신입생이 가장 필요할 것 같아요. 학교에 익숙하지 않아서 정보를 찾기 어렵거든요.",
        },
        {
            id: 7,
            role: "assistant",
            agent: "Interviewer",
            content: "신입생을 핵심 타깃으로 설정하고, 필요한 정보를 빠르게 탐색할 수 있도록 하는 방향으로 정리했어요.",
        },
        {
            id: 8,
            role: "assistant",
            agent: "Interviewer",
            content: "신입생이 이 서비스를 통해 가장 해결하고 싶은 불편은 무엇일까요?",
        },
        {
            id: 9,
            role: "user",
            content: "학교 공지사항이나 시설 운영시간을 찾으려고 여러 사이트를 확인해야 하는 점이요.",
        },
        {
            id: 10,
            role: "assistant",
            agent: "Interviewer",
            content: "좋아요. 분산된 정보로 인한 탐색 시간과 정보 접근의 불편을 핵심 사용자 니즈로 정리했습니다.",
        },
        {
            id: 11,
            role: "assistant",
            agent: "Interviewer",
            content: "이 문제를 해결하기 위해 어떤 방식으로 서비스를 제공하면 좋을까요?",
        },
        {
            id: 12,
            role: "user",
            content: "학교 공식 채널의 정보를 모아서 하나의 앱에서 볼 수 있도록 하면 좋겠어요.",
        },
        {
            id: 13,
            role: "assistant",
            agent: "Interviewer",
            content: "학교 공식 정보를 수집하고 카테고리별로 통합 제공하는 해결 전략으로 정리했어요.",
        },
        {
            id: 14,
            role: "assistant",
            agent: "Interviewer",
            content: "기존 학교 홈페이지나 커뮤니티와 비교했을 때 어떤 차별점을 강조하고 싶으신가요?",
        },
        {
            id: 15,
            role: "user",
            content: "여러 사이트를 돌아다닐 필요 없이 캠퍼스 생활에 필요한 정보를 한곳에서 확인할 수 있다는 점이요.",
        },
        {
            id: 16,
            role: "assistant",
            agent: "Interviewer",
            content: "정보를 통합해 탐색 편의성을 높이는 점을 핵심 차별성으로 정리했습니다. 다음은 핵심 기능을 정해 볼게요.",
        },
        {
            id: 17,
            role: "assistant",
            agent: "Interviewer",
            content: "초기 서비스에서 반드시 제공해야 할 기능은 무엇이라고 생각하시나요?",
        },
        {
            id: 18,
            role: "user",
            content: "공지사항 조회, 시설 위치와 운영시간 안내, 교내 행사 정보 조회가 필요해요.",
        },
        {
            id: 19,
            role: "assistant",
            agent: "Interviewer",
            content: "좋습니다. 해당 세 가지 기능을 중심으로 핵심 기능을 정리했어요. 이제 MVP 구현 범위를 정해 보겠습니다.",
        },
        {
            id: 20,
            role: "assistant",
            agent: "Interviewer",
            content: "처음부터 모든 기능을 구현하기보다 핵심 기능만 먼저 구현한다면 어떤 범위가 적절할까요?",
        },
        {
            id: 21,
            role: "user",
            content: "우선 공지사항 조회, 시설 정보 조회, 행사 목록 조회까지만 구현하고 싶어요. 맞춤형 추천이나 커뮤니티는 나중에 추가할게요.",
        },
        {
            id: 22,
            role: "assistant",
            agent: "Interviewer",
            content: "초기 MVP는 세 가지 정보 조회 기능으로 한정하고, 개인화 추천과 커뮤니티 기능은 후속 개발 범위로 분리했습니다.",
        },
        {
            id: 23,
            role: "assistant",
            agent: "Interviewer",
            content: "이 범위를 실제로 구현하려면 어떤 자원이나 기술이 필요할까요?",
        },
        {
            id: 24,
            role: "user",
            content: "프론트엔드와 백엔드, 데이터베이스가 필요할 것 같아요. 처음에는 학교 공개 정보를 활용하면 좋겠어요.",
        },
        {
            id: 25,
            role: "assistant",
            agent: "Interviewer",
            content: "공개된 학교 정보를 활용하고 한 개 학교를 대상으로 시작하면 초기 구현 가능성을 높일 수 있겠어요. 학교별 데이터 제공 방식은 사전에 확인해야 합니다.",
        },
        {
            id: 26,
            role: "assistant",
            agent: "Interviewer",
            content: "마지막으로 서비스 운영 중 예상되는 위험이나 고려사항을 정리해 볼게요.",
        },
        {
            id: 27,
            role: "user",
            content: "정보가 최신 상태가 아닐 수 있고, 학교마다 데이터 형식이 다를 수 있을 것 같아요.",
        },
        {
            id: 28,
            role: "assistant",
            agent: "Interviewer",
            content: "좋습니다. 정보 갱신 주기와 데이터 수집 방식의 차이를 주요 위험으로 정리하고 대응 방안도 함께 작성했습니다.",
        },
        {
            id: 29,
            role: "assistant",
            agent: "Evaluator",
            content: "체크리스트 기준으로 기획 항목 10개가 모두 충족되었습니다. 남은 위험 요소는 '잠재적 위험 및 고려 사항'에 정리했습니다.",
        },
        {
            id: 30,
            role: "assistant",
            agent: "Evaluator",
            type: "complete",
            content: "기획 항목 10개가 모두 확정되었습니다\n확정된 내용만으로 최종 기획서를 생성합니다. 생성 후에도 항목을 수정할 수 있습니다.",
        },
    ],

    stages: [
        {
            id: 1,
            category: "SERVICE_OVERVIEW",
            title: "서비스 개요",
            status: "CONFIRMED",
            content:
                "한 줄 정의: 대학생에게 필요한 캠퍼스 생활 정보를 통합 제공하는 모바일 플랫폼\n" +
                "서비스 형태: 모바일 애플리케이션\n" +
                "핵심 가치: 분산된 캠퍼스 정보를 한곳에 모아 정보 탐색 시간을 줄이고 편리한 대학생활을 지원",
            draftContent: null,
            aiSuggestion: null,
        },
        {
            id: 2,
            category: "PROBLEM_DEFINITION",
            title: "문제 정의",
            status: "CONFIRMED",
            content:
                "주요 문제: 대학생들이 캠퍼스 생활에 필요한 정보를 여러 채널에서 개별적으로 찾아야 함\n" +
                "원인: 학교 공지사항, 시설 안내, 행사 정보 등이 서로 다른 채널에 분산되어 있음\n" +
                "영향: 정보 탐색에 시간이 소요되고 필요한 정보를 놓치는 경우가 발생함",
            draftContent: null,
            aiSuggestion: null,
        },
        {
            id: 3,
            category: "TARGET_USER",
            title: "주요 타깃 사용자",
            status: "CONFIRMED",
            content:
                "주요 대상: 대학에 입학한 지 1년 이내인 신입생\n" +
                "보조 대상: 교내 시설과 프로그램 정보를 자주 이용하는 재학생\n" +
                "특징: 학교생활에 필요한 정보를 효율적으로 확인하고 싶은 대학생",
            draftContent: null,
            aiSuggestion: null,
        },
        {
            id: 4,
            category: "USER_NEEDS",
            title: "사용자 니즈",
            status: "CONFIRMED",
            content:
                "• 학교 공지사항과 주요 일정을 한곳에서 확인하고 싶음\n" +
                "• 교내 시설의 위치와 운영시간을 빠르게 알고 싶음\n" +
                "• 관심 있는 교내 행사와 프로그램 정보를 놓치지 않고 싶음",
            draftContent: null,
            aiSuggestion: null,
        },
        {
            id: 5,
            category: "SOLUTION_STRATEGY",
            title: "해결 전략",
            status: "CONFIRMED",
            content:
                "전략: 학교생활에 필요한 정보를 통합하고 주제별로 분류하여 제공\n" +
                "접근 방식: 학교 공식 채널의 정보를 수집하고 사용자가 쉽게 탐색할 수 있는 형태로 구성\n" +
                "사용자 경험: 공지사항, 시설 정보, 행사 정보를 카테고리별로 제공",
            draftContent: null,
            aiSuggestion: null,
        },
        {
            id: 6,
            category: "DIFFERENTIATION",
            title: "기존 서비스와의 차별성",
            status: "CONFIRMED",
            content:
                "기존 서비스의 한계: 학교 정보가 홈페이지, 학과 게시판, 커뮤니티 등 여러 채널에 분산되어 있음\n" +
                "차별점: 캠퍼스 생활에 필요한 정보를 하나의 서비스에서 통합 탐색할 수 있음\n" +
                "강점: 대학생의 실제 캠퍼스 생활 맥락에 맞춘 정보 분류와 제공",
            draftContent: null,
            aiSuggestion: null,
        },
        {
            id: 7,
            category: "CORE_FEATURES",
            title: "핵심 기능",
            status: "CONFIRMED",
            content:
                "1. 학교 공지사항 및 주요 일정 통합 조회\n" +
                "2. 교내 시설 위치와 운영시간 안내\n" +
                "3. 교내 행사 및 프로그램 정보 제공\n" +
                "4. 관심 정보 즐겨찾기 및 알림",
            draftContent: null,
            aiSuggestion: null,
        },
        {
            id: 8,
            category: "MVP_SCOPE",
            title: "MVP 구현 범위",
            status: "CONFIRMED",
            content:
                "포함 기능\n" +
                "• 공지사항 목록 및 상세 조회\n" +
                "• 교내 시설 정보 조회\n" +
                "• 교내 행사 및 프로그램 목록 조회\n" +
                "• 관심 정보 즐겨찾기\n" +
                "\n" +
                "제외 기능\n" +
                "• 개인별 맞춤형 AI 추천\n" +
                "• 학교 시스템 계정 연동\n" +
                "• 사용자 간 커뮤니티 기능\n" +
                "\n" +
                "플랫폼: 모바일 웹 기반 MVP",
            draftContent: null,
            aiSuggestion: null,
        },
        {
            id: 9,
            category: "FEASIBILITY",
            title: "실현 가능성",
            status: "CONFIRMED",
            content:
                "구현 계획: 초기에는 공개된 학교 공지사항과 시설 정보를 중심으로 데이터를 수집하고 관리\n" +
                "필요 자원: 프론트엔드 개발, 백엔드 API, 정보 관리용 데이터베이스\n" +
                "기술적 고려사항: 학교별 정보 제공 방식이 다를 수 있으므로 데이터 수집 및 갱신 방식을 사전에 확인\n" +
                "개발 범위: 핵심 정보 조회 기능을 우선 구현한 뒤 사용자 반응에 따라 기능 확장",
            draftContent: null,
            aiSuggestion: null,
        },
        {
            id: 10,
            category: "RISKS_AND_CONSIDERATIONS",
            title: "잠재적 위험 및 고려사항",
            // 모든 항목 확정 시나리오이므로 CONFIRMED (기존 NEEDS_REVIEW 수정)
            status: "CONFIRMED",
            content:
                "• 위험: 학교 정보의 갱신이 늦어지면 잘못된 정보가 제공될 수 있음\n" +
                "  대응: 정보의 최종 갱신 시점을 표시하고 주기적으로 데이터를 확인\n" +
                "• 위험: 학교별 정보 제공 방식이 달라 데이터 수집에 어려움이 있을 수 있음\n" +
                "  대응: 초기에는 한 개 학교를 대상으로 범위를 제한하여 구현\n" +
                "• 위험: 제공 정보가 많아지면 사용자가 원하는 정보를 찾기 어려울 수 있음\n" +
                "  대응: 정보를 카테고리별로 분류하고 검색 기능을 제공",
            draftContent: null,
            aiSuggestion: null,
        },
    ],
};