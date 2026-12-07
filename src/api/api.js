import { clearSessionToken, createSession, ensureSession } from "./session";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export class ApiError extends Error {
    constructor(message, status, body) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.body = body;
    }
}

// body가 일반 객체면 JSON으로 변환하고 Content-Type 지정
const buildOptions = (options, token) => {
    const headers = {
        ...options.headers,
        "X-Session-Token": token,
    };

    let body = options.body;

    const isPlainObject =
        body !== undefined &&
        body !== null &&
        typeof body === "object" &&
        !(body instanceof FormData) &&
        !(body instanceof Blob);

    if (isPlainObject) {
        body = JSON.stringify(body);
    }

    if (body !== undefined && !(body instanceof FormData) && !headers["Content-Type"]) {
        headers["Content-Type"] = "application/json";
    }

    return { ...options, headers, body };
};

// 기본 요청: fetch Response 를 그대로 반환 (기존 호출 코드와 호환)
export const apiFetch = async (endpoint, options = {}) => {
    const token = await ensureSession();

    let response = await fetch(
        `${API_BASE_URL}${endpoint}`,
        buildOptions(options, token)
    );

    // 세션이 만료·무효라면 새로 발급해서 한 번만 재시도
    // (새 세션이라 이전 프로젝트 목록은 비어 있을 수 있음)
    // 백엔드가 만료 시 401 이 아닌 다른 코드를 준다면 이 조건을 맞춰 주세요.
    if (response.status === 401) {
        clearSessionToken();
        const newToken = await createSession();

        response = await fetch(
            `${API_BASE_URL}${endpoint}`,
            buildOptions(options, newToken)
        );
    }

    return response;
};

// JSON 응답 요청: 실패(!ok)면 ApiError 를 던지고, 성공이면 파싱된 JSON 반환
// 사용 예) const project = await apiJson("/api/v1/projects", { method: "POST", body: { initialIdea } });
export const apiJson = async (endpoint, options = {}) => {
    const response = await apiFetch(endpoint, options);

    const text = await response.text();
    const data = text ? JSON.parse(text) : null;

    if (!response.ok) {
        throw new ApiError(
            data?.message ?? `요청에 실패했습니다. (${response.status})`,
            response.status,
            data
        );
    }

    return data;
};