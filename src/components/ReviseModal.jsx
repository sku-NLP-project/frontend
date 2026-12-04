
import { useEffect, useState } from "react";
import styled from "styled-components";

export default function ReviseModal({
    stage,
    aiSuggestion,
    onClose,
    onSave,
}) {
    // 기존 단계 내용으로 textarea 초기화
    const initialContent =
        typeof stage?.content === "string"
            ? stage.content
            : JSON.stringify(stage?.content ?? {}, null, 2);

    const [content, setContent] = useState(initialContent);
    const [error, setError] = useState("");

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

    // 저장 처리
    const handleSave = (status) => {
        let updatedContent = content;

        // 기존 content가 객체였다면 JSON 형태로 변환
        if (
            stage?.content !== null &&
            typeof stage?.content === "object"
        ) {
            try {
                updatedContent = JSON.parse(content);
            } catch {
                setError("올바른 JSON 형식으로 입력해 주세요.");
                return;
            }
        }

        onSave(updatedContent, status);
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
                        {aiSuggestion || "AI 제안 원문이 없습니다."}
                    </SuggestionContent>
                </SuggestionSection>

                {/* 저장 안내 */}
                <Notice>
                    저장하면 관련 항목
                    <strong>{stage?.title ?? "관련 단계"}</strong>
                    을 AI가 다시 검토합니다.
                </Notice>

                {/* 버튼 영역 */}
                <ButtonGroup>
                    <CancelButton onClick={onClose}>
                        취소
                    </CancelButton>

                    <SaveButton onClick={() => handleSave("NEEDS_REVIEW")}>
                        저장
                    </SaveButton>

                    <ConfirmButton onClick={() => handleSave("CONFIRMED")}>
                        저장 후 확정
                    </ConfirmButton>
                </ButtonGroup>
            </Modal>
        </Overlay>
    );
}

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