const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const SESSION_KEY = "ideon_session_token";

// 진행 중인 세션 발급 요청 (동시에 여러 번 호출돼도 요청은 한 번만 보냄)
let sessionPromise = null;

// 저장된 세션 토큰 가져오기
// localStorage: 탭을 닫거나 브라우저를 다시 켜도 같은 세션(= 같은 프로젝트 목록) 유지
export const getSessionToken = () => {
    return localStorage.getItem(SESSION_KEY);
};

// 저장된 세션 토큰 삭제 (만료·무효 토큰 처리용)
export const clearSessionToken = () => {
    localStorage.removeItem(SESSION_KEY);
};

// 익명 세션 발급
export const createSession = () => {
    if (sessionPromise) return sessionPromise;

    sessionPromise = (async () => {
        const response = await fetch(`${API_BASE_URL}/api/v1/sessions`, {
            method: "POST",
        });

        if (!response.ok) {
            throw new Error("익명 세션 발급에 실패했습니다.");
        }

        const data = await response.json();

        if (!data.sessionToken) {
            throw new Error("세션 토큰이 응답에 없습니다.");
        }

        localStorage.setItem(SESSION_KEY, data.sessionToken);

        return data.sessionToken;
    })().finally(() => {
        sessionPromise = null;
    });

    return sessionPromise;
};

// 세션이 없을 때만 발급하고, 있으면 그대로 재사용
export const ensureSession = async () => {
    return getSessionToken() ?? (await createSession());
};