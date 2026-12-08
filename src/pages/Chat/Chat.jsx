import styled, { keyframes } from "styled-components";
import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import aiProfile from "../../assets/images/aiProfile.svg";
import ReviseModal from "../../components/ReviseModal";
import {
    fetchProjectRoom, analyzeProject, sendMessage, deferSuggestion,
    retryProject, createProjectDocument, updateProjectItem, evaluateProject, acceptSuggestion
} from "../../api/projects";
import { mapDetailToView, mapMessages, mergeMessages } from "../../api/mappers";;

// 현재 AI가 묻고 있는 단계의 id (카드 클릭과 무관)
const getCurrentStageId = (detail) =>
    detail.stages.find((stage) => stage.category === detail.currentStage)?.id ??
    detail.stages[0]?.id ??
    null;
const needsInitialAnalysis = (view) =>
    view.stages.length > 0 &&
    view.stages.every((stage) => stage.status === "NOT_STARTED") &&
    !view.aiBusy &&
    String(view.analysisStatus ?? "").toUpperCase() !== "FAILED";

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
    CONTRADICTION: { label: "모순", bg: "#FEF3C7", color: "#92400E" },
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
    const location = useLocation();
    const stateIdea = location.state?.initialIdea;
    const isEvaluatingRef = useRef(false);

    // 분석 요청을 이미 보낸 프로젝트 id (개발 모드 StrictMode 의 이중 실행 방지)
    const analyzeRequestedRef = useRef(new Set());

    // 이 id 의 첫 로딩이 끝났는지 (재조회 때 전체 로딩 화면이 깜빡이지 않게)
    const loadedIdRef = useRef(null);

    const [isAnalyzing, setIsAnalyzing] = useState(false);

    const [isSending, setIsSending] = useState(false);
    const [sendError, setSendError] = useState("");

    // 확정 요청 중인 항목 category (AI 검토 응답 전까지 '확정 중' 표시, 상태는 바꾸지 않음)
    const [confirmingCategory, setConfirmingCategory] = useState(null);

    // '이 문제부터 다루기'로 채운 Critic 이슈 id (전송할 때 issueId 로 함께 보냄)
    const [pendingIssueId, setPendingIssueId] = useState(null);

    // 현재 보고 있는 프로젝트 id (응답이 늦게 도착했을 때 다른 프로젝트에 반영되지 않게)
    const currentIdRef = useRef(id);
    currentIdRef.current = id;

    // 새 메시지가 생기면 맨 아래로 스크롤
    const bottomRef = useRef(null);

    // 기획서 
    const [isLoadingDocument, setIsLoadingDocument] = useState(false);
    const [document, setDocument] = useState(null);


    // 서버에서 받아 온 프로젝트 상세 (불러오기 전에는 null)
    const [projectDetail, setProjectDetail] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState("");
    const [reloadKey, setReloadKey] = useState(0);

    // 메시지 입력 상태
    const [message, setMessage] = useState("");

    // 대화 내역: 프로젝트당 하나, 단계와 무관
    const [messages, setMessages] = useState([]);

    // 기획서 항목 상태
    const [stages, setStages] = useState([]);

    // 우측 카드에서 펼쳐 본 항목 (채팅과 무관, 펼침/모달 용도)
    const [selectedStageId, setSelectedStageId] = useState(null);

    const [isReviseModalOpen, setIsReviseModalOpen] = useState(false);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, isSending, isAnalyzing]);

    // 보류를 누른 AI 제안 메시지 id (채팅 카드에서 '보류됨'으로 표시)
    const [heldMsgIds, setHeldMsgIds] = useState([]);

    const [isCompleteMessageVisible, setIsCompleteMessageVisible] = useState(true);

    // 프로젝트 상세 + 대화 이력 불러오기
    useEffect(() => {
        let ignore = false; // 프로젝트가 바뀌거나 언마운트된 뒤 도착한 응답 무시

        const load = async () => {
            try {

                if (loadedIdRef.current !== id) setIsLoading(true);
                setLoadError("");

                const { detail, messages: apiMessages } = await fetchProjectRoom(id);

                if (ignore) return;

                const view = mapDetailToView(detail);

                setProjectDetail(view);
                loadedIdRef.current = id;
                setStages(view.stages);
                setMessages(
                    mapMessages(apiMessages, {
                        projectId: id,
                        initialIdea: view.initialIdea ?? stateIdea,
                        completed: view.completed,
                    })
                );
                setSelectedStageId(getCurrentStageId(view));
                setMessage("");
                setPendingIssueId(null);
                setSendError("");
                setIsReviseModalOpen(false);
                setHeldMsgIds([]);
                setIsCompleteMessageVisible(true);
            } catch (error) {
                if (ignore) return;

                console.error("채팅방 불러오기 실패:", error);
                setLoadError(
                    error.status === 404
                        ? "프로젝트를 찾을 수 없습니다."
                        : "프로젝트를 불러오지 못했습니다."
                );
            } finally {
                if (!ignore) setIsLoading(false);
            }
        };

        load();

        return () => {
            ignore = true;
        };
    }, [id, reloadKey]);

    /* ───────── ⑤ 분석 호출 useEffect (불러오기 useEffect 아래에 추가) ─────────
   프로젝트 생성 → 이 화면으로 이동 → 분석 전이면 Planner 를 한 번만 호출
   성공·실패와 상관없이 끝나면 서버 상태를 다시 불러옴
   (실패하면 서버가 기록한 오류 메시지/analysisStatus 가 반영됨) */

    useEffect(() => {
        if (!projectDetail || !needsInitialAnalysis(projectDetail)) return;
        if (analyzeRequestedRef.current.has(id)) return;

        analyzeRequestedRef.current.add(id);

        const runAnalysis = async () => {
            try {
                setIsAnalyzing(true);
                await analyzeProject(id);
            } catch (error) {
                console.error("초기 분석 실패:", error);
            } finally {
                setIsAnalyzing(false);
                setReloadKey((key) => key + 1);
            }
        };

        runAnalysis();
    }, [projectDetail, id]);


    // 헤더에 표시할 "현재 단계": AI가 질문 중인 단계
    const currentStage = stages.find(
        (stage) => stage.category === projectDetail?.currentStage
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
    // const handleConfirm = (stageId) => {
    //     setStages((prevStages) =>
    //         prevStages.map((stage) => {
    //             if (stage.id !== stageId) return stage;

    //             const suggestion = getSuggestion(stage);
    //             if (!suggestion && !stage.draftContent) return stage;

    //             return {
    //                 ...stage,
    //                 content: stage.draftContent ?? suggestion?.content,
    //                 draftContent: null,
    //                 aiSuggestion: null,
    //                 status: "CONFIRMED",
    //             };
    //         })
    //     );
    // };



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
    const handleModalSave = async (updatedContent, status) => {
        const stage = stages.find((item) => item.id === selectedStageId);

        if (!stage) {
            alert("수정할 기획 항목을 찾을 수 없습니다.");
            return;
        }

        // 저장은 confirm: false, 저장 후 확정은 confirm: true
        const shouldConfirm = status === "CONFIRMED";

        if (shouldConfirm) setConfirmingCategory(stage.category);

        try {
            const result = await updateProjectItem(
                id,
                stage.category,
                updatedContent,
                shouldConfirm
            );

            console.log("API 응답:", result.project.items);

            // 서버 응답으로 프로젝트와 기획 항목 갱신
            applyActionResult(result);

            // API 성공 후 모달 닫기
            setIsReviseModalOpen(false);

        } catch (error) {
            console.error("기획 항목 수정 실패:", error);
            alert(error.message || "기획 항목 수정에 실패했습니다.");
        } finally {
            setConfirmingCategory(null);
        }
    };


    const isAiWorking =
        isAnalyzing || isSending || !!confirmingCategory || !!projectDetail?.aiBusy;

    // 서버가 돌려준 { project, messages, justCompleted } 를 화면에 반영
    // (메시지 전송 외에 제안 확정·항목 수정 같은 액션 API 도 같은 모양이라 재사용 가능)

    const applyActionResult = (result, { skipAutoEvaluate = false } = {}) => {
        const view = mapDetailToView(result.project);

        setProjectDetail(view);
        setStages(view.stages);

        setMessages((prev) =>
            mergeMessages(
                prev,
                mapMessages(result.messages, { projectId: id }),
                { projectId: id, completed: view.completed }
            )
        );

        if (result.justCompleted) {
            setIsCompleteMessageVisible(true);
        }

        if (result.warnings?.length) {
            console.warn("서버 경고:", result.warnings);
        }

        const allConfirmed =
            view.stages.length === 10 &&
            view.stages.every((stage) => stage.status === "CONFIRMED");

        if (allConfirmed && !view.completed && !skipAutoEvaluate) {
            handleEvaluate();
        }
    };

    // 메시지 전송
    const handleSend = async () => {
        const text = message.trim();
        if (!text || isAiWorking) return;

        const issueId = pendingIssueId;
        const tempId = `temp-${Date.now()}`;

        // 내 메시지를 먼저 화면에 표시 (응답을 기다리는 동안 비어 보이지 않게)
        setMessages((prev) => [
            ...prev,
            { id: tempId, role: "user", content: text },
        ]);
        setMessage("");
        setPendingIssueId(null);
        setSendError("");
        setIsSending(true);

        try {
            const result = await sendMessage(id, text, issueId);

            // 응답을 기다리는 사이 다른 프로젝트로 이동했다면 반영하지 않음
            if (currentIdRef.current !== id) return;

            applyActionResult(result);
        } catch (error) {
            console.error("메시지 전송 실패:", error);

            if (currentIdRef.current !== id) return;

            const isRejected = error.status >= 400 && error.status < 500;

            if (isRejected) {
                // 서버가 요청 자체를 거부함 (빈 내용, AI 처리 중 등)
                // → 임시 메시지를 지우고 입력한 내용을 되돌려 놓음
                setMessages((prev) => prev.filter((msg) => msg.id !== tempId));
                setMessage(text);
                setPendingIssueId(issueId);
                setSendError(error.message || "메시지를 전송하지 못했습니다.");
            } else {
                // 서버 오류·연결 끊김 → 서버가 사용자 메시지와 실패 기록을 남겼을 수 있으므로
                // 서버 상태를 다시 불러와서 맞춤 (실패 메시지는 오류 카드로 표시됨)
                setReloadKey((key) => key + 1);
            }
        } finally {
            setIsSending(false);
        }
    };





    const handleCreateDocument = async () => {
        try {
            setIsLoadingDocument(true);

            // 최종 기획서 생성 API 호출
            const response = await createProjectDocument(id);

            console.log("최종 기획서 생성 결과:", response);

            // 생성 결과를 전달하지 않고 FinalPlan 페이지로 이동
            // FinalPlan.jsx에서 GET API로 기획서를 조회함
            navigate(`/projects/${id}/document`);

        } catch (error) {
            console.error("최종 기획서 생성 실패:", error);
            alert(error.message || "최종 기획서 생성에 실패했습니다.");
        } finally {
            setIsLoadingDocument(false);
        }
    };

    const handleConfirm = async (stageId) => {
        const stage = stages.find((item) => item.id === stageId);
        if (!stage || isAiWorking) return;

        const suggestion = getSuggestion(stage);
        const content = stage.draftContent ?? suggestion?.content ?? stage.content;

        if (!content || content.trim() === "" || content.trim() === "미정") {
            alert("내용을 입력한 뒤 확정할 수 있습니다.");
            return;
        }

        setConfirmingCategory(stage.category);

        try {
            const result = await updateProjectItem(
                id,
                stage.category,
                content,
                true
            );

            // 서버 응답을 기존 화면 데이터에 반영
            applyActionResult(result);

        } catch (error) {
            console.error("기획 항목 확정 실패:", error);
            alert(error.message || "기획 항목 확정에 실패했습니다.");
        } finally {
            setConfirmingCategory(null);
        }
    };

    const handleAcceptSuggestion = async (suggestionId, category) => {
        if (isAiWorking) return;

        setConfirmingCategory(category);

        try {
            const result = await acceptSuggestion(id, suggestionId);
            applyActionResult(result);
        } catch (error) {
            console.error("AI 제안 확정 실패:", error);
            alert(error.message || "AI 제안 확정에 실패했습니다.");
        } finally {
            setConfirmingCategory(null);
        }
    };

    const handleDeferSuggestion = async (suggestionId) => {
        try {
            const result = await deferSuggestion(id, suggestionId);
            applyActionResult(result);
            console.log("제안 보류 완료");
        } catch (error) {
            console.error("AI 제안 보류 실패:", error);
            alert(error.message || "AI 제안 보류에 실패했습니다.");
        }
    };

    const handleEvaluate = async () => {
        if (isEvaluatingRef.current) return;

        isEvaluatingRef.current = true;

        try {
            const result = await evaluateProject(id);

            // 평가 결과 반영 시 자동 평가가 다시 호출되지 않도록 방지
            applyActionResult(result, { skipAutoEvaluate: true });
        } catch (error) {
            console.error("완료 검증 실패:", error);
            alert(error.message || "완료 검증에 실패했습니다.");
        } finally {
            isEvaluatingRef.current = false;
        }
    };

    // Enter 전송, Shift+Enter 줄바꿈 (한글 입력 조합 중에는 무시)
    const handleKeyDown = (e) => {
        if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            handleSend();
        }
    };

    const retryAI = async () => {
        try {
            console.log("AI 응답 재시도");

            // 재시도 API 호출
            const response = await retryProject(id);

            console.log("AI 재시도 결과:", response);

            // 프로젝트 정보 갱신
            setProjectDetail(response.project);

            // 메시지 목록 갱신
            setMessages(response.messages ?? []);

            // 경고 메시지 확인
            if (response.warnings?.length > 0) {
                console.warn("재시도 경고:", response.warnings);
            }

            // 기획 완료 여부 확인
            if (response.justCompleted) {
                console.log("기획이 완료되었습니다.");
            }

        } catch (error) {
            console.error("AI 재시도 실패:", error);

            alert(
                error.message || "AI 응답 재시도에 실패했습니다."
            );
        }
    };

    // AI 제안 메시지 카드 (interviewer.suggestions[] / planner.drafts[])

    const renderSuggestionMessage = (msg) => {
        const stage = stages.find((s) => s.category === msg.stageCategory);
        const suggestion = normalizeSuggestion(msg.content);

        const isConfirmed = stage?.status === "CONFIRMED";
        const isHeld = heldMsgIds.includes(msg.id);
        const isConfirming = !!stage && stage.category === confirmingCategory;

        const isLatestSuggestion =
            !suggestion?.id || stage?.aiSuggestion?.id === suggestion.id;

        const canAct =
            !!stage &&
            !isConfirmed &&
            !isHeld &&
            isLatestSuggestion &&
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
                                {isConfirming
                                    ? "확정 요청을 처리하고 있습니다. AI 검토가 끝나면 기획서에 '확정'으로 반영됩니다."
                                    : "확정 전까지 기획서에는 '검토 필요'로 표시됩니다."}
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
                                        disabled={isAiWorking}
                                        $loading={isConfirming}
                                        onClick={() =>
                                            handleAcceptSuggestion(suggestion.id, stage.category)
                                        }
                                    >
                                        {isConfirming && <Spinner />}
                                        {isConfirming ? "확정 중…" : "확정"}
                                    </ConfirmButton>

                                    <EditButton
                                        type="button"
                                        disabled={isAiWorking}
                                        onClick={() => handleEdit(stage.id)}
                                    >
                                        수정
                                    </EditButton>

                                    <HoldButton
                                        type="button"
                                        disabled={isAiWorking}
                                        onClick={async () => {
                                            await handleDeferSuggestion(suggestion.id);
                                            setHeldMsgIds((prev) =>
                                                prev.includes(msg.id)
                                                    ? prev
                                                    : [...prev, msg.id]
                                            );
                                        }}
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
                                    onClick={() => {
                                        setMessage(issue.question ?? issue.relatedQuestion ?? "");
                                        setPendingIssueId(issue.id ?? null);
                                    }}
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
                            onClick={handleCreateDocument}
                            disabled={isLoadingDocument}
                        >
                            {isLoadingDocument ? "기획서 생성 중..." : "최종 기획서 생성"}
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



    // 1) 불러오는 중
    if (isLoading) {
        return (
            <OuterContainer>
                <StateMessage>프로젝트를 불러오는 중입니다...</StateMessage>
            </OuterContainer>
        );
    }

    // 2) 불러오기 실패
    if (loadError || !projectDetail) {
        return (
            <OuterContainer>
                <StateMessage>
                    <p>{loadError || "프로젝트를 불러오지 못했습니다."}</p>

                    <StateButtons>
                        <RetryButton onClick={() => setReloadKey((key) => key + 1)}>
                            다시 불러오기
                        </RetryButton>

                        <ContinueRefiningButton onClick={() => navigate("/projects")}>
                            내 프로젝트로
                        </ContinueRefiningButton>
                    </StateButtons>
                </StateMessage>
            </OuterContainer>
        );
    }

    // 3) 정상 화면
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
                        onClick={handleCreateDocument}
                        disabled={isLoadingDocument || isAiWorking}
                    >
                        {isLoadingDocument
                            ? "기획서 생성 중..."
                            : "기획서 보러가기"}
                    </DocumentBtn>
                </ChatHeader>

                {/* 채팅 대화 내역 */}
                <MessageContainer>
                    {messages.map((msg) => {

                        return (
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
                        );
                    })}

                    {isAnalyzing && (
                        <AIMessageWrapper>
                            <AIProfileImage src={aiProfile} alt="AI 프로필" />

                            <MessageBubble $isUser={false}>
                                <MessageText>
                                    아이디어를 분석하고 있습니다. 잠시만 기다려 주세요.
                                </MessageText>
                            </MessageBubble>
                        </AIMessageWrapper>
                    )}

                    {isSending && (
                        <AIMessageWrapper>
                            <AIProfileImage src={aiProfile} alt="AI 프로필" />

                            <MessageBubble $isUser={false}>
                                <AIProfileImage src={aiProfile} alt="AI 프로필" />
                                AI가 다음 질문을 준비하고 있습니다…
                            </MessageBubble>
                        </AIMessageWrapper>
                    )}

                    {confirmingCategory && (
                        <AIMessageWrapper>
                            <AIProfileImage src={aiProfile} alt="AI 프로필" />

                            <MessageBubble $isUser={false}>
                                <ReviewingTitle>AI 검토 · Critic</ReviewingTitle>

                                <MessageText>
                                    확정한 내용을 다른 항목과 함께 검토하고 있습니다. 잠시만 기다려 주세요.
                                </MessageText>

                                <ReviewingSteps>
                                    <ReviewingStep $state="done">
                                        <StepIcon $state="done">✓</StepIcon>
                                        확정 요청 접수
                                    </ReviewingStep>
                                    <ReviewingStep $state="active">
                                        <StepIcon $state="active">●</StepIcon>
                                        관련 항목 모순·누락 검토
                                    </ReviewingStep>
                                    <ReviewingStep $state="todo">
                                        <StepIcon $state="todo">○</StepIcon>
                                        기획서 반영
                                    </ReviewingStep>
                                </ReviewingSteps>

                                <SkeletonLine $width="100%" />
                                <SkeletonLine $width="80%" />
                                <SkeletonLine $width="55%" />
                            </MessageBubble>
                        </AIMessageWrapper>
                    )}

                    <div ref={bottomRef} />

                    {sendError && <InputError>{sendError}</InputError>}

                </MessageContainer>

                {/* 메시지 입력 */}
                <InputContainer>
                    <IdeaInput
                        value={message}
                        onChange={(e) => {
                            setMessage(e.target.value);
                            if (!e.target.value) setPendingIssueId(null);
                        }}
                        onKeyDown={handleKeyDown}
                        disabled={isAiWorking}
                        placeholder={
                            confirmingCategory
                                ? "AI 검토가 끝나면 입력할 수 있습니다"
                                : isAiWorking
                                    ? "AI 응답을 기다리는 중입니다"
                                    : "답변을 입력하세요 (Shift+Enter 줄바꿈)"
                        }
                    />

                    <SendBtn
                        type="button"
                        onClick={handleSend}
                        disabled={!message.trim() || isAiWorking}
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
                        const isConfirming = stage.category === confirmingCategory;

                        return (
                            <StageCard
                                key={stage.id}
                                $selected={isSelected || isConfirming}
                                onClick={() => setSelectedStageId(stage.id)}
                            >
                                <StageCardHeader>
                                    <StageTitleArea>
                                        <StageTitle>{stage.title}</StageTitle>
                                    </StageTitleArea>

                                    {isConfirming ? (
                                        <ConfirmingStatus>
                                            <Spinner />
                                            확정 중
                                        </ConfirmingStatus>
                                    ) : (
                                        <StageStatus $status={stage.status}>
                                            {stage.status === "CONFIRMED"
                                                ? "확정"
                                                : stage.status === "NEEDS_REVIEW"
                                                    ? "검토 필요"
                                                    : "미작성"}
                                        </StageStatus>
                                    )}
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
                                                        disabled={isAiWorking}
                                                        $loading={isConfirming}
                                                        onClick={() => handleConfirm(stage.id)}
                                                    >
                                                        {isConfirming && <Spinner />}
                                                        {isConfirming ? "확정 중…" : "확정"}
                                                    </ConfirmButton>
                                                )}

                                                <EditButton
                                                    type="button"
                                                    disabled={isAiWorking}
                                                    onClick={() => handleEdit(stage.id)}
                                                >
                                                    수정
                                                </EditButton>

                                                <HoldButton
                                                    type="button"
                                                    disabled={isAiWorking}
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

    &:hover:not(:disabled) {
        border-color: #A5B4FC;
        background: #EEF2FF;
    }

    &:disabled {
        background: #F3F4F6;
        border-color: #E5E7EB;
        color: #9CA3AF;
        cursor: not-allowed;
        opacity: 0.7;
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
    width: 100%;
    flex: 1;
    min-width: 0;
    min-height: 0;
    flex-direction: column;
    gap: 8px;
    overflow-y: auto;

    scrollbar-width: none;
    -ms-overflow-style: none;

    &::-webkit-scrollbar {
        display: none;
    }
`;

const StageCard = styled.div`
    display: flex;
    width: 100%;
    min-width: 0;
    box-sizing: border-box;
    padding: 14px 16px;
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
    flex-shrink: 0;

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
    min-width: 0;
    box-sizing: border-box;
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
    width: 100%;
    min-width: 0;
    box-sizing: border-box;
    padding: 10px;
    flex-direction: column;
    gap: 7px;
    border-radius: 7px;
    background: #FFFFFF;
    border: 1px solid #E5E7EB;
`;

const SuggestionContent = styled.p`
    display: block;
    width: 100%;
    min-width: 0;
    box-sizing: border-box;
    margin: 0;

    color: #111827;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 13px;
    font-style: normal;
    font-weight: 400;
    line-height: 150%;

    white-space: pre-wrap;
    overflow-wrap: anywhere;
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
    align-items: center;
    gap: 4px;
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

    &:hover:not(:disabled) {
        background: #4338CA;
    }

    &:disabled {
        opacity: ${({ $loading }) => ($loading ? 1 : 0.4)};
        cursor: ${({ $loading }) => ($loading ? "progress" : "not-allowed")};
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

    &:hover:not(:disabled) {
        background: #F9FAFB;
    }

    &:disabled {
        opacity: 0.4;
        cursor: not-allowed;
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

    &:hover:not(:disabled) {
        background: #F3F4F6;
    }

    &:disabled {
        opacity: 0.4;
        cursor: not-allowed;
    }
`;

/* ───────── 확정 중 로딩 ───────── */

const spin = keyframes`
    to {
        transform: rotate(360deg);
    }
`;

const pulse = keyframes`
    0%, 100% {
        opacity: 1;
    }
    50% {
        opacity: 0.5;
    }
`;

const Spinner = styled.span`
    display: inline-block;
    width: 10px;
    height: 10px;
    flex-shrink: 0;
    box-sizing: border-box;
    border: 1.5px solid currentColor;
    border-right-color: transparent;
    border-radius: 50%;
    animation: ${spin} 0.8s linear infinite;
`;

const ConfirmingStatus = styled.span`
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    gap: 4px;
    padding: 3px 7px;
    border-radius: 999px;
    background: #EEF2FF;
    color: #4F46E5;
    font-size: 10px;
    font-weight: 500;
`;

const ReviewingTitle = styled.span`
    color: #4F46E5;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 11px;
    font-weight: 500;
    line-height: 150%;
`;

const ReviewingSteps = styled.div`
    display: flex;
    flex-direction: column;
    gap: 4px;
`;

const ReviewingStep = styled.span`
    display: flex;
    align-items: center;
    gap: 6px;
    color: ${({ $state }) =>
        $state === "active" ? "#111827" : $state === "done" ? "#374151" : "#9CA3AF"};
    font-family: "Noto Sans KR", sans-serif;
    font-size: 13px;
    font-weight: ${({ $state }) => ($state === "active" ? 500 : 400)};
    line-height: 150%;
`;

const StepIcon = styled.span`
    width: 12px;
    color: ${({ $state }) =>
        $state === "active" ? "#4F46E5" : $state === "done" ? "#166534" : "#9CA3AF"};
    font-size: 12px;
    text-align: center;
`;

const SkeletonLine = styled.div`
    width: ${({ $width }) => $width};
    height: 8px;
    border-radius: 4px;
    background: #E5E7EB;
    animation: ${pulse} 1.4s ease-in-out infinite;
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
const StateMessage = styled.div`
    display: flex;
    width: 100%;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: 16px;

    color: #6B7280;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 14px;
    font-style: normal;
    font-weight: 400;
    line-height: 150%;

    p {
        margin: 0;
    }
`;

const StateButtons = styled.div`
    display: flex;
    align-items: center;
    gap: 8px;
`;
const InputError = styled.p`
    width: 100%;
    margin: 0;
    padding: 8px 24px 0;
    box-sizing: border-box;

    color: #DC2626;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 12px;
    font-style: normal;
    font-weight: 400;
    line-height: 150%;
`;