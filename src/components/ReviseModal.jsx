
import { useEffect, useState } from "react";
import styled from "styled-components";

// 문자열 또는 { content, reason } 형태의 값을 화면/입력용 문자열로 변환
// (schemas_v4: content 는 string, aiSuggestion 은 { content, reason? })
// 기존 { key: value } 객체 더미도 깨지지 않도록 "key: value" 줄로 변환
const toText = (value) => {
    if (!value) return "";

    if (typeof value === "string") return value;

    if (typeof value.content === "string") return value.content;

    return Object.entries(value)
        .map(([key, val]) => {
            const formatted =
                typeof val === "string" ? val : JSON.stringify(val, null, 2);

            return `${key}: ${formatted}`;
        })
        .join("\n");
};

// textarea 초기값 생성
// 우선순위: 저장된 수정 내용(draftContent) → 확정 내용(content) → AI 제안
const getInitialContent = (stage, aiSuggestion) =>
    toText(stage?.draftContent) ||
    toText(stage?.content) ||
    toText(aiSuggestion);

export default function ReviseModal({
    stage,
    aiSuggestion,
    onClose,
    onSave,
}) {
    const initialContent = getInitialContent(stage, aiSuggestion);

    // AI 제안 원문 / 제안 이유
    const suggestionText = toText(aiSuggestion);
    const suggestionReason =
        aiSuggestion && typeof aiSuggestion === "object"
            ? aiSuggestion.reason
            : null;

    const [content, setContent] = useState(initialContent);
    const [error, setError] = useState("");

    // 수정 대상 단계가 변경되면 입력 내용 초기화
    useEffect(() => {
        setContent(initialContent);
        setError("");
    }, [stage?.id, initialContent]);

    // ESC 키로 모달 닫기
    useEffect(() => {
        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                onClose();
            }
        };

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [onClose]);

    // 저장 처리 (content 는 항상 문자열)
    const handleSave = (status) => {
        const trimmed = content.trim();

        if (!trimmed) {
            setError("내용을 입력해 주세요.");
            return;
        }

        onSave(trimmed, status);
    };

    return (
        <Overlay onClick={onClose}>
            <Modal onClick={(event) => event.stopPropagation()}>
                {/* 모달 헤더 */}
                <ModalHeader>
                    <HeaderInfo>
                        <StageTitle>
                            {stage?.title ?? "관련 단계"}
                        </StageTitle>

                        <StatusBadge>검토 필요</StatusBadge>
                    </HeaderInfo>

                    <CloseButton onClick={onClose}>
                        ×
                    </CloseButton>
                </ModalHeader>

                {/* 수정 입력 영역 */}
                <ContentSection>
                    <ContentTextarea
                        value={content}
                        onChange={(event) => {
                            setContent(event.target.value);
                            setError("");
                        }}
                        placeholder="수정할 내용을 입력해 주세요."
                    />

                    {error && <ErrorMessage>{error}</ErrorMessage>}
                </ContentSection>

                {/* AI 제안 원문 */}
                <SuggestionSection>
                    <SuggestionTitle>AI 제안 원문</SuggestionTitle>

                    <SuggestionContent>
                        {suggestionText || "AI 제안 원문이 없습니다."}
                    </SuggestionContent>

                    {suggestionReason && (
                        <SuggestionReason>
                            제안 이유: {suggestionReason}
                        </SuggestionReason>
                    )}
                </SuggestionSection>

                {/* 저장 안내 */}
                <Notice>
                    저장하면 검토 필요 상태로 유지되며,
                    저장 후 확정하면 해당 항목이 확정됩니다.
                </Notice>

                {/* 버튼 영역 */}
                <ButtonGroup>
                    <CancelButton
                        type="button"
                        onClick={onClose}
                    >
                        취소
                    </CancelButton>

                    <SaveButton
                        type="button"
                        onClick={() => handleSave("NEEDS_REVIEW")}
                    >
                        저장
                    </SaveButton>

                    <ConfirmButton
                        type="button"
                        onClick={() => handleSave("CONFIRMED")}
                    >
                        저장 후 확정
                    </ConfirmButton>
                </ButtonGroup>
            </Modal>
        </Overlay>
    );
}

/* ─────────────────────────────────────────────
   아래 styled-components(Overlay ~ ConfirmButton)는 기존 그대로 두고,
   이 정의 하나만 SuggestionContent 아래에 추가하세요.
   ───────────────────────────────────────────── */

const SuggestionReason = styled.p`
    margin: 0;
    align-self: stretch;
    color: #9CA3AF;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 12px;
    font-style: normal;
    font-weight: 400;
    line-height: 150%;
`;


// 모달 배경
const Overlay = styled.div`
    position: fixed;
    inset: 0;
    z-index: 1000;

    display: flex;
    justify-content: center;
    align-items: center;

    padding: 20px;
    background: rgba(0, 0, 0, 0.45);
`;

// 모달
const Modal = styled.div`
    display: flex;
    width: 600px;
    max-width: 100%;
    max-height: 90vh;
    padding: 28px;
    box-sizing: border-box;
    flex-direction: column;
    align-items: flex-start;
    gap: 20px;
    overflow-y: auto;

    border-radius: 16px;
    background: #FFFFFF;
    box-shadow:
        0 2px 6px 0 rgba(15, 23, 41, 0.06),
        0 8px 24px 0 rgba(15, 23, 41, 0.12);
`;

const ModalHeader = styled.div`
    display: flex;
    align-items: center;
    gap: 10px;
    align-self: stretch;
`;

const HeaderInfo = styled.div`
    display: flex;
    flex: 1;
    min-width: 0;
    align-items: center;
    gap: 10px;
`;

const StageTitle = styled.p`
    margin: 0;
    color: #111827;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 20px;
    font-style: normal;
    font-weight: 700;
    line-height: 150%;
`;

const StatusBadge = styled.span`
    display: flex;
    padding: 2px 10px;
    flex-shrink: 0;
    align-items: flex-start;
    border-radius: 999px;
    background: #FEF3C7;

    color: #92400E;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 12px;
    font-style: normal;
    font-weight: 500;
    line-height: 150%;
`;

const CloseButton = styled.button`
    padding: 0;
    border: none;
    background: transparent;

    color: #6B7280;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 18px;
    font-style: normal;
    font-weight: 400;
    line-height: 150%;
    cursor: pointer;

    &:hover {
        color: #111827;
    }
`;

// 수정 영역
const ContentSection = styled.div`
    display: flex;
    width: 100%;
    flex-direction: column;
    gap: 10px;
`;

const ContentTextarea = styled.textarea`
    display: flex;
    width: 100%;
    height: 180px;
    min-height: 180px;
    padding: 12px 14px;
    box-sizing: border-box;
    flex-direction: column;
    align-items: flex-start;
    align-self: stretch;
    resize: vertical;

    border-radius: 8px;
    border: 1.5px solid #4F46E5;
    outline: none;

    color: #111827;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 14px;
    font-style: normal;
    font-weight: 400;
    line-height: 150%;

    &:focus {
        border-color: #4F46E5;
        box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1);
    }
`;

const ErrorMessage = styled.p`
    margin: 0;
    color: #DC2626;
    font-size: 12px;
`;

// AI 제안 원문
const SuggestionSection = styled.div`
    display: flex;
    width: 100%;
    padding: 14px;
    box-sizing: border-box;
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
    align-self: stretch;

    border-radius: 8px;
    border: 1px dashed #D1D5DB;
`;

const SuggestionTitle = styled.p`
    margin: 0;
    color: #6B7280;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 12px;
    font-style: normal;
    font-weight: 700;
    line-height: 150%;
`;

const SuggestionContent = styled.div`
    align-self: stretch;
    color: #6B7280;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 13px;
    font-style: normal;
    font-weight: 400;
    line-height: 150%;
    white-space: pre-wrap;
    word-break: break-word;
`;

// 안내 문구
const Notice = styled.div`
    display: flex;
    width: 100%;
    padding: 14px;
    box-sizing: border-box;
    align-items: flex-start;
    gap: 8px;
    align-self: stretch;

    border-radius: 8px;
    background: #EEF2FF;

    color: #3730A3;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 13px;
    font-style: normal;
    font-weight: 400;
    line-height: 150%;

    strong {
        color: #3730A3;
    }
`;

// 버튼
const ButtonGroup = styled.div`
    display: flex;
    width: 100%;
    align-items: flex-start;
    justify-content: flex-end;
    gap: 8px;
    align-self: stretch;
`;

const BaseButton = styled.button`
    display: flex;
    padding: 8px 16px;
    justify-content: center;
    align-items: center;

    border-radius: 8px;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 14px;
    font-style: normal;
    font-weight: 500;
    line-height: 150%;
    cursor: pointer;
`;

const CancelButton = styled(BaseButton)`
    border: none;
    background: #F4F4F5;
    color: #52525B;

    &:hover {
        background: #E4E4E7;
    }
`;

const SaveButton = styled(BaseButton)`
    border: 1px solid #D1D5DB;
    background: #FFFFFF;
    color: #111827;

    &:hover {
        background: #F9FAFB;
    }
`;

const ConfirmButton = styled(BaseButton)`
    border: none;
    background: #4F46E5;
    color: #FFFFFF;

    &:hover {
        background: #4338CA;
    }
`;