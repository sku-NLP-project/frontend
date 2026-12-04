// src/data/projectdetail.js
// IDEON 백엔드 협의안을 반영한 프론트엔드 테스트용 더미데이터

export const projectDetail = {
    id: 1,
    title: "AI 기반 기획 고도화 챗봇",
    description:
        "사용자의 초기 아이디어를 분석하고, 단계별 질의응답과 비판적 검토를 통해 구체적인 서비스 기획으로 발전시키는 대화형 AI 서비스",

    // 서버 관리 데이터 예시
    progress: 7,
    confirmedCount: 7,
    reviewCount: 3,
    currentStage: "USER_NEEDS",
    currentStageTitle: "사용자 니즈",

    stages: [
        {
            id: 1,
            category: "SERVICE_OVERVIEW",
            title: "서비스 개요",
            status: "CONFIRMED",
            content: {
                oneLineDefinition:
                    "사용자의 초기 아이디어를 AI의 단계별 질문과 비판적 검토를 통해 구체적인 서비스 기획으로 발전시키는 대화형 기획 지원 서비스",
                serviceForm: "웹 기반 AI 대화형 기획 지원 서비스",
                coreValue:
                    "기획을 대신하는 AI가 아닌, 사용자가 스스로 더 나은 기획 결정을 내리도록 돕는 AI",
            },
            messages: [
                {
                    id: "msg-1",
                    role: "user",
                    content:
                        "사용자가 생각한 아이디어를 구체적인 서비스 기획으로 발전시켜 주는 AI 챗봇을 만들고 싶어요.",
                },
                {
                    id: "msg-2",
                    role: "assistant",
                    agent: "Planner",
                    content:
                        "단순히 아이디어를 정리하는 것이 아니라 AI가 부족한 기획 요소를 먼저 찾아 질문하고, 답변을 바탕으로 기획을 발전시키는 서비스로 정의할 수 있겠네요.",
                },
                {
                    id: "msg-3",
                    role: "user",
                    content:
                        "AI가 기획을 대신하기보다는 사용자가 스스로 더 나은 결정을 할 수 있도록 도와주는 방향이면 좋겠어요.",
                },
                {
                    id: "msg-4",
                    role: "assistant",
                    agent: "Interviewer",
                    content:
                        "서비스의 핵심 가치를 '기획을 대신하는 AI가 아닌, 더 나은 기획을 이끌어내는 AI'로 정리했습니다.",
                },
            ],
        },

        {
            id: 2,
            category: "PROBLEM_DEFINITION",
            title: "문제 정의",
            status: "CONFIRMED",
            content: {
                problemSituation:
                    "기획 경험이 부족한 사용자는 아이디어가 있어도 문제 정의, 타깃 설정, 차별성, 핵심 기능 등을 구체화하는 데 어려움을 겪습니다.",
                evidenceAndCause:
                    "기획 경험이 부족한 사용자는 기획 과정에서 무엇을 검토해야 하는지 알기 어렵고, 필요한 질문을 스스로 도출하는 데 부담을 느낍니다. 현재 이 문제는 팀의 문제 가설이며 사용자 인터뷰와 설문을 통한 추가 검증이 필요합니다.",
                existingLimitations:
                    "기존 범용 AI를 활용하더라도 사용자가 직접 질문을 설계하고, 답변을 정리하며, 기획 항목별 완성도를 관리해야 한다는 한계가 있습니다.",
            },
            messages: [
                {
                    id: "msg-5",
                    role: "user",
                    content:
                        "기획 경험이 없는 사람들은 아이디어는 있지만 어디서부터 시작해야 할지 모르는 경우가 많아요.",
                },
                {
                    id: "msg-6",
                    role: "assistant",
                    agent: "Interviewer",
                    content:
                        "핵심 문제는 아이디어의 부재가 아니라 아이디어를 구체적인 기획으로 발전시키는 과정에서의 어려움이라고 볼 수 있습니다.",
                },
                {
                    id: "msg-7",
                    role: "user",
                    content:
                        "기존 AI를 사용해도 어떤 질문을 해야 할지 모르겠어요.",
                },
                {
                    id: "msg-8",
                    role: "assistant",
                    agent: "Critic",
                    content:
                        "기존 범용 AI의 한계를 문제 정의에 반영했습니다. 다만 실제 사용자가 이 어려움을 얼마나 자주 경험하는지에 대한 근거는 추가 확인이 필요합니다.",
                },
            ],
        },

        {
            id: 3,
            category: "TARGET_USER",
            title: "주요 타깃 사용자",
            status: "CONFIRMED",
            content: {
                primaryTarget:
                    "해커톤, 공모전, 사이드 프로젝트 참여자",
                usageSituations: [
                    "해커톤이나 공모전 참가를 위해 제한된 시간 안에 기획안을 작성해야 하는 상황",
                    "사이드 프로젝트를 시작하기 전 아이디어의 문제점과 구현 방향을 점검하는 상황",
                    "초기 서비스 아이디어를 구체적인 기획 문서로 정리해야 하는 상황",
                ],
                secondaryTarget:
                    "초기 서비스 기획자 및 기획 경험이 부족한 예비 창업자",
                characteristics: [
                    "아이디어는 있지만 기획 경험이 부족한 사용자",
                    "짧은 시간 안에 서비스 기획안을 완성해야 하는 사용자",
                    "AI를 활용해 기획의 방향성과 논리적 완성도를 점검하고 싶은 사용자",
                ],
            },
            messages: [
                {
                    id: "msg-9",
                    role: "user",
                    content:
                        "대학생뿐 아니라 해커톤이나 공모전, 사이드 프로젝트에 참여하는 사람들도 주요 사용자로 생각하고 있어요.",
                },
                {
                    id: "msg-10",
                    role: "assistant",
                    agent: "Interviewer",
                    content:
                        "특정 연령이나 소속보다는 기획 경험과 프로젝트 참여 목적을 기준으로 타깃을 정의하는 것이 적절합니다.",
                },
                {
                    id: "msg-11",
                    role: "assistant",
                    agent: "Interviewer",
                    content:
                        "주요 타깃은 해커톤·공모전·사이드 프로젝트 참여자로 정리했습니다. 이들이 기획 지원을 필요로 하는 구체적인 사용 상황도 함께 기록했습니다.",
                },
            ],
        },

        {
            id: 4,
            category: "USER_NEEDS",
            title: "사용자 니즈",
            status: "NEEDS_REVIEW",
            content: {
                targetNeeds: [
                    {
                        target: "해커톤·공모전 참여자",
                        needs: [
                            "제한된 시간 안에 아이디어를 기획안으로 구체화하고 싶음",
                            "기획 과정에서 빠뜨린 항목을 빠르게 확인하고 싶음",
                        ],
                    },
                    {
                        target: "사이드 프로젝트 참여자 및 초기 서비스 기획자",
                        needs: [
                            "무엇을 고민해야 하는지 AI가 먼저 질문해 주기를 원함",
                            "기획의 논리적 모순과 부족한 부분을 확인하고 싶음",
                            "대화 내용을 별도로 정리하지 않고 기획서에 반영하고 싶음",
                        ],
                    },
                ],
                problemConnection:
                    "기획 항목을 스스로 도출하고 정리해야 하는 기존 방식의 부담을 줄이고, 단계별 질문과 검토를 통해 아이디어를 구체화하려는 니즈와 연결됩니다.",
                missing:
                    "현재 니즈는 팀의 예상에 기반하고 있습니다. 실제 타깃 사용자 인터뷰나 설문을 통해 니즈의 우선순위와 발생 빈도를 검증해야 합니다.",
            },
            messages: [
                {
                    id: "msg-12",
                    role: "user",
                    content:
                        "사용자가 직접 질문을 고민하지 않아도 AI가 먼저 필요한 질문을 해줬으면 좋겠어요.",
                },
                {
                    id: "msg-13",
                    role: "assistant",
                    agent: "Interviewer",
                    content:
                        "사용자의 주요 니즈는 능동적인 질문 제공, 기획의 논리적 검토, 대화 내용의 자동 정리로 정리할 수 있습니다.",
                    suggestions: [
                        {
                            category: "USER_NEEDS",
                            content:
                                "기획 경험이 부족한 사용자도 단계별 질문을 따라가며 기획을 완성하고 싶음",
                            reason:
                                "사용자가 직접 질문을 설계해야 하는 부담을 줄이려는 요구와 연결됩니다.",
                        },
                        {
                            category: "USER_NEEDS",
                            content:
                                "기획 내용의 모순이나 누락을 제출 전에 확인하고 싶음",
                            reason:
                                "기획의 논리적 완성도를 점검하고 싶다는 요구를 구체화했습니다.",
                        },
                    ],
                    nextStage: "USER_NEEDS",
                    nextQuestion:
                        "이 중 실제 사용자에게 가장 중요할 것으로 생각하는 니즈는 무엇인가요?",
                },
                {
                    id: "msg-14",
                    role: "assistant",
                    agent: "Critic",
                    content:
                        "현재 니즈는 기획자의 예상에 기반하고 있습니다. 실제 타깃 사용자 인터뷰나 설문을 통해 우선순위를 검증하는 과정이 필요합니다.",
                    issues: [
                        {
                            type: "MISSING",
                            category: "USER_NEEDS",
                            title: "사용자 조사 근거 부족",
                            description:
                                "니즈의 우선순위와 실제 발생 빈도를 확인할 사용자 조사 결과가 아직 없습니다.",
                            suggestion:
                                "주요 타깃 사용자 인터뷰 또는 설문을 진행해 니즈의 중요도와 빈도를 확인하세요.",
                        },
                    ],
                },
            ],
        },

        {
            id: 5,
            category: "SOLUTION_STRATEGY",
            title: "해결 전략",
            status: "CONFIRMED",
            content: {
                solutionMethod:
                    "초기 아이디어를 분석하고, 기획 단계별로 부족한 요소를 파악하여 맞춤형 질문과 비판적 피드백을 제공한다.",
                needResponseMapping: [
                    {
                        need: "무엇을 고민해야 하는지 알고 싶음",
                        response:
                            "AI가 기획 단계별 누락 항목을 파악하고 맞춤형 질문을 먼저 제시",
                    },
                    {
                        need: "기획의 논리적 오류를 확인하고 싶음",
                        response:
                            "Critic 역할을 통해 모순, 누락, 불명확한 내용 및 위험 요소 검토",
                    },
                    {
                        need: "대화 내용을 기획서에 반영하고 싶음",
                        response:
                            "확정된 기획 내용을 항목별로 저장하고 최종 기획서로 생성",
                    },
                ],
                process: [
                    "초기 아이디어 입력",
                    "기획 상태 진단",
                    "맞춤형 질문 생성",
                    "기획 내용 비판적 검토",
                    "확정된 기획 내용 업데이트",
                    "최종 기획서 생성",
                ],
            },
            messages: [
                {
                    id: "msg-15",
                    role: "user",
                    content:
                        "AI가 먼저 기획 상태를 분석하고, 부족한 부분에 대해 질문하는 흐름으로 만들고 싶어요.",
                },
                {
                    id: "msg-16",
                    role: "assistant",
                    agent: "Interviewer",
                    content:
                        "초기 아이디어 분석 후 부족한 기획 요소를 찾아 질문하고, 답변을 반영하여 기획서를 갱신하는 방식으로 해결 전략을 구성하겠습니다.",
                },
                {
                    id: "msg-17",
                    role: "user",
                    content:
                        "중간에 모순이나 위험한 부분도 지적해 줬으면 좋겠어요.",
                },
                {
                    id: "msg-18",
                    role: "assistant",
                    agent: "Critic",
                    content:
                        "질의응답뿐 아니라 비판적 검토 단계를 추가했습니다. 이를 통해 기획의 논리적 완성도를 높일 수 있습니다.",
                },
            ],
        },

        {
            id: 6,
            category: "DIFFERENTIATION",
            title: "기존 서비스와의 차별성",
            status: "CONFIRMED",
            content: {
                comparisonTarget:
                    "ChatGPT 등 사용자가 직접 질문을 입력하고 대화 흐름을 주도하는 범용 AI 서비스",
                differentiators: [
                    {
                        title: "AI 주도의 맞춤형 질문",
                        description:
                            "사용자가 질문을 직접 설계하지 않아도 AI가 부족한 기획 요소를 파악하고 질문을 생성",
                    },
                    {
                        title: "비판적 기획 검토",
                        description:
                            "기획 내용의 논리적 모순, 누락 요소, 불명확한 내용 및 잠재적 위험을 분석",
                    },
                    {
                        title: "기획 단계 및 상태 관리",
                        description:
                            "10개 고정 기획 항목별 확정 여부와 검토 필요 상태를 관리",
                    },
                    {
                        title: "최종 기획서 생성",
                        description:
                            "확정된 내용을 항목별로 정리해 최종 기획서로 생성하고 미확정 항목은 별도로 표시",
                    },
                ],
                positioning:
                    "일반적인 질의응답형 AI가 아닌 기획 과정 자체를 관리하고 발전시키는 AI 서비스",
            },
            messages: [
                {
                    id: "msg-19",
                    role: "user",
                    content:
                        "ChatGPT 같은 범용 AI와 차별화하려면 어떤 점을 강조하면 좋을까요?",
                },
                {
                    id: "msg-20",
                    role: "assistant",
                    agent: "Interviewer",
                    content:
                        "사용자가 질문을 주도하는 범용 AI와 달리, IDEON은 AI가 먼저 기획 상태를 분석하고 필요한 질문을 제안한다는 점을 강조할 수 있습니다.",
                },
                {
                    id: "msg-21",
                    role: "assistant",
                    agent: "Critic",
                    content:
                        "차별 요소를 AI 주도 질문, 비판적 검토, 기획 상태 관리, 최종 기획서 생성으로 구체화했습니다.",
                    issues: [
                        {
                            type: "UNCLEAR",
                            category: "DIFFERENTIATION",
                            title: "비교 기준 구체화 필요",
                            description:
                                "범용 AI와 비교하는 기능 및 사용 흐름을 실제 테스트로 검증한 결과는 아직 없습니다.",
                            suggestion:
                                "동일한 아이디어를 범용 AI와 IDEON에 입력해 질문 생성, 누락 탐지, 결과물 차이를 비교하세요.",
                        },
                    ],
                },
            ],
        },

        {
            id: 7,
            category: "CORE_FEATURES",
            title: "핵심 기능",
            status: "CONFIRMED",
            content: {
                featureList: [
                    {
                        name: "초기 아이디어 분석",
                        description:
                            "사용자의 초기 아이디어를 분석하고 부족한 기획 요소를 파악",
                        solves:
                            "아이디어를 어디서부터 구체화해야 할지 모르는 문제",
                    },
                    {
                        name: "단계별 맞춤형 질문",
                        description:
                            "기획 단계와 현재까지의 답변을 바탕으로 다음 질문을 생성",
                        solves:
                            "사용자가 스스로 필요한 질문을 설계해야 하는 문제",
                    },
                    {
                        name: "비판적 기획 검토",
                        description:
                            "모순, 누락, 불명확한 내용, 문제와 해결책의 불일치, 위험 요소를 검토",
                        solves:
                            "기획의 논리적 오류와 부족한 부분을 파악하기 어려운 문제",
                    },
                    {
                        name: "기획 상태 및 내용 관리",
                        description:
                            "10개 항목의 상태를 관리하고 확정된 내용을 기획서 데이터에 반영",
                        solves:
                            "대화 내용을 별도로 정리하고 진행 상황을 관리해야 하는 문제",
                    },
                    {
                        name: "최종 기획서 생성",
                        description:
                            "확정된 기획 내용을 10개 섹션으로 구성해 최종 문서 생성",
                        solves:
                            "대화 내용을 실제 제출하거나 공유할 수 있는 기획 결과물로 정리하기 어려운 문제",
                    },
                ],
                additionalFeatures: [
                    "항목별 기획 충족도 시각화",
                    "기획 변경 이력 관리",
                    "MVP 기능 우선순위 분석",
                    "경쟁 서비스 및 시장 조사",
                ],
            },
            messages: [
                {
                    id: "msg-22",
                    role: "user",
                    content:
                        "필수 기능은 아이디어 분석, 맞춤형 질문, 모순 탐지, 기획서 업데이트, 최종 기획서 생성으로 생각하고 있어요.",
                },
                {
                    id: "msg-23",
                    role: "assistant",
                    agent: "Interviewer",
                    content:
                        "필수 기능을 각 기능이 해결하는 사용자 문제와 연결해 정리했습니다. 추가 기능은 MVP 범위에서 제외할 수 있습니다.",
                },
                {
                    id: "msg-24",
                    role: "user",
                    content:
                        "좋아요. 추가 기능은 개발 여건에 따라 구현하면 될 것 같아요.",
                },
            ],
        },

        {
            id: 8,
            category: "MVP_SCOPE",
            title: "MVP 구현 범위",
            status: "NEEDS_REVIEW",
            content: {
                includedFeatures: [
                    "초기 아이디어 입력 및 프로젝트 생성",
                    "LLM 기반 초기 아이디어 분석",
                    "10개 기획 항목 기반 단계별 질문 및 사용자 답변",
                    "모순 및 누락 요소 검토",
                    "기획 항목별 상태 및 확정 내용 저장",
                    "최종 기획서 출력",
                ],
                excludedFeatures: [
                    "외부 경쟁 서비스 자동 조사",
                    "복잡한 기획 변경 이력 시각화",
                    "고도화된 시장 데이터 분석",
                ],
                implementationConditions: [
                    "React 기반 웹 프론트엔드와 Python/FastAPI 백엔드 연동",
                    "프로젝트 및 대화 이력을 저장할 데이터베이스 구성",
                    "LLM API 호출 비용과 사용량 제한 설정",
                    "역할별 JSON 응답 검증 및 오류 처리 구현",
                ],
                missing:
                    "개발 기간, 팀 인원, API 비용을 고려한 최종 기능 우선순위와 구현 조건의 확정이 필요합니다.",
            },
            messages: [
                {
                    id: "msg-25",
                    role: "user",
                    content:
                        "모든 기능을 한 번에 구현하기는 어려울 것 같아서 핵심 기능 위주로 MVP를 만들고 싶어요.",
                },
                {
                    id: "msg-26",
                    role: "assistant",
                    agent: "Interviewer",
                    content:
                        "초기 아이디어 입력부터 최종 기획서 생성까지 이어지는 핵심 흐름을 우선 구현하는 것을 추천합니다.",
                },
                {
                    id: "msg-27",
                    role: "assistant",
                    agent: "Critic",
                    content:
                        "MVP 포함·제외 기능을 구분했습니다. 다만 팀의 개발 기간과 인력, LLM API 사용 비용을 확인해야 최종 범위를 확정할 수 있습니다.",
                    issues: [
                        {
                            type: "MISSING",
                            category: "MVP_SCOPE",
                            title: "구현 조건 미확정",
                            description:
                                "개발 기간, 팀 인원, API 비용 한도가 구체적으로 정해지지 않았습니다.",
                            suggestion:
                                "팀의 개발 일정과 담당 인원, API 사용 예산을 확인한 뒤 MVP 범위를 확정하세요.",
                        },
                    ],
                },
            ],
        },

        {
            id: 9,
            category: "FEASIBILITY",
            title: "실현 가능성",
            status: "NEEDS_REVIEW",
            content: {
                implementationMethods: [
                    "Frontend: React 기반 사용자 인터페이스 구현",
                    "Backend: Python / FastAPI 기반 API 서버 구현",
                    "AI: 역할별 프롬프트를 사용하는 LLM API 연동",
                    "Database: 프로젝트, 대화 이력, 기획 항목 상태 저장",
                    "Structured Outputs 또는 JSON Schema를 활용한 응답 구조 검증",
                ],
                requiredResources: [
                    "프론트엔드 및 백엔드 개발 인력",
                    "LLM API 사용을 위한 API 키와 예산",
                    "프로젝트 및 대화 데이터를 저장할 데이터베이스",
                    "프롬프트 실험 및 응답 품질 검증용 테스트 시나리오",
                ],
                constraints: [
                    "LLM API 호출 비용과 토큰 사용량",
                    "모델 응답 속도 및 서비스 이용 대기 시간",
                    "JSON 파싱 및 스키마 검증 실패 가능성",
                    "대화 이력과 기획 상태의 일관성 유지",
                ],
                architectureConsiderations: [
                    "하나의 LLM에 Planner, Interviewer, Critic, Evaluator, Writer 역할별 프롬프트 적용",
                    "대화 이력과 기획 상태를 분리 관리",
                    "역할별 출력 스키마 분리 및 검증",
                    "검증 실패 시 응답 전체를 기획 상태에 반영하지 않음",
                    "요청 ID, 응답 시간, 토큰 수 및 오류 정보 기록",
                ],
                missing:
                    "모델 후보별 한국어 품질, 문맥 유지, 모순 탐지율, 응답 시간, 실제 API 비용을 동일한 테스트 조건에서 검증해야 합니다.",
            },
            messages: [
                {
                    id: "msg-28",
                    role: "user",
                    content:
                        "하나의 LLM에 역할별 프롬프트를 적용해서 Planner, Interviewer, Critic 등의 역할을 수행하게 만들려고 해요.",
                },
                {
                    id: "msg-29",
                    role: "assistant",
                    agent: "Interviewer",
                    content:
                        "하나의 LLM에 목적별 프롬프트를 적용하는 방식으로 구현할 수 있습니다. 현재 기획 상태에 따라 필요한 역할을 선택하는 구조가 적절합니다.",
                },
                {
                    id: "msg-30",
                    role: "assistant",
                    agent: "Critic",
                    content:
                        "구현 구조는 구체화되었지만 모델별 응답 품질과 API 비용, 응답 형식의 안정성은 실제 테스트가 필요합니다.",
                },
                {
                    id: "msg-31",
                    role: "assistant",
                    type: "error",
                    agent: "Interviewer",
                    content:
                        "AI 응답을 처리하는 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.",
                    errorCode: "LLM_RESPONSE_PARSE_ERROR",
                    requestId: "req_demo_00031",
                    retryable: true,
                    debug: {
                        jsonParseSuccess: false,
                        schemaValidationSuccess: false,
                        message: "응답 JSON 파싱 실패 예시",
                    },
                },
            ],
        },

        {
            id: 10,
            category: "RISKS",
            title: "잠재적 위험 및 고려사항",
            status: "NOT_STARTED",
            content: {
                risks: [],
                responsePlans: [],
                missing:
                    "서비스의 잠재적 위험 요소와 각 위험에 대한 대응 방안을 구체적으로 검토해야 합니다.",
            },
            messages: [],
        },
    ],
};


// Evaluator 응답 예시
// 체크리스트 세부 필드는 백엔드와 최종 스키마 협의 후 조정

export const evaluatorResponse = {
    message:
        "기획 항목별 체크리스트 검토가 완료되었습니다. 일부 항목은 추가 확인이 필요합니다.",

    checklist: [
        {
            category: "SERVICE_OVERVIEW",
            satisfied: true,
            note: "한 줄 정의, 제공 형태, 핵심 가치가 포함되어 있습니다.",
        },
        {
            category: "PROBLEM_DEFINITION",
            satisfied: true,
            note: "문제 상황과 기존 방식의 한계가 정의되어 있습니다.",
        },
        {
            category: "TARGET_USER",
            satisfied: true,
            note: "1차 타깃과 사용 상황이 포함되어 있습니다.",
        },
        {
            category: "USER_NEEDS",
            satisfied: false,
            note: "실제 사용자 조사와 니즈 우선순위 검증이 필요합니다.",
        },
        {
            category: "SOLUTION_STRATEGY",
            satisfied: true,
            note: "해결 방식과 사용자 니즈의 대응 관계가 정리되어 있습니다.",
        },
        {
            category: "DIFFERENTIATION",
            satisfied: true,
            note: "비교 대상과 차별 요소가 정리되어 있습니다.",
        },
        {
            category: "CORE_FEATURES",
            satisfied: true,
            note: "기능 목록과 기능별 해결 문제가 포함되어 있습니다.",
        },
        {
            category: "MVP_SCOPE",
            satisfied: false,
            note: "개발 기간, 인력, 비용을 고려한 범위 확정이 필요합니다.",
        },
        {
            category: "FEASIBILITY",
            satisfied: false,
            note: "모델 품질, 응답 시간, API 비용 검증이 필요합니다.",
        },
        {
            category: "RISKS",
            satisfied: false,
            note: "위험 요소와 대응 방안이 아직 작성되지 않았습니다.",
        },
    ],
};


// Writer 응답 예시
// 미확정 항목은 임의의 내용을 생성하지 않고 확인 필요 문구로 표시

export const writerResponse = {
    title: "AI 기반 기획 고도화 챗봇",

    sections: [
        {
            category: "SERVICE_OVERVIEW",
            title: "서비스 개요",
            content:
                "사용자의 초기 아이디어를 AI의 단계별 질문과 비판적 검토를 통해 구체적인 서비스 기획으로 발전시키는 웹 기반 대화형 서비스입니다. 핵심 가치는 사용자가 스스로 더 나은 기획 결정을 내리도록 돕는 것입니다.",
            status: "CONFIRMED",
        },
        {
            category: "PROBLEM_DEFINITION",
            title: "문제 정의",
            content:
                "기획 경험이 부족한 사용자는 아이디어를 구체적인 기획으로 발전시키는 데 어려움을 겪습니다. 기존 범용 AI는 사용자가 직접 질문을 설계하고 답변을 정리해야 한다는 한계가 있습니다.",
            status: "CONFIRMED",
        },
        {
            category: "TARGET_USER",
            title: "주요 타깃 사용자",
            content:
                "1차 타깃은 해커톤, 공모전, 사이드 프로젝트 참여자입니다. 이들은 제한된 시간 안에 기획안을 작성하거나 프로젝트 시작 전 아이디어를 점검하는 상황에서 서비스를 이용할 수 있습니다.",
            status: "CONFIRMED",
        },
        {
            category: "USER_NEEDS",
            title: "사용자 니즈",
            content:
                "확인 필요: 실제 사용자 조사와 니즈 우선순위 검증이 필요합니다.",
            status: "NEEDS_REVIEW",
        },
        {
            category: "SOLUTION_STRATEGY",
            title: "해결 전략",
            content:
                "초기 아이디어를 분석하고 기획 단계별 부족한 요소를 파악해 맞춤형 질문과 비판적 피드백을 제공합니다.",
            status: "CONFIRMED",
        },
        {
            category: "DIFFERENTIATION",
            title: "기존 서비스와의 차별성",
            content:
                "AI 주도의 맞춤형 질문, 비판적 기획 검토, 기획 단계 및 상태 관리, 최종 기획서 생성을 차별 요소로 제시합니다.",
            status: "CONFIRMED",
        },
        {
            category: "CORE_FEATURES",
            title: "핵심 기능",
            content:
                "초기 아이디어 분석, 단계별 맞춤형 질문, 비판적 기획 검토, 기획 상태 및 내용 관리, 최종 기획서 생성을 제공합니다.",
            status: "CONFIRMED",
        },
        {
            category: "MVP_SCOPE",
            title: "MVP 구현 범위",
            content:
                "확인 필요: 개발 기간, 팀 인원, API 비용을 고려한 최종 기능 우선순위와 구현 조건을 확정해야 합니다.",
            status: "NEEDS_REVIEW",
        },
        {
            category: "FEASIBILITY",
            title: "실현 가능성",
            content:
                "확인 필요: 모델별 한국어 품질, 문맥 유지, 모순 탐지율, 응답 시간 및 API 비용을 검증해야 합니다.",
            status: "NEEDS_REVIEW",
        },
        {
            category: "RISKS",
            title: "잠재적 위험 및 고려사항",
            content: "아직 작성되지 않았습니다.",
            status: "NOT_STARTED",
        },
    ],
};


// 백엔드 오류 응답 UI 테스트용 예시

export const apiErrorResponse = {
    errorCode: "LLM_RESPONSE_PARSE_ERROR",
    message:
        "AI 응답을 처리하는 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.",
    requestId: "req_demo_error_001",
    retryable: true,
};