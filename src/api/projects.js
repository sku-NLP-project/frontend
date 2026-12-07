// api/projects.js 에 그대로 덮어쓰세요.
// apiJson 은 api 파일(apiFetch)에 추가한 함수입니다. (실패하면 ApiError 를 던짐)
import { apiJson } from "./api";

// 프로젝트 생성 (요청 본문: { idea, promptVersion })
// 응답의 initialIdea 에 입력한 아이디어가 저장되어 돌아옴
// promptVersion 이 필수라는 422 가 나오면 body 에 추가
export const createProject = (idea) =>
    apiJson("/api/v1/projects", {
        method: "POST",
        body: { idea },
    });

// 초기 아이디어 분석 (Planner 호출 → 10개 항목 초안 + 첫 질문)
export const analyzeProject = (id) =>
    apiJson(`/api/v1/projects/${id}/analyze`, { method: "POST" });

// 메시지 전송 (Interviewer 호출)
// 요청 본문: { content, issueId? }  (issueId 는 '이 문제부터 다루기'로 보낸 경우에만)
// 응답: { project, messages, justCompleted, warnings, debug }
export const sendMessage = (id, content, issueId) =>
    apiJson(`/api/v1/projects/${id}/messages`, {
        method: "POST",
        body: issueId != null ? { content, issueId } : { content },
    });

// 프로젝트 목록 조회 (세션 소유 프로젝트, 최근 수정순, 세션에 프로젝트가 없으면 빈 배열)
// 응답: [{ id, title, summary, currentStage, analysisStatus, progress, completed, createdAt, updatedAt }]
export const getProjects = () => apiJson("/api/v1/projects");

// 프로젝트 상세 조회 (기획 항목·진행률·완료 여부)
export const getProjectDetail = (id) => apiJson(`/api/v1/projects/${id}`);

// 대화 이력 조회 (메시지·제안·검토 이슈·평가 결과)
export const getProjectMessages = (id) =>
    apiJson(`/api/v1/projects/${id}/messages`);

// 채팅방 진입에 필요한 두 API 를 동시에 호출
export const fetchProjectRoom = async (id) => {
    const [detail, messages] = await Promise.all([
        getProjectDetail(id),
        getProjectMessages(id),
    ]);

    return { detail, messages };
};

// 최종 기획서 생성
export const createProjectDocument = (id) =>
    apiJson(`/api/v1/projects/${id}/document`, {
        method: "POST",
    });

// 최종 기획서 조회
export const getProjectDocument = (id) =>
    apiJson(`/api/v1/projects/${id}/document`);

// 실패한 분석 또는 메시지 재시도
export const retryProject = (id) =>
    apiJson(`/api/v1/projects/${id}/retry`, {
        method: "POST",
    });



// 기획 항목 수정 및 확정
export const updateProjectItem = (id, category, content, confirm = false, suggestionId) =>
    apiJson(`/api/v1/projects/${id}/items/${category}`, {
        method: "PATCH",
        body: {
            content,
            confirm,
            ...(suggestionId != null ? { suggestionId } : {}),
        },
    });

// 완료 검증
export const evaluateProject = (id) =>
    apiJson(`/api/v1/projects/${id}/evaluate`, {
        method: "POST",
    });

// AI 제안 보류
export const deferSuggestion = (id, suggestionId) =>
    apiJson(`/api/v1/projects/${id}/suggestions/${suggestionId}/defer`, {
        method: "POST",
    });

// AI 제안 확정
export const acceptSuggestion = (id, suggestionId) =>
    apiJson(`/api/v1/projects/${id}/suggestions/${suggestionId}/accept`, {
        method: "POST",
    });
