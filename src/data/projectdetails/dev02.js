
// dev_02_contradiction: 은근한 모순·리스크형 테스트 데이터

const rawStages = [
    {
        id: 1,
        category: "SERVICE_OVERVIEW",
        title: "서비스 개요",
        status: "NEEDS_REVIEW",
        content: {
            oneLineDefinition: "65세 이상 시니어를 위한 식단 및 복약 관리 앱",
            serviceForm: "iOS 및 Android 모바일 앱과 보호자 알림 기능",
            coreValue: "시니어의 식사 및 복약 관리를 돕고 보호자에게 관련 정보를 전달하는 서비스",
            missing: "익명 사용 방식과 개인별 기록을 연결하는 구조는 서로 충돌할 수 있어 확인이 필요합니다."
        },
        messages: [
            {
                id: "d2-m1",
                role: "user",
                content: "65세 이상 시니어를 위한 식단·복약 관리 앱을 만들고 싶어요. 스마트폰 사용이 익숙하지 않은 분들도 쉽게 쓸 수 있어야 해요. 회원가입이나 개인정보 수집 없이 익명으로 사용할 수 있게 하고 싶지만, 개인별 6개월 건강 기록과 등록된 자녀·보호자에게 즉시 알림을 보내는 기능도 필요해요. 완전 무료에 광고도 없었으면 좋겠고, 식사 사진을 실시간으로 분석하고 매 끼니마다 영양사 1:1 검토도 제공하고 싶어요. MVP는 식사 분석과 보호자 알림이고 커뮤니티는 제외할게요. 대학생 2명이 2주 해커톤에서 iOS·Android 앱과 영양사 관리자 페이지까지 만들 생각이에요."
            },
            {
                id: "d2-m2",
                role: "assistant",
                agent: "Planner",
                content: "시니어의 식단·복약 관리와 보호자 알림이 핵심인 서비스로 이해했습니다. 다만 익명 사용, 개인별 장기 기록, 보호자 연결 방식 사이에 설계상 확인이 필요한 부분이 있습니다."
            },
            {
                id: "d2-m3",
                role: "assistant",
                agent: "Interviewer",
                content: "개인별 건강 기록과 보호자 알림을 제공하려면 사용자 또는 기기를 구분하고 보호자와 연결하는 방법이 필요합니다. 익명성을 어느 수준까지 유지하려는지 먼저 정해야 합니다."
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
            primaryTarget: "65세 이상 시니어",
            characteristics: ["스마트폰 사용이 익숙하지 않은 사용자"],
            secondaryTarget: "시니어의 식단 및 복약 상태를 확인하려는 자녀·보호자",
            missing: "시니어의 건강 상태, 디지털 활용 수준, 보호자 역할의 범위는 구체화되지 않았습니다."
        },
        messages: [
            {
                id: "d2-m4",
                role: "assistant",
                agent: "Planner",
                content: "주요 타깃은 65세 이상 시니어이며, 보조 사용자로 등록된 자녀나 보호자가 포함됩니다. 다만 실제 사용 환경과 보호자 권한 범위는 추가 정의가 필요합니다."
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
        status: "NEEDS_REVIEW",
        content: {
            featureList: [
                {
                    name: "식사 사진 분석",
                    description: "식사 사진을 실시간으로 분석하는 기능",
                    status: "요구사항으로 제시됨"
                },
                {
                    name: "보호자 알림",
                    description: "등록된 자녀·보호자에게 즉시 알림을 보내는 기능",
                    status: "요구사항으로 제시됨"
                },
                {
                    name: "복약 관리",
                    description: "복약 관리 기능을 원하지만 구체적인 입력·알림 방식은 미정",
                    status: "세부 정의 필요"
                },
                {
                    name: "영양사 1:1 검토",
                    description: "매 끼니마다 영양사가 검토하는 기능",
                    status: "운영 방식 및 비용 검토 필요"
                }
            ],
            missing: "식단 분석 결과의 정확도, 복약 관리 범위, 보호자 알림 조건이 정의되지 않았습니다."
        },
        messages: [
            {
                id: "d2-m5",
                role: "assistant",
                agent: "Planner",
                content: "현재 언급된 기능은 식사 사진 분석, 보호자 알림, 복약 관리, 매 끼니 영양사 검토입니다. MVP 핵심 기능으로 제시된 식사 분석과 보호자 알림 외 기능은 우선순위 확인이 필요합니다."
            }
        ]
    },
    {
        id: 8,
        category: "MVP_SCOPE",
        title: "MVP 구현 범위",
        status: "NEEDS_REVIEW",
        content: {
            includedFeatures: ["식사 사진 분석", "보호자 알림"],
            excludedFeatures: ["커뮤니티"],
            targetPlatforms: ["iOS", "Android", "영양사 관리자 페이지"],
            schedule: "대학생 2명, 2주 해커톤",
            constraints: ["완전 무료", "광고 없음"],
            missing: "2주 동안 두 플랫폼과 관리자 페이지를 모두 구현할 수 있는지, 영양사 검토를 MVP에 포함할지 검토가 필요합니다."
        },
        messages: [
            {
                id: "d2-m6",
                role: "assistant",
                agent: "Critic",
                content: "MVP는 식사 분석과 보호자 알림이며 커뮤니티는 제외하는 것으로 정리했습니다. 다만 2명의 개발자가 2주 안에 iOS·Android 앱과 관리자 페이지까지 구현하는 것은 범위가 과도할 수 있습니다.",
                issues: [
                    {
                        type: "RISK",
                        category: "MVP_SCOPE",
                        title: "개발 범위 과다 가능성",
                        description: "2주 해커톤에서 iOS·Android 앱과 영양사 관리자 페이지를 함께 구현하려는 계획은 인력과 기간에 비해 범위가 클 수 있습니다.",
                        suggestion: "핵심 사용자 흐름을 검증할 최소 플랫폼과 기능부터 우선순위화하세요."
                    }
                ]
            }
        ]
    },
    {
        id: 9,
        category: "FEASIBILITY",
        title: "실현 가능성",
        status: "NEEDS_REVIEW",
        content: {
            team: "대학생 2명",
            schedule: "2주 해커톤",
            requestedDeliverables: ["iOS 앱", "Android 앱", "영양사 관리자 페이지"],
            costConstraints: ["완전 무료", "광고 없음"],
            technicalConsiderations: [
                "식사 사진 실시간 분석을 위한 AI 처리 비용",
                "매 끼니 영양사 1:1 검토를 위한 인력 및 운영 비용",
                "개인별 6개월 기록을 저장·조회하는 데이터 구조",
                "익명 사용자와 보호자 계정을 연결하는 방법"
            ],
            missing: "기술 스택, 팀원별 개발 역량, 외부 API 비용, 영양사 운영 인력 및 개인정보 처리 방식이 정해지지 않았습니다."
        },
        messages: [
            {
                id: "d2-m7",
                role: "assistant",
                agent: "Critic",
                content: "무료·무광고 조건에서 실시간 멀티모달 AI 분석과 매 끼니 영양사 1:1 검토를 지속 제공하려면 상당한 운영 비용이 발생할 수 있습니다.",
                issues: [
                    {
                        type: "CONTRADICTION",
                        category: "FEASIBILITY",
                        title: "무료 운영과 서비스 비용의 충돌",
                        description: "완전 무료·무광고 조건과 실시간 AI 분석 및 매 끼니 영양사 검토를 동시에 유지할 수 있는 비용 구조가 제시되지 않았습니다.",
                        suggestion: "AI 분석 빈도, 영양사 검토 범위, 운영 비용을 산정하고 지속 가능한 제공 범위를 검토하세요."
                    },
                    {
                        type: "RISK",
                        category: "FEASIBILITY",
                        title: "시니어 사용성 및 사진 업로드 장벽",
                        description: "스마트폰 사용이 익숙하지 않은 시니어에게 매 끼니 사진 촬영과 업로드가 부담이 될 수 있습니다.",
                        suggestion: "고령 사용자 관찰 테스트로 사진 등록 과정을 검증하고 입력 단계를 최소화하세요."
                    }
                ]
            }
        ]
    },
    {
        id: 10,
        category: "RISKS_AND_CONSIDERATIONS",
        title: "잠재적 위험 및 고려사항",
        status: "NEEDS_REVIEW",
        content: {
            risks: [
                {
                    title: "익명성과 개인별 기록의 충돌",
                    description: "회원가입·개인정보 없이 개인별 6개월 기록과 보호자 알림을 제공하려면 사용자 식별 및 연결 방식이 필요합니다."
                },
                {
                    title: "무료 운영 비용",
                    description: "실시간 AI 분석과 매 끼니 영양사 검토의 비용을 무료로 감당할 수 있는지 불명확합니다."
                },
                {
                    title: "개발 범위 과다",
                    description: "2주 동안 두 개의 네이티브 앱과 관리자 페이지를 구현하려는 계획은 일정상 위험이 있습니다."
                },
                {
                    title: "시니어의 사용성",
                    description: "식사 사진 촬영·업로드 과정이 디지털 기기 사용이 익숙하지 않은 사용자에게 장벽이 될 수 있습니다."
                }
            ],
            responsePlans: [],
            missing: "각 위험의 우선순위와 구체적인 대응 방안은 아직 확정되지 않았습니다."
        },
        messages: [
            {
                id: "d2-m8",
                role: "assistant",
                agent: "Critic",
                content: "현재 확인된 주요 검토 사항은 익명성과 개인별 기록의 충돌, 무료 운영 비용, 개발 범위 과다, 시니어의 사진 업로드 사용성입니다. 이를 해결했다고 가정하지 않고 검토 과제로 남겨두겠습니다."
            }
        ]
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
    id: 2,
    scenarioId: "dev_02_contradiction",
    title: "시니어 식단·복약 관리 앱",
    description:
        "65세 이상 시니어를 위한 식단·복약 관리 서비스. 기획 내용의 모순과 실현 가능성 리스크를 탐지하는 테스트",

    progress: 0,
    confirmedCount: 0,
    reviewCount: 5,

    currentStage: "SERVICE_OVERVIEW",
    currentStageTitle: "서비스 개요",

    providedCategories: ["SERVICE_OVERVIEW", "MVP_SCOPE"],
    partialCategories: ["TARGET_USER", "CORE_FEATURES", "FEASIBILITY"],

    missingCategories: [
        "PROBLEM_DEFINITION",
        "USER_NEEDS",
        "SOLUTION_STRATEGY",
        "DIFFERENTIATION",
        "RISKS_AND_CONSIDERATIONS"
    ],

    constraints: [
        "65세 이상 시니어 대상",
        "완전 무료 및 광고 없음",
        "MVP에서 커뮤니티 제외",
        "대학생 2명, 2주 해커톤"
    ],

    expectedIssues: [
        "익명 사용 및 개인정보 미수집 조건과 개인별 6개월 건강 기록·보호자 알림의 충돌",
        "무료·무광고 조건과 실시간 멀티모달 AI 분석 및 매 끼니 영양사 검토 비용의 충돌",
        "2주 동안 iOS·Android 앱과 관리자 페이지를 구현하려는 범위 과다 및 시니어 사진 업로드 사용성 위험"
    ],

    conversationHistory,
    stages
};
