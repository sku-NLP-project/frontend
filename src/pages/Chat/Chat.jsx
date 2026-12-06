import styled from "styled-components";
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import aiProfile from "../../assets/images/aiProfile.svg";
import ReviseModal from "../../components/ReviseModal";

import { projectDetail as dev01 } from "../../data/projectdetails/dev01";
import { projectDetail as dev02 } from "../../data/projectdetails/dev02";
import { projectDetail as dev03 } from "../../data/projectdetails/dev03";
import { projectDetail as dev04 } from "../../data/projectdetails/dev04";
import { projectDetail as dev05 } from "../../data/projectdetails/dev05";
import { projectDetail as dev06 } from "../../data/projectdetails/dev06";

const projectDetails = {
    "1": dev01,
    "2": dev02,
    "3": dev03,
    "4": dev04,
    "5": dev05,
    "6": dev06,
};

// 현재 AI가 묻고 있는 단계의 id (카드 클릭과 무관)
const getCurrentStageId = (detail) =>
    detail.stages.find((stage) => stage.category === detail.currentStage)?.id ??
    detail.stages[0]?.id;

// AI 제안 정규화
// schemas_v4 기준: { content: string, reason?: string }
// (문자열로 들어온 기존 데이터도 { content } 로 변환)
const normalizeSuggestion = (raw) => {
    if (!raw) return null;
    if (typeof raw === "string") return { content: raw };
    return raw;
};

// 항목의 AI 제안 읽기
const getSuggestion = (stage) => normalizeSuggestion(stage?.aiSuggestion);

// Critic 이슈 유형 → 뱃지 (schemas_v4: critic.issues[].type)
const ISSUE_TYPE_INFO = {
    CONTRADICTION: { label: "모순", bg: "#FEF3C7", color: "#92400E;" },
    MISSING: { label: "누락", bg: "#FEF3C7", color: "#92400E;" },
    UNCLEAR: { label: "불명확", bg: "#F3F4F6", color: "#374151" },
    MISALIGNED: { label: "불일치", bg: "#FFEDD5", color: "#9A3412" },
    RISK: { label: "위험", bg: "#FCE7F3", color: "#9D174D" },
};

// 기존 더미 데이터(한글 type) 호환
const LEGACY_ISSUE_TYPE = {
    모순: "CONTRADICTION",
    누락: "MISSING",
};

const getIssueTypeInfo = (type) =>
    ISSUE_TYPE_INFO[LEGACY_ISSUE_TYPE[type] ?? type] ?? null;

const formatContent = (content) => {
    if (!content) return "";

    if (typeof content === "string") {
        return content;
    }

    return Object.entries(content)
        .map(([key, value]) => {
            const formattedValue =
                typeof value === "string"
                    ? value
                    : JSON.stringify(value, null, 2);

            return `${key}: ${formattedValue}`;
        })
        .join("\n");
};

export default function Chat() {
    const { id } = useParams();
    const navigate = useNavigate();

    // 프로젝트 ID에 따라 상세 데이터 선택
    const projectDetail = projectDetails[id] ?? dev01;

    // 메시지 입력 상태
    const [message, setMessage] = useState("");

    // 대화 내역: 프로젝트당 하나, 단계와 무관
    const [messages, setMessages] = useState(
        projectDetail.conversationHistory ?? []
    );

    // 기획서 항목 상태
    const [stages, setStages] = useState(projectDetail.stages);

    // 우측 카드에서 펼쳐 본 항목 (채팅과 무관, 펼침/모달 용도)
    const [selectedStageId, setSelectedStageId] = useState(
        getCurrentStageId(projectDetail)
    );

    const [isReviseModalOpen, setIsReviseModalOpen] = useState(false);

    // 보류를 누른 AI 제안 메시지 id (채팅 카드에서 '보류됨'으로 표시)
    const [heldMsgIds, setHeldMsgIds] = useState([]);

    const [isCompleteMessageVisible, setIsCompleteMessageVisible] = useState(true);

    // 프로젝트 ID가 변경되면 해당 프로젝트 데이터로 초기화
    useEffect(() => {
        setMessages(projectDetail.conversationHistory ?? []);
        setStages(projectDetail.stages);
        setSelectedStageId(getCurrentStageId(projectDetail));
        setMessage("");
        setIsReviseModalOpen(false);
        setHeldMsgIds([]);
        setIsCompleteMessageVisible(true);
    }, [id]);

    // 헤더에 표시할 "현재 단계": AI가 질문 중인 단계
    const currentStage = stages.find(
        (stage) => stage.category === projectDetail.currentStage
    );

    // 카드에서 선택된 항목 (모달 대상)
    const selectedStage = stages.find((stage) => stage.id === selectedStageId);

    // 단계별 진행 현황
    const confirmedCount = stages.filter(
        (stage) => stage.status === "CONFIRMED"
    ).length;

    const reviewCount = stages.filter(
        (stage) => stage.status === "NEEDS_REVIEW"
    ).length;

    const unfilledCount = stages.filter(
        (stage) => stage.status === "NOT_STARTED"
    ).length;

    // 전체 진행률
    const progressPercent = stages.length
        ? (confirmedCount / stages.length) * 100
        : 0;

    // 확정: AI 제안 내용을 확정된 내용으로 옮기고 제안 영역은 비움
    const handleConfirm = (stageId) => {
        setStages((prevStages) =>
            prevStages.map((stage) => {
                if (stage.id !== stageId) return stage;

                const suggestion = getSuggestion(stage);
                if (!suggestion && !stage.draftContent) return stage;

                return {
                    ...stage,
                    content: stage.draftContent ?? suggestion?.content,
                    draftContent: null,
                    aiSuggestion: null,
                    status: "CONFIRMED",
                };
            })
        );
    };


    // 보류(우측 패널): 상태는 '검토 필요' 그대로 두고 카드만 접음
    const handleHold = () => {
        setSelectedStageId(null);
    };

    // 수정: 선택한 항목으로 모달 열기
    const handleEdit = (stageId) => {
        setSelectedStageId(stageId);
        setIsReviseModalOpen(true);
    };

    // 모달에서 저장
    const handleModalSave = (updatedContent, status) => {
        setStages((prevStages) =>
            prevStages.map((stage) => {
                if (stage.id !== selectedStageId) return stage;

                if (status === "CONFIRMED") {
                    return {
                        ...stage,
                        content: updatedContent,
                        draftContent: null,
                        aiSuggestion: null,
                        status: "CONFIRMED",
                    };
                }

                return {
                    ...stage,
                    draftContent: updatedContent,
                    status: "NEEDS_REVIEW",
                };
            })
        );

        setIsReviseModalOpen(false);
    };

    // 메시지 전송
    const handleSend = () => {
        const text = message.trim();
        if (!text) return;

        setMessages((prev) => [
            ...prev,
            { id: Date.now(), role: "user", content: text },
        ]);
        setMessage("");

        // TODO: API 호출
        // 응답이 오면
        //   1) setMessages(prev => [...prev, AI 메시지])
        //   2) setStages(서버가 내려준 기획서 상태)  ← AI 응답 완료 시 갱신
    };

    // Enter 전송, Shift+Enter 줄바꿈 (한글 입력 조합 중에는 무시)
    const handleKeyDown = (e) => {
        if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            handleSend();
        }
    };

    const retryAI = () => {
        // 재시도 api 호출
        console.log("AI 응답 재시도");
    };

    // AI 제안 메시지 카드 (interviewer.suggestions[] / planner.drafts[])
    const renderSuggestionMessage = (msg) => {
        const stage = stages.find((s) => s.category === msg.stageCategory);
        const suggestion = normalizeSuggestion(msg.content);

        const isConfirmed = stage?.status === "CONFIRMED";
        const isHeld = heldMsgIds.includes(msg.id);
        const canAct =
            !!stage && !isConfirmed && !isHeld &&
            (!!stage.aiSuggestion || !!stage.draftContent);

        return (
            <AIMessageWrapper>

                <SuggestionCard>
                    <SuggestionCardTitle>
                        AI 제안 · {stage?.title ?? "기획 항목"}
                    </SuggestionCardTitle>

                    <SuggestionCardContent>
                        {suggestion?.content ?? formatContent(msg.content)}
                    </SuggestionCardContent>

                    {isConfirmed ? (
                        <SuggestionNotice>
                            확정되어 기획서에 반영되었습니다.
                        </SuggestionNotice>
                    ) : (
                        <>
                            <SuggestionNotice>
                                확정 전까지 기획서에는 '검토 필요'로 표시됩니다.
                            </SuggestionNotice>

                            {isHeld && (
                                <SuggestionNotice>
                                    보류됨 · 검토 필요 유지
                                </SuggestionNotice>
                            )}

                            {canAct && (
                                <ActionButtons>
                                    <ConfirmButton
                                        type="button"
                                        onClick={() => handleConfirm(stage.id)}
                                    >
                                        확정
                                    </ConfirmButton>

                                    <EditButton
                                        type="button"
                                        onClick={() => handleEdit(stage.id)}
                                    >
                                        수정
                                    </EditButton>

                                    <HoldButton
                                        type="button"
                                        onClick={() =>
                                            setHeldMsgIds((prev) => [...prev, msg.id])
                                        }
                                    >
                                        보류
                                    </HoldButton>
                                </ActionButtons>
                            )}
                        </>
                    )}
                </SuggestionCard>
            </AIMessageWrapper>
        );
    };

    // Critic 검토 메시지 카드 (critic.message / critic.issues[])
    const renderCriticMessage = (msg) => {
        const review = msg.content ?? {};

        return (
            <AIMessageWrapper>

                <CriticReviewCard>
                    <CriticReviewTitle>
                        {review.title ?? "AI 검토 · Critic"}
                    </CriticReviewTitle>

                    {(review.message ?? review.summary) && (
                        <CriticReviewSummary>
                            {review.message ?? review.summary}
                        </CriticReviewSummary>
                    )}

                    {review.issues?.map((issue, index) => {
                        const typeInfo = getIssueTypeInfo(issue.type);

                        // 관련 항목 이름: categories[] → 항목 title
                        const stageTitles = issue.categories?.length
                            ? issue.categories
                                .map(
                                    (category) =>
                                        stages.find((s) => s.category === category)
                                            ?.title ?? category
                                )
                                .join(", ")
                            : issue.stageTitle;

                        return (
                            <CriticIssue key={issue.id ?? `${msg.id}-${index}`}>
                                {stageTitles && (
                                    <CriticIssueStage>{stageTitles}</CriticIssueStage>
                                )}

                                <CriticIssueBody>
                                    {typeInfo && (
                                        <CriticBadge
                                            $bg={typeInfo.bg}
                                            $color={typeInfo.color}
                                        >
                                            {typeInfo.label}
                                        </CriticBadge>
                                    )}

                                    <CriticIssueDescription>
                                        {issue.description}
                                    </CriticIssueDescription>
                                </CriticIssueBody>

                                <CriticIssueButton
                                    type="button"
                                    onClick={() =>
                                        setMessage(
                                            issue.question ?? issue.relatedQuestion ?? ""
                                        )
                                    }
                                >
                                    이 문제부터 다루기
                                </CriticIssueButton>
                            </CriticIssue>
                        );
                    })}
                </CriticReviewCard>
            </AIMessageWrapper>
        );
    };
    // 모든 기획 항목 확정 완료 메시지
    const renderCompleteMessage = (msg) => {
        const [title, ...descriptionLines] = String(msg.content ?? "").split("\n");

        return (
            <AIMessageWrapper>

                <CompleteCard>
                    <CompleteTitleArea>
                        <CompleteCheckBadge>✓</CompleteCheckBadge>
                        <CompleteTitle>{title}</CompleteTitle>
                    </CompleteTitleArea>

                    <CompleteDescription>
                        {descriptionLines.join("\n")}
                    </CompleteDescription>

                    <CompleteButtonArea>
                        <CreatePlanButton
                            type="button"
                            onClick={() => navigate(`/projects/finalplan/${id}`)}
                        >
                            최종 기획서 생성
                        </CreatePlanButton>

                        <ContinueRefiningButton
                            type="button"
                            onClick={() => setIsCompleteMessageVisible(false)}
                        >
                            계속 다듬기
                        </ContinueRefiningButton>
                    </CompleteButtonArea>
                </CompleteCard>
            </AIMessageWrapper>
        );
    };

    return (
        <OuterContainer>
            <ChatContainer>
                <ChatHeader>
                    <ChatHeaderInfo>
                        <Title>{projectDetail.title}</Title>
                        <Step>
                            현재 단계 ·{" "}
                            {currentStage?.title ??
                                projectDetail.currentStageTitle ??
                                "아이디어 분석"}
                        </Step>
                    </ChatHeaderInfo>

                    <DocumentBtn
                        onClick={() => navigate(`/projects/finalplan/${id}`)}
                    >
                        최종 기획서 보기
                    </DocumentBtn>
                </ChatHeader>

                {/* 채팅 대화 내역 */}
                <MessageContainer>
                    {messages.map((msg) => (
                        <MessageRow
                            key={msg.id}
                            $isUser={msg.role === "user"}
                        >
                            {msg.type === "error" ? (
                                <ErrorBubble>
                                    <ErrorTitle>
                                        {msg.title || "AI 응답 오류"}
                                    </ErrorTitle>

                                    <MessageText>
                                        {typeof msg.content === "string"
                                            ? msg.content
                                            : formatContent(msg.content)}
                                    </MessageText>

                                    <RetryButton onClick={retryAI}>
                                        다시 시도
                                    </RetryButton>
                                </ErrorBubble>

                            ) : msg.type === "suggestion" ? (
                                renderSuggestionMessage(msg)

                            ) : msg.type === "critic_review" ? (
                                renderCriticMessage(msg)

                            ) : msg.type === "complete" ? (
                                isCompleteMessageVisible && renderCompleteMessage(msg)

                            ) : msg.role === "assistant" ? (
                                <AIMessageWrapper>
                                    <AIProfileImage src={aiProfile} alt="AI 프로필" />

                                    <MessageBubble $isUser={false}>
                                        <MessageText>
                                            {typeof msg.content === "string"
                                                ? msg.content
                                                : formatContent(msg.content)}
                                        </MessageText>
                                    </MessageBubble>
                                </AIMessageWrapper>

                            ) : (
                                <MessageBubble $isUser={true}>
                                    <MessageText>
                                        {typeof msg.content === "string"
                                            ? msg.content
                                            : formatContent(msg.content)}
                                    </MessageText>
                                </MessageBubble>
                            )}
                        </MessageRow>
                    ))}
                </MessageContainer>

                {/* 메시지 입력 */}
                <InputContainer>
                    <IdeaInput
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="답변을 입력하세요 (Shift+Enter 줄바꿈)"
                    />

                    <SendBtn
                        type="button"
                        onClick={handleSend}
                        disabled={!message.trim()}
                    >
                        전송
                    </SendBtn>
                </InputContainer>
            </ChatContainer>

            <ProgressContainer>
                <ProgressHeader>
                    <ProgressTitleArea>
                        <ProgressTitle>실시간 기획서</ProgressTitle>
                        <ProgressSubtitle>AI 응답 완료 시 갱신</ProgressSubtitle>
                    </ProgressTitleArea>

                    <ProgressStep>
                        <ProgressStatus>
                            <ConfrimMark>확정</ConfrimMark>
                            <StatusCount>{confirmedCount}</StatusCount>
                        </ProgressStatus>

                        <ProgressStatus>
                            <ReviewMark>검토 필요</ReviewMark>
                            <StatusCount>{reviewCount}</StatusCount>
                        </ProgressStatus>

                        <ProgressStatus>
                            <UnfilledMark>미작성</UnfilledMark>
                            <StatusCount>{unfilledCount}</StatusCount>
                        </ProgressStatus>
                    </ProgressStep>

                    <ProgressBar>
                        <ProgressFill style={{ width: `${progressPercent}%` }} />
                    </ProgressBar>
                </ProgressHeader>

                <ProgressBody>
                    {stages.map((stage) => {
                        const isSelected = selectedStageId === stage.id;
                        const suggestion = getSuggestion(stage);

                        return (
                            <StageCard
                                key={stage.id}
                                $selected={isSelected}
                                onClick={() => setSelectedStageId(stage.id)}
                            >
                                <StageCardHeader>
                                    <StageTitleArea>
                                        <StageTitle>{stage.title}</StageTitle>
                                    </StageTitleArea>

                                    <StageStatus $status={stage.status}>
                                        {stage.status === "CONFIRMED"
                                            ? "확정"
                                            : stage.status === "NEEDS_REVIEW"
                                                ? "검토 필요"
                                                : "미작성"}
                                    </StageStatus>
                                </StageCardHeader>

                                <StageContent>
                                    {stage.content
                                        ? formatContent(stage.content)
                                        : stage.draftContent
                                            ? formatContent(stage.draftContent)
                                            : suggestion
                                                ? suggestion.content
                                                : "아직 작성되지 않았습니다."}
                                </StageContent>

                                {isSelected && stage.status !== "CONFIRMED" && (
                                    <StageDetail onClick={(e) => e.stopPropagation()}>
                                        <DetailTitle>AI 제안</DetailTitle>

                                        {suggestion ? (
                                            <SuggestionBox>
                                                <SuggestionContent>
                                                    {suggestion.content}
                                                </SuggestionContent>

                                                {suggestion.reason && (
                                                    <SuggestionReason>
                                                        제안 이유: {suggestion.reason}
                                                    </SuggestionReason>
                                                )}
                                            </SuggestionBox>
                                        ) : (
                                            <SuggestionBox>
                                                <SuggestionContent>
                                                    {stage.content
                                                        ? "현재 작성된 내용을 확인하고 필요한 부분을 보완해 보세요."
                                                        : "아직 작성된 내용이 없습니다. AI와 대화를 진행하면 제안이 표시됩니다."}
                                                </SuggestionContent>
                                            </SuggestionBox>
                                        )}

                                        {stage.status === "NEEDS_REVIEW" && (
                                            <ActionButtons>
                                                {(suggestion || stage.draftContent) && (
                                                    <ConfirmButton
                                                        type="button"
                                                        onClick={() => handleConfirm(stage.id)}
                                                    >
                                                        확정
                                                    </ConfirmButton>
                                                )}

                                                <EditButton
                                                    type="button"
                                                    onClick={() => handleEdit(stage.id)}
                                                >
                                                    수정
                                                </EditButton>

                                                <HoldButton
                                                    type="button"
                                                    onClick={handleHold}
                                                >
                                                    보류
                                                </HoldButton>
                                            </ActionButtons>
                                        )}
                                    </StageDetail>
                                )}
                            </StageCard>
                        );
                    })}
                </ProgressBody>
            </ProgressContainer>

            {isReviseModalOpen && selectedStage && (
                <ReviseModal
                    stage={selectedStage}
                    aiSuggestion={selectedStage.aiSuggestion}
                    onClose={() => setIsReviseModalOpen(false)}
                    onSave={handleModalSave}
                />
            )}
        </OuterContainer>
    );
}

const OuterContainer = styled.div`
    display: flex;
    width: 100%;
    height: calc(100vh - 56px);
    flex-direction: row;
    align-items: stretch;
    background: #F9FAFB;
    box-sizing: border-box;
    overflow: hidden;
`;

const ChatContainer = styled.div`
    display: flex;
    flex: 3;
    min-width: 0;
    min-height: 0;
    flex-direction: column;
    border: 1px solid #E5E7EB;
    background: #FFFFFF;
    box-shadow: 0 2px 8px rgba(15, 23, 41, 0.04);
    overflow: hidden;
`;

const ChatHeader = styled.div`
    display: flex;
    width: 100%;
    padding: 14px 24px;
    align-items: center;
    gap: 12px;
    align-self: stretch;
    border-bottom: 1px solid #E5E7EB;
    box-sizing: border-box;
    background: #FFFFFF;
`;

const ChatHeaderInfo = styled.div`
    display: flex;
    flex: 1;
    min-width: 0;
    align-items: center;
    gap: 12px;
`;

const Title = styled.h1`
    min-width: 0;
    margin: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;

    color: #111827;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 18px;
    font-style: normal;
    font-weight: 700;
    line-height: 150%;
`;

const Step = styled.p`
    display: flex;
    flex-shrink: 0;
    margin: 0;
    padding: 4px 10px;
    align-items: flex-start;
    border-radius: 999px;
    background: #EEF2FF;

    color: #4F46E5;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 12px;
    font-style: normal;
    font-weight: 500;
    line-height: 150%;
`;

const DocumentBtn = styled.button`
    display: flex;
    flex-shrink: 0;
    padding: 8px 16px;
    justify-content: center;
    align-items: center;
    gap: 7px;

    border-radius: 8px;
    border: 1px solid #D1D5DB;
    background: #FFF;

    color: #111827;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 14px;
    font-style: normal;
    font-weight: 500;
    line-height: 150%;

    white-space: nowrap;
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
        border-color: #A5B4FC;
        background: #EEF2FF;
    }
`;

const MessageContainer = styled.div`
    display: flex;
    width: 100%;
    flex: 1 0 0;
    min-height: 0;
    padding: 24px;
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
    align-self: stretch;
    box-sizing: border-box;
    overflow-y: auto;
    background: #FFFFFF;
`;

const MessageRow = styled.div`
    display: flex;
    width: 100%;
    justify-content: ${({ $isUser }) =>
        $isUser ? "flex-end" : "flex-start"};
`;

const MessageBubble = styled.div`
    display: flex;
    width: 460px;
    max-width: 100%;
    padding: 12px 16px;
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;

    border-radius: ${({ $isUser }) =>
        $isUser ? "12px 12px 4px 12px" : "12px 12px 12px 4px"};

    background: ${({ $isUser }) =>
        $isUser ? "#4F46E5" : "#F3F4F6"};

    color: ${({ $isUser }) =>
        $isUser ? "#FFFFFF" : "#111827"};

    box-sizing: border-box;
`;

const MessageText = styled.p`
    width: 100%;
    margin: 0;
    align-self: stretch;

    color: inherit;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 14px;
    font-style: normal;
    font-weight: 400;
    line-height: 150%;

    white-space: pre-wrap;
    word-break: break-word;
`;

const ErrorBubble = styled.div`
    display: flex;
    max-width: 75%;
    padding: 16px;
    flex-direction: column;
    gap: 10px;
    align-items: flex-start;
    border-radius: 12px;
    border: 1px solid #FECACA;
    background: #FEF2F2;

    ${MessageText} {
        color: #7F1D1D;
        font-family: "Noto Sans KR";
        font-size: 13px;
        font-style: normal;
        font-weight: 400;
        line-height: 150%; /* 19.5px */
        align-self: stretch;
    }
`;

const ErrorTitle = styled.span`
    color: #991B1B;
    font-family: "Noto Sans KR";
    font-size: 14px;
    font-style: normal;
    font-weight: 700;
    line-height: 150%; /* 21px */
`;

const RetryButton = styled.button`
    display: flex;
    padding: 8px 16px;
    justify-content: center;
    align-items: center;
    border: none;
    border-radius: 8px;
    background: #4F46E5;
    color: #FFF;
    font-family: "Noto Sans KR";
    font-size: 14px;
    font-style: normal;
    font-weight: 500;
    line-height: 150%; /* 21px */
    cursor: pointer;
`;

const InputContainer = styled.div`
    display: flex;
    width: 100%;
    padding: 16px 24px;
    align-items: center;
    gap: 12px;
    align-self: stretch;

    border-top: 1px solid #E5E7EB;
    background: #FFFFFF;
    box-sizing: border-box;
`;

const IdeaInput = styled.textarea`
    display: flex;
    flex: 1 0 0;
    min-width: 0;
    min-height: 38px;
    padding: 6px 12px;
    align-items: flex-start;

    border-radius: 8px;
    border: 1px solid #D1D5DB;
    outline: none;
    background: #FFFFFF;

    color: #111827;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 14px;
    font-weight: 400;
    line-height: 150%;

    resize: none;
    box-sizing: border-box;

    &::placeholder {
        color: #9CA3AF;
    }

    &:focus {
        border-color: #818CF8;
    }
`;

const SendBtn = styled.button`
    display: flex;
    flex-shrink: 0;
    padding: 8px 16px;
    justify-content: center;
    align-items: center;

    border: none;
    border-radius: 8px;
    background: #4F46E5;

    color: #FFF;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 14px;
    font-style: normal;
    font-weight: 500;
    line-height: 150%;

    cursor: pointer;
    transition: background 0.2s ease;

    &:hover {
        background: #4338CA;
    }

    &:active {
        background: #3730A3;
    }

    &:disabled {
        background: #C7D2FE;
        cursor: not-allowed;
    }
`;

const AIMessageWrapper = styled.div`
    display: flex;
    width: 100%;
    align-items: flex-start;
    gap: 10px;
`;

const AIProfileImage = styled.img`
    display: block;
    width: 28px;
    height: 28px;
    flex-shrink: 0;
    border-radius: 50%;
    object-fit: cover;
`;

const ProgressContainer = styled.div`
    display: flex;
    width: 500px;
    padding: 24px;
    flex-shrink: 0;
    min-height: 0;
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
    align-self: stretch;
    box-sizing: border-box;

    border-left: 1px solid #E5E7EB;
    background: #F9FAFB;
`;

const ProgressHeader = styled.div`
    display: flex;
    width: 100%;
    flex-direction: column;
    gap: 16px;
`;

const ProgressTitleArea = styled.div`
    display: flex;
    width: 100%;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
`;

const ProgressTitle = styled.p`
    margin: 0;
    color: #111827;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 18px;
    font-style: normal;
    font-weight: 700;
    line-height: 150%;
`;

const ProgressSubtitle = styled.p`
    margin: 0;
    color: #9CA3AF;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 12px;
    font-style: normal;
    font-weight: 400;
    line-height: 150%;
    white-space: nowrap;
`;

const ProgressStep = styled.div`
    display: flex;
    align-items: flex-start;
    gap: 12px;
    align-self: stretch;
`;

const ProgressStatus = styled.div`
    display: flex;
    align-items: center;
    gap: 4px;
`;

const ConfrimMark = styled.span`
    display: flex;
    padding: 2px 10px;
    align-items: flex-start;
    border-radius: 999px;
    background: #DCFCE7;

    color: #166534;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 12px;
    font-style: normal;
    font-weight: 500;
    line-height: 150%;
`;

const ReviewMark = styled.span`
    display: flex;
    padding: 2px 10px;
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

const UnfilledMark = styled.span`
    display: flex;
    padding: 2px 10px;
    align-items: flex-start;
    border-radius: 999px;
    border: 1px dashed #9CA3AF;
    background: #FFFFFF;

    color: #6B7280;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 12px;
    font-style: normal;
    font-weight: 500;
    line-height: 150%;
`;

const StatusCount = styled.span`
    color: #111827;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 13px;
    font-style: normal;
    font-weight: 700;
    line-height: 150%;
`;

const ProgressBar = styled.div`
    width: 100%;
    height: 7px;
    border-radius: 999px;
    background: #E5E7EB;
    overflow: hidden;
`;

const ProgressFill = styled.div`
    height: 100%;
    border-radius: 999px;
    background: #4F46E5;
    transition: width 0.3s ease;
`;

const ProgressBody = styled.div`
    display: flex;
    flex: 1;
    min-height: 0;
    flex-direction: column;
    gap: 8px;
    overflow-y: auto;

    /* 스크롤바 숨기기 */
    scrollbar-width: none; /* Firefox */
    -ms-overflow-style: none; /* IE, Edge */

    &::-webkit-scrollbar {
        display: none; /* Chrome, Safari */
    }
`;

const StageCard = styled.div`
    display: flex;
    padding: 14px 16px;
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
    align-self: stretch;

    border-radius: 12px;
    border: 1px solid #EEF0F3;
    background: #FFFFFF;
    box-shadow:
        0 2px 8px 0 rgba(15, 23, 41, 0.05),
        0 1px 2px 0 rgba(15, 23, 41, 0.04);

    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
        border-color: #A5B4FC;
    }

    ${({ $selected }) =>
        $selected &&
        `
            border-color: #818CF8;
            background: #F5F5FF;
        `}
`;

const StageCardHeader = styled.div`
    display: flex;
    width: 100%;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
`;

const StageTitleArea = styled.div`
    display: flex;
    flex: 1;
    min-width: 0;
    align-items: center;
    gap: 8px;
`;

const StageTitle = styled.span`
    flex: 1;
    min-width: 0;
    color: #111827;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 15px;
    font-style: normal;
    font-weight: 700;
    line-height: 150%;
`;

const StageStatus = styled.span`
    flex-shrink: 0;
    padding: 3px 7px;
    border-radius: 999px;

    background: ${({ $status }) =>
        $status === "CONFIRMED"
            ? "#D1FAE5"
            : $status === "NEEDS_REVIEW"
                ? "#FEF3C7"
                : "#F3F4F6"};

    color: ${({ $status }) =>
        $status === "CONFIRMED"
            ? "#047857"
            : $status === "NEEDS_REVIEW"
                ? "#B45309"
                : "#6B7280"};

    font-size: 10px;
    font-weight: 500;
`;

const StageContent = styled.div`
    align-self: stretch;
    margin: 0;
    color: #4B5563;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 13px;
    font-style: normal;
    font-weight: 400;
    line-height: 150%;
    white-space: pre-wrap;
    word-break: break-word;
`;

const StageDetail = styled.div`
    display: flex;
    width: 100%;
    padding: 10px 12px;
    box-sizing: border-box;
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
    align-self: stretch;

    border-radius: 8px;
    border: 1px dashed #A5B4FC;
    background: #F8F9FF;
`;

const DetailTitle = styled.p`
    margin: 0;
    color: #4F46E5;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 11px;
    font-style: normal;
    font-weight: 700;
    line-height: 150%;
`;

const SuggestionBox = styled.div`
    display: flex;
    padding: 10px;
    flex-direction: column;
    gap: 7px;
    border-radius: 7px;
    background: #FFFFFF;
    border: 1px solid #E5E7EB;
`;

const SuggestionContent = styled.p`
    align-self: stretch;
    margin: 0;
    color: #111827;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 13px;
    font-style: normal;
    font-weight: 400;
    line-height: 150%;
    white-space: pre-wrap;
`;

const SuggestionReason = styled.p`
    margin: 0;
    color: #9CA3AF;
    font-size: 10px;
    line-height: 1.5;
`;

const ActionButtons = styled.div`
    display: flex;
    align-items: flex-start;
    gap: 6px;
`;

const ConfirmButton = styled.button`
    display: flex;
    padding: 3px 10px;
    align-items: flex-start;
    border: none;
    border-radius: 6px;
    background: #4F46E5;

    color: #FFFFFF;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 12px;
    font-style: normal;
    font-weight: 500;
    line-height: 150%;

    cursor: pointer;

    &:hover {
        background: #4338CA;
    }
`;

const EditButton = styled.button`
    display: flex;
    padding: 3px 10px;
    align-items: flex-start;
    border: 1px solid #D1D5DB;
    border-radius: 6px;
    background: #FFFFFF;

    color: #374151;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 12px;
    font-style: normal;
    font-weight: 500;
    line-height: 150%;

    cursor: pointer;

    &:hover {
        background: #F9FAFB;
    }
`;

const HoldButton = styled.button`
    display: flex;
    padding: 3px 10px;
    align-items: flex-start;
    border: 1px solid #D1D5DB;
    border-radius: 6px;
    background: #FFFFFF;

    color: #374151;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 12px;
    font-style: normal;
    font-weight: 500;
    line-height: 150%;

    cursor: pointer;

    &:hover {
        background: #F3F4F6;
    }
`;

/* ───────── 채팅 안 AI 제안 카드 ───────── */

const SuggestionCard = styled.div`
    display: flex;
    width: 520px;
    max-width: 100%;
    padding: 16px;
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
    box-sizing: border-box;

    border-radius: 12px;
    border: 1px dashed #4F46E5;
    background: #F8F9FF;
    box-shadow:
        0 2px 8px 0 rgba(15, 23, 41, 0.05),
        0 1px 2px 0 rgba(15, 23, 41, 0.04);
`;

const SuggestionCardTitle = styled.h4`
    margin: 0;
    color: #4F46E5;
    font-family: "Noto Sans KR";
    font-size: 12px;
    font-style: normal;
    font-weight: 700;
    line-height: 150%; /* 18px */
`;

const SuggestionCardContent = styled.p`
    align-self: stretch;
    margin: 0;
    color: #111827;
    font-family: "Noto Sans KR";
    font-size: 14px;
    font-style: normal;
    font-weight: 400;
    line-height: 150%; /* 21px */
    white-space: pre-line;
    word-break: break-word;
`;

const SuggestionNotice = styled.p`
    align-self: stretch;
    margin: 0;
    color: #6B7280;
    font-family: "Noto Sans KR";
    font-size: 12px;
    font-style: normal;
    font-weight: 400;
    line-height: 150%;
`;

/* ───────── 채팅 안 Critic 검토 카드 ───────── */

const CriticReviewCard = styled.div`
    display: flex;
    width: 520px;
    max-width: 100%;
    padding: 16px;
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
    box-sizing: border-box;

    border-radius: 12px;
    border: 1px solid #FDE68A;
    background: #FFFBEB;
`;

const CriticReviewTitle = styled.h4`
    margin: 0;
    color: #92400E;
    font-family: "Noto Sans KR";
    font-size: 12px;
    font-style: normal;
    font-weight: 700;
    line-height: 150%; /* 18px */
`;

const CriticReviewSummary = styled.p`
    margin: 0;
    color: #78350F;
    font-family: "Noto Sans KR";
    font-size: 13px;
    line-height: 150%;
    word-break: break-word;
`;

// 이슈 사이는 박스 대신 구분선 (카드 안에 카드가 중첩되지 않게)
const CriticIssue = styled.div`
    display: flex;
    width: 100%;
    padding-top: 10px;
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
    border-top: 1px solid #FDE68A;
`;

const CriticIssueStage = styled.span`
    color: #6B7280;
    font-family: "Noto Sans KR";
    font-size: 12px;
    font-weight: 500;
    line-height: 150%;
`;

const CriticIssueBody = styled.div`
    display: flex;
    width: 100%;
    align-items: flex-start;
    gap: 8px;
`;

const CriticBadge = styled.span`
    flex-shrink: 0;
    padding: 2px 8px;
    border-radius: 4px;
    display: flex;
    align-items: flex-start;

    background: ${({ $bg }) => $bg};
    color: ${({ $color }) => $color};

    font-family: "Noto Sans KR";
    font-size: 11px;
    font-style: normal;
    font-weight: 700;
    line-height: 150%;
`;

const CriticIssueDescription = styled.p`
    flex: 1;
    min-width: 0;
    margin: 0;
    color: #111827;
    font-family: "Noto Sans KR";
    font-size: 13px;
    line-height: 150%;
    word-break: break-word;
`;

const CriticIssueButton = styled.button`
    display: flex;
    padding: 8px 16px;
    justify-content: center;
    align-items: center;
    border-radius: 8px;
    border: 1px solid #D1D5DB;
    background: #FFF;
    cursor: pointer;
    color: #111827;
    font-family: "Noto Sans KR";
    font-size: 14px;
    font-style: normal;
    font-weight: 500;
    line-height: 150%; /* 21px */

    &:hover {
        background: #F9FAFB;
    }
`;


const CompleteCard = styled.div`
    display: flex;
    width: 520px;
    padding: 16px;
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
    border-radius: 12px;
    border: 1px solid #BBF7D0;
    background: #F0FDF4;
`;

const CompleteTitleArea = styled.div`
    display: flex;
    align-items: center;
    gap: 8px;
`;

const CompleteCheckBadge = styled.span`
    display: flex;
    width: 20px;
    height: 20px;
    justify-content: center;
    align-items: center;
    flex-shrink: 0;
    border-radius: 50%;
    background: #16A34A;
    font-family: "Noto Sans KR";
    font-size: 11px;
    font-style: normal;
    font-weight: 700;
    line-height: 150%; /* 16.5px */
    color: #FFF;
`;

const CompleteTitle = styled.h4`
    color: #166534;
    font-family: "Noto Sans KR";
    font-size: 14px;
    font-style: normal;
    font-weight: 700;
    line-height: 150%;
`;

const CompleteDescription = styled.p`
    align-self: stretch;
    color: #14532D;
    font-family: "Noto Sans KR";
    font-size: 13px;
    font-style: normal;
    font-weight: 400;
    line-height: 150%;
    white-space: pre-line;
`;

const CompleteButtonArea = styled.div`
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 4px;
`;

const CreatePlanButton = styled.button`
    display: flex;
    padding: 8px 16px;
    justify-content: center;
    align-items: center;
    border: none;
    border-radius: 8px;
    background: #4F46E5;
    color: #FFF;
    font-family: "Noto Sans KR";
    font-size: 14px;
    font-style: normal;
    font-weight: 500;
    line-height: 150%;
    cursor: pointer;

    &:hover {
        background: #4338CA;
    }
`;

const ContinueRefiningButton = styled.button`
    display: flex;
    padding: 8px 16px;
    justify-content: center;
    align-items: center;
    border-radius: 8px;
    border: 1px solid #D1D5DB;
    background: #FFF;
    color: #111827;
    font-family: "Noto Sans KR";
    font-size: 14px;
    font-style: normal;
    font-weight: 500;
    line-height: 150%;
    cursor: pointer;

    &:hover {
        background: #F9FAFB;
    }
`;
