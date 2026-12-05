
import styled from "styled-components";
import { useState, useEffect } from "react";
import { useParams } from 'react-router-dom';
import aiProfile from '../../assets/images/aiProfile.svg';
import ReviseModal from '../../components/ReviseModal';
import { useNavigate } from "react-router-dom";

import { projectDetail as dev01 } from "../../data/projectdetails/dev01";
import { projectDetail as dev02 } from "../../data/projectdetails/dev02";
import { projectDetail as dev03 } from "../../data/projectdetails/dev03";


export default function Chat() {
    const { id } = useParams();
    const navigate = useNavigate();

    // 프로젝트 ID에 따라 상세 데이터 선택
    const projectDetails = {
        "1": dev01,
        "2": dev02,
        "3": dev03,
    };

    const projectDetail = projectDetails[id] ?? dev01;

    // 메시지 입력 상태
    const [message, setMessage] = useState("");

    // 단계 데이터 상태
    const [stages, setStages] = useState(projectDetail.stages);

    // 선택된 단계 ID
    const [selectedStageId, setSelectedStageId] = useState(
        projectDetail.stages.find(
            (stage) => stage.category === projectDetail.currentStage
        )?.id ?? projectDetail.stages[0]?.id
    );


    // 프로젝트 ID가 변경되면 해당 프로젝트 데이터로 초기화
    useEffect(() => {
        setStages(projectDetail.stages);

        setSelectedStageId(
            projectDetail.stages.find(
                (stage) => stage.category === projectDetail.currentStage
            )?.id ?? projectDetail.stages[0]?.id
        );

    }, [id]);

    console.log("현재 프로젝트 ID:", id);

    // 현재 선택된 단계
    const selectedStage = stages.find(
        (stage) => stage.id === selectedStageId
    );

    // 대화 내역
    const messages =
        projectDetail.conversationHistory ??
        selectedStage?.messages ??
        [];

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

    // 단계 상태 변경
    const updateStageStatus = (stageId, status) => {
        setStages((prevStages) =>
            prevStages.map((stage) =>
                stage.id === stageId
                    ? { ...stage, status }
                    : stage
            )
        );

    };

    const [isReviseModalOpen, setIsReviseModalOpen] = useState(false);

    // 수정 버튼 클릭
    const handleEdit = () => {
        setIsReviseModalOpen(true);
    };

    // 모달에서 저장
    const handleModalSave = (updatedContent, status) => {
        setStages((prevStages) =>
            prevStages.map((stage) =>
                stage.id === selectedStageId
                    ? {
                        ...stage,
                        content: updatedContent,
                        status: status,
                    }
                    : stage
            )
        );

        setIsReviseModalOpen(false);
    };


    return (
        <OuterContainer>
            <ChatContainer>
                <ChatHeader>
                    <ChatHeaderInfo>
                        <Title>{projectDetail.title}</Title>
                        <Step>
                            현재 단계 · {selectedStage?.title ?? "아이디어 분석"}
                        </Step>
                    </ChatHeaderInfo>

                    <DocumentBtn
                        onClick={() => navigate(`/project/finalplan/${id}`)}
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
                                    <ErrorTitle>AI 응답 오류</ErrorTitle>
                                    <MessageText>{msg.content}</MessageText>
                                </ErrorBubble>
                            ) : msg.role === "assistant" ? (
                                <AIMessageWrapper>
                                    <AIProfileImage src={aiProfile} alt="AI 프로필" />

                                    <MessageBubble $isUser={false}>
                                        <MessageText>{msg.content}</MessageText>
                                    </MessageBubble>
                                </AIMessageWrapper>
                            ) : (
                                <MessageBubble $isUser={true}>
                                    <MessageText>{msg.content}</MessageText>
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
                        placeholder="답변을 입력하세요 (Shift+Enter 줄바꿈)"
                    />

                    <SendBtn>전송</SendBtn>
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
                    {stages.map((stage, index) => {
                        const isSelected = selectedStageId === stage.id;

                        return (
                            <StageCard
                                key={stage.id}
                                $selected={isSelected}
                                onClick={() => {
                                    setSelectedStageId(stage.id);
                                }}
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
                                        ? typeof stage.content === "string"
                                            ? stage.content
                                            : Object.entries(stage.content).map(([key, value]) => (
                                                <StageContentItem key={key}>
                                                    <span>
                                                        {typeof value === "string"
                                                            ? value
                                                            : JSON.stringify(value)}
                                                    </span>
                                                </StageContentItem>
                                            ))
                                        : "아직 작성되지 않았습니다."}
                                </StageContent>

                                {isSelected && stage.status !== "CONFIRMED" && (
                                    <StageDetail onClick={(e) => e.stopPropagation()}>


                                        <DetailTitle>AI 제안 및 검토</DetailTitle>

                                        {(() => {
                                            const suggestions =
                                                stage.messages?.flatMap(
                                                    (msg) => msg.suggestions ?? []
                                                ) ?? [];

                                            return suggestions.length > 0 ? (
                                                suggestions.map((suggestion, i) => (
                                                    <SuggestionBox key={i}>
                                                        <SuggestionContent>
                                                            {suggestion.content}
                                                        </SuggestionContent>

                                                        {suggestion.reason && (
                                                            <SuggestionReason>
                                                                제안 이유: {suggestion.reason}
                                                            </SuggestionReason>
                                                        )}
                                                    </SuggestionBox>
                                                ))
                                            ) : (
                                                <SuggestionBox>
                                                    <SuggestionContent>
                                                        {stage.content
                                                            ? "현재 작성된 내용을 확인하고 필요한 부분을 보완해 보세요."
                                                            : "아직 작성된 내용이 없습니다. AI와 대화를 진행하면 제안이 표시됩니다."}
                                                    </SuggestionContent>
                                                </SuggestionBox>
                                            );
                                        })()}

                                        {stage.status === "NEEDS_REVIEW" && (
                                            <ActionButtons>
                                                <ConfirmButton
                                                    type="button"
                                                    onClick={() =>
                                                        updateStageStatus(stage.id, "CONFIRMED")
                                                    }
                                                >
                                                    확정
                                                </ConfirmButton>

                                                <EditButton
                                                    type="button"
                                                    onClick={() => {
                                                        setSelectedStageId(stage.id);
                                                        setIsReviseModalOpen(true);
                                                    }}
                                                >
                                                    수정
                                                </EditButton>

                                                <HoldButton
                                                    type="button"
                                                    onClick={() =>
                                                        updateStageStatus(stage.id, "NEEDS_REVIEW")
                                                    }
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
    padding: 13px 16px;
    flex-direction: column;
    gap: 6px;
    border: 1px solid #FECACA;
    border-radius: 12px;
    background: #FEF2F2;

    ${MessageText} {
        color: #B91C1C;
    }
`;

const ErrorTitle = styled.span`
    color: #DC2626;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 12px;
    font-weight: 700;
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
    // height: 36px;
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
    // padding: 12px;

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

const StageDetailDivider = styled.div`
    width: 100%;
    height: 1px;
    background: #E5E7EB;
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


const StageContentItem = styled.div`
    display: flex;
    flex-direction: column;
    gap: 3px;

    strong {
        color: #374151;
        font-size: 11px;
        font-weight: 600;
    }

    span {
        color: #6B7280;
        font-size: 11px;
        line-height: 1.6;
        word-break: break-word;
    }
`;