// API 응답(GET /projects/{id}, GET /projects/{id}/messages)을
// 채팅방 화면(Chat.jsx)에서 쓰는 모양으로 바꾸는 함수 모음
//
// ⚠️ 상태·agent·role 값은 Swagger(/docs)의 실제 enum 값과 맞는지 확인하세요.
//    아래는 명세("DRAFT / CONFIRMED")와 응답 예시를 바탕으로 한 가정입니다.

const upper = (value) => String(value ?? "").toUpperCase();

// ───────── 기획 항목 ─────────

// 항목 상태: API → 화면
//   CONFIRMED → CONFIRMED (확정)
//   DRAFT     → NEEDS_REVIEW (검토 필요)
//   그 외(EMPTY 등) → NOT_STARTED (미작성)
export const mapItemStatus = (status) => {
    const value = upper(status);

    if (value === "CONFIRMED") return "CONFIRMED";
    if (value === "DRAFT") return "NEEDS_REVIEW";

    return "NOT_STARTED";
};

// items[] → stages[]
// - 화면 코드가 stage.id 로 항목을 구분하므로 category 를 id 로 사용
//   (PATCH /items/{category} 호출에도 그대로 쓸 수 있음)
export const mapItemsToStages = (items = []) =>
    items.map((item) => {
        const status = mapItemStatus(item.status);
        const isConfirmed = status === "CONFIRMED";
        const suggestion = item.latestSuggestion;

        // 서버가 별도 draftContent를 반환하는 경우 우선 사용
        const savedDraftContent =
            item.draftContent ??
            (
                !isConfirmed &&
                    item.content &&
                    item.content !== suggestion?.content
                    ? item.content
                    : null
            );

        return {
            id: item.category,
            category: item.category,
            title: item.title,
            status,

            // 확정된 내용
            content: isConfirmed ? item.content ?? null : null,

            // 사용자가 수정하고 저장한 내용
            draftContent: savedDraftContent,

            // AI 제안
            aiSuggestion:
                !isConfirmed && suggestion
                    ? {
                        id: suggestion.id,
                        content: suggestion.content,
                        reason: suggestion.reason,
                        status: suggestion.status,
                    }
                    : null,

            minElements: item.minElements ?? [],
        };
    });

// 프로젝트 상세 → 화면용 객체
export const mapDetailToView = (detail) => ({
    id: detail.id,
    title: detail.title,
    initialIdea: detail.initialIdea,

    // 완료되면 헤더에 "최종 검토"가 나오도록 DONE 으로 통일
    currentStage: detail.completed ? "DONE" : detail.currentStage,
    currentStageTitle: detail.completed ? "최종 검토" : undefined,

    analysisStatus: detail.analysisStatus,
    completed: !!detail.completed,
    aiBusy: !!detail.aiBusy,
    failedAction: detail.failedAction,
    latestEvaluation: detail.latestEvaluation,

    stages: mapItemsToStages(detail.items),
});

// ───────── 대화 이력 ─────────

const COMPLETE_MESSAGE =
    "기획 항목 10개가 모두 확정되었습니다\n확정된 내용만으로 최종 기획서를 생성합니다. 생성 후에도 항목을 수정할 수 있습니다.";

// API 메시지 1개가 여러 화면 요소(말풍선 + 제안 카드 + 검토 카드)를 가질 수 있어서
// 화면용 메시지 여러 개로 펼친다.
export const mapMessages = (
    apiMessages = [],
    { projectId, initialIdea, completed } = {}
) => {
    const sorted = [...apiMessages].sort((a, b) => a.id - b.id);
    const result = [];

    // 첫 아이디어가 대화 이력에 없으면 맨 앞에 추가
    const hasInitialIdea = sorted.some(
        (msg) => upper(msg.role) === "USER" && msg.content === initialIdea
    );

    if (initialIdea && !hasInitialIdea) {
        result.push({
            id: `initial-${projectId}`,
            role: "user",
            content: initialIdea,
        });
    }

    sorted.forEach((msg) => {
        const role = upper(msg.role) === "USER" ? "user" : "assistant";
        const agent = upper(msg.agent);
        const base = { id: String(msg.id), role, agent: msg.agent };

        // 사용자 메시지
        if (role === "user") {
            result.push({ ...base, content: msg.content });
            return;
        }

        // 실패한 AI 응답 → 오류 카드
        if (upper(msg.status) === "FAILED" || msg.errorCode) {
            result.push({
                ...base,
                type: "error",
                title: "AI 응답 오류",
                content:
                    msg.content ||
                    "AI 응답을 받지 못했습니다. 입력한 내용은 저장되어 있으니 다시 시도해 주세요.",
                errorCode: msg.errorCode,
                retryable: true,
            });
            return;
        }

        // Critic 검토 결과 → 검토 카드 (message + issues[])
        if (agent === "CRITIC" || msg.issues?.length) {
            result.push({
                ...base,
                type: "critic_review",
                content: {
                    message: msg.content,
                    issues: msg.issues ?? [],
                },
            });
            return;
        }

        // 일반 말풍선 (content + 다음 질문)
        const parts = [msg.content];

        // 다음 질문이 content 안에 이미 들어 있으면 중복 표시하지 않음
        if (
            msg.nextQuestion &&
            !String(msg.content ?? "").includes(msg.nextQuestion)
        ) {
            parts.push(msg.nextQuestion);
        }

        const text = parts.filter(Boolean).join("\n\n");

        if (text) {
            result.push({ ...base, content: text });
        }

        // 제안 카드
        // Planner 초안은 우측 기획서의 'AI 제안' 영역에서 처리하므로 채팅 카드는 만들지 않음
        if (agent !== "PLANNER") {
            msg.suggestions?.forEach((suggestion) => {
                result.push({
                    ...base,
                    id: `${msg.id}-s${suggestion.id}`,
                    type: "suggestion",
                    stageCategory: suggestion.category,
                    content: {
                        id: suggestion.id,
                        content: suggestion.content,
                        reason: suggestion.reason,
                        status: suggestion.status,
                    },
                });
            });
        }
    });

    // 모든 항목이 확정되었으면 맨 끝에 완료 카드
    if (completed) {
        result.push(createCompleteMessage(projectId));
    }

    return result;
};

// 완료 카드 메시지
export const createCompleteMessage = (projectId) => ({
    id: `complete-${projectId}`,
    role: "assistant",
    agent: "Evaluator",
    type: "complete",
    content: COMPLETE_MESSAGE,
});

// 액션 API(메시지 전송 등)의 응답 메시지를 기존 화면 메시지에 이어 붙임
// - 응답의 messages 가 "새로 생긴 것만"이든 "전체"든 id 로 중복을 걸러서 동작
// - 낙관적으로 먼저 보여준 임시 사용자 메시지(id: temp-...)는
//   서버 응답에 같은 내용이 들어 있으면 제거 (중복 표시 방지)
// - 완료 카드는 항상 맨 끝에 오도록 다시 붙임
export const mergeMessages = (
    prev,
    incoming,
    { projectId, completed } = {}
) => {
    const incomingUserTexts = incoming
        .filter((msg) => msg.role === "user")
        .map((msg) => msg.content);

    const base = prev.filter(
        (msg) =>
            msg.type !== "complete" &&
            !(
                String(msg.id).startsWith("temp-") &&
                incomingUserTexts.includes(msg.content)
            )
    );

    const knownIds = new Set(base.map((msg) => String(msg.id)));

    const result = [
        ...base,
        ...incoming.filter((msg) => !knownIds.has(String(msg.id))),
    ];

    if (completed) {
        result.push(createCompleteMessage(projectId));
    }

    return result;
};

// ───────── 프로젝트 목록 ─────────

// GET /api/v1/projects 의 항목 1개 → 목록 카드(MyProjects)에서 쓰는 모양
export const mapProjectToListItem = (project) => {
    const progress = project.progress ?? {};

    // 상태: 분석 실패 → 완료 → 진행 중 순서로 판단
    // ⚠️ analysisStatus 의 실제 enum 값(FAILED 인지)은 Swagger 에서 확인
    let status = "진행 중";

    if (upper(project.analysisStatus) === "FAILED") {
        status = "분석 실패";
    } else if (project.completed) {
        status = "완료";
    }

    return {
        id: project.id,
        // 분석 전에는 title / summary 가 비어 있을 수 있음
        title: project.title || "제목 없는 프로젝트",
        description: project.summary || "",
        currentStage: project.currentStage,
        status,
        progress: progress.confirmed ?? 0, // 확정 항목 수
        review: progress.draft ?? 0, // 검토 필요 항목 수
        total: progress.total || 10,
        createdAt: project.createdAt,
        updatedAt: project.updatedAt,
    };
};