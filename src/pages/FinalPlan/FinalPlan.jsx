
import styled from "styled-components";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { getProjectDocument } from "../../api/projects";
import html2pdf from "html2pdf.js";

const statusInfo = {
    CONFIRMED: {
        label: "확정",
        className: "confirmed",
    },
    NEEDS_REVIEW: {
        label: "검토 필요",
        className: "review",
    },
    NOT_STARTED: {
        label: "미작성",
        className: "unfilled",
    },
};

const normalizeStatus = (status) => {
    const value = String(status ?? "").toUpperCase();

    if (value === "CONFIRMED") return "CONFIRMED";

    if (value === "DRAFT" || value === "NEEDS_REVIEW") {
        return "NEEDS_REVIEW";
    }

    if (value === "EMPTY" || value === "NOT_STARTED") {
        return "NOT_STARTED";
    }

    return "NOT_STARTED";
};

const defaultStages = [
    ["SERVICE_OVERVIEW", "서비스 개요"],
    ["PROBLEM_DEFINITION", "문제 정의"],
    ["TARGET_USER", "타깃 사용자"],
    ["USER_NEEDS", "사용자 니즈"],
    ["SOLUTION_STRATEGY", "해결 전략"],
    ["DIFFERENTIATION", "차별성"],
    ["CORE_FEATURES", "핵심 기능"],
    ["MVP_SCOPE", "MVP 범위"],
    ["FEASIBILITY", "실현 가능성"],
    ["RISKS_AND_CONSIDERATIONS", "리스크 및 고려사항"],
];

// API 응답을 화면에서 사용할 stages 형태로 변환
const normalizeStages = (documentData) => {
    // sections에 10개 항목이 모두 들어 있으므로
    // sections를 우선 사용
    const apiStages =
        documentData?.sections?.length > 0
            ? documentData.sections
            : documentData?.unconfirmed ?? [];

    return defaultStages.map(([category, title], index) => {
        const item = apiStages.find(
            (stage) => stage.category === category
        );

        return {
            id: index + 1,
            category,
            title: item?.title ?? title,
            status: normalizeStatus(item?.status),
            content: item?.content ?? null,
        };
    });
};

const getUnconfirmedMessage = (status) => {
    if (status === "NEEDS_REVIEW") {
        return "검토가 필요한 항목입니다. 워크스페이스에서 내용을 확인하고 확정해 주세요.";
    }

    return "아직 작성되지 않았습니다.";
};

const formatContent = (content) => {
    if (!content) return null;

    if (typeof content === "string") {
        return content;
    }

    if (Array.isArray(content)) {
        return content.join("\n");
    }

    return Object.entries(content)
        .map(([key, value]) => {
            const formattedValue =
                typeof value === "string"
                    ? value
                    : JSON.stringify(value, null, 2);

            return `${key}: ${formattedValue}`;
        })
        .join("\n\n");
};

export default function FinalPlan() {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();

    const [documentData, setDocumentData] = useState(
        location.state?.document ?? null
    );
    const [isLoading, setIsLoading] = useState(
        !location.state?.document
    );
    const [error, setError] = useState("");

    const projectTitle =
        location.state?.projectTitle ??
        documentData?.title ??
        "최종 기획서";

    // 최종 기획서 조회
    useEffect(() => {
        // 이전 화면에서 생성 결과를 전달받았다면 GET 생략
        if (location.state?.document) {
            setDocumentData(location.state.document);
            setIsLoading(false);
            return;
        }

        const fetchDocument = async () => {
            try {
                setIsLoading(true);

                const response = await getProjectDocument(id);

                // GET 응답이 document 객체 자체인지,
                // { document: {...} } 형태인지 모두 대응
                setDocumentData(response?.document ?? response);
            } catch (error) {
                console.error("최종 기획서 조회 실패:", error);

                if (error.status === 404) {
                    // 아직 생성된 기획서가 없는 경우
                    setDocumentData(null);
                } else {
                    setError(
                        error.message || "최종 기획서를 불러오지 못했습니다."
                    );
                }
            } finally {
                setIsLoading(false);
            }
        };

        fetchDocument();
    }, [id, location.state]);

    // API 데이터가 없으면 기본 10개 항목 표시
    const stages = normalizeStages(documentData);

    const confirmedCount = documentData?.confirmedCount ??
        stages.filter((stage) => stage.status === "CONFIRMED").length;

    const unconfirmedStages = stages.filter(
        (stage) => stage.status !== "CONFIRMED"
    );

    // 10개 항목이 모두 확정되었는지 확인
    const isAllConfirmed =
        stages.length === defaultStages.length &&
        stages.every((stage) => stage.status === "CONFIRMED");

    const reviewCount = stages.filter(
        (stage) => stage.status === "NEEDS_REVIEW"
    ).length;

    const unfilledCount = stages.filter(
        (stage) => stage.status === "NOT_STARTED"
    ).length;

    const generatedDate = documentData?.createdAt
        ? new Date(documentData.createdAt).toLocaleDateString("ko-KR", {
            year: "numeric",
            month: "long",
            day: "numeric",
        })
        : "-";

    // 서버 Markdown이 있으면 그대로 사용
    const createMarkdown = () => {
        if (documentData?.markdown) {
            return documentData.markdown;
        }

        // 아직 서버 기획서가 없는 경우 화면용 기본 Markdown 생성
        return `# ${projectTitle}

생성일: -
확정: ${confirmedCount}개
미확정: ${unconfirmedStages.length}개

---

${stages.map((stage, index) => {
            const status = statusInfo[stage.status];

            const content =
                stage.status === "CONFIRMED"
                    ? formatContent(stage.content) || "작성된 내용이 없습니다."
                    : getUnconfirmedMessage(stage.status);

            return `## ${index + 1}. ${stage.title}

${stage.status !== "CONFIRMED"
                    ? `> **${status?.label ?? "미확정"}**\n\n`
                    : ""}${content}`;
        }).join("\n\n---\n\n")}`;
    };

    // Markdown 복사
    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(createMarkdown());
            alert("Markdown이 복사되었습니다.");
        } catch {
            alert("복사에 실패했습니다.");
        }
    };

    // Markdown 다운로드
    const handleDownload = () => {
        const blob = new Blob([createMarkdown()], {
            type: "text/markdown;charset=utf-8",
        });

        const url = URL.createObjectURL(blob);
        const link = window.document.createElement("a");

        link.href = url;

        const safeTitle = projectTitle.replace(/[\\/:*?"<>|]/g, "_");
        link.download = `${safeTitle}_최종기획서.md`;

        link.click();

        setTimeout(() => {
            URL.revokeObjectURL(url);
        }, 1000);
    };

    const handleDownloadPDF = async () => {
        if (!isAllConfirmed) {
            alert("모든 기획 항목을 확정한 후 PDF를 다운로드할 수 있습니다.");
            return;
        }

        const element = document.getElementById("final-plan");

        if (!element) {
            alert("PDF로 변환할 기획서를 찾을 수 없습니다.");
            return;
        }

        try {
            const safeTitle = projectTitle.replace(/[\\/:*?"<>|]/g, "_");

            await html2pdf()
                .set({
                    margin: 10,
                    filename: `${safeTitle}_최종기획서.pdf`,
                    image: { type: "jpeg", quality: 0.98 },
                    html2canvas: {
                        scale: 2,
                        useCORS: true,
                    },
                    jsPDF: {
                        unit: "mm",
                        format: "a4",
                        orientation: "portrait",
                    },
                })
                .from(element)
                .save();
        } catch (error) {
            console.error("PDF 생성 실패:", error);
            alert("PDF 생성에 실패했습니다.");
        }
    };

    if (isLoading) {
        return (
            <Container>
                <DocumentPreview>
                    최종 기획서를 불러오는 중입니다.
                </DocumentPreview>
            </Container>
        );
    }

    if (error) {
        return (
            <Container>
                <DocumentPreview>
                    <p>{error}</p>
                    <button onClick={() => navigate(`/projects/${id}`)}>
                        워크스페이스로 돌아가기
                    </button>
                </DocumentPreview>
            </Container>
        );
    }

    return (
        <Container>
            <DocumentPreview id="final-plan">
                <DocumentHeader>
                    <Title>{projectTitle}</Title>

                    <DocumentMeta>
                        <MetaItem>
                            <MetaLabel>생성일</MetaLabel>
                            <MetaValue>{generatedDate}</MetaValue>
                        </MetaItem>

                        <MetaDivider data-html2canvas-ignore="true" />

                        <MetaItem data-html2canvas-ignore="true">
                            <MetaLabel>확정</MetaLabel>
                            <MetaValue $color="#16A34A">
                                {confirmedCount}개
                            </MetaValue>
                        </MetaItem>

                        <MetaDivider data-html2canvas-ignore="true" />

                        <MetaItem data-html2canvas-ignore="true">
                            <MetaLabel>미확정</MetaLabel>
                            <MetaValue $color="#D97706">
                                {unconfirmedStages.length}개
                            </MetaValue>
                        </MetaItem>
                    </DocumentMeta>
                </DocumentHeader>

                <DocumentDivider />

                <DocumentBody>
                    {stages.map((stage, index) => {
                        const status =
                            statusInfo[stage.status] ?? statusInfo.NOT_STARTED;

                        const content = formatContent(stage.content);

                        return (
                            <Section
                                key={stage.category}
                                id={`stage-${stage.id}`}
                            >
                                <SectionHeader>
                                    <SectionTitle>
                                        <SectionNumber>
                                            {String(index + 1).padStart(2, "0")}
                                        </SectionNumber>

                                        {stage.title}
                                    </SectionTitle>

                                    {stage.status !== "CONFIRMED" && (
                                        <StatusBadge
                                            $status={status.className}
                                        >
                                            {status.label}
                                        </StatusBadge>
                                    )}
                                </SectionHeader>

                                {stage.status === "CONFIRMED" ? (
                                    <SectionContent>
                                        {content || "작성된 내용이 없습니다."}
                                    </SectionContent>
                                ) : (
                                    <UnconfirmedBox>
                                        <UnconfirmedDescription>
                                            {getUnconfirmedMessage(stage.status)}
                                        </UnconfirmedDescription>
                                    </UnconfirmedBox>
                                )}
                            </Section>
                        );
                    })}
                </DocumentBody>

                <DocumentFooter>
                    <span>IDEON</span>
                    <span>AI 기반 기획 고도화 챗봇</span>
                </DocumentFooter>
            </DocumentPreview>

            <SidePanel>
                <PanelSection>
                    <PanelTitle>내보내기</PanelTitle>

                    <ExportButton onClick={handleCopy}>
                        Markdown 복사
                    </ExportButton>

                    <ExportButton $primary onClick={handleDownload}>
                        .md 파일 다운로드
                    </ExportButton>

                    <ExportButton
                        onClick={handleDownloadPDF}
                        disabled={!isAllConfirmed}
                        title={
                            isAllConfirmed
                                ? "최종 기획서 PDF 다운로드"
                                : "모든 기획 항목을 확정해야 다운로드할 수 있습니다."
                        }
                    >
                        PDF 내보내기
                    </ExportButton>
                </PanelSection>

                <PanelSection>
                    <PanelTitle>
                        확인 필요 항목
                        <IssueCount>
                            {unconfirmedStages.length}
                        </IssueCount>
                    </PanelTitle>

                    <IssueSummary>
                        <IssueSummaryItem>
                            <IssueDot $color="#9CA3AF" />
                            미작성 {unfilledCount}
                        </IssueSummaryItem>

                        <IssueSummaryItem>
                            <IssueDot $color="#F59E0B" />
                            검토 필요 {reviewCount}
                        </IssueSummaryItem>
                    </IssueSummary>

                    <IssueDescription>
                        미확정 항목은 최종 기획서에 별도로 표시됩니다.
                    </IssueDescription>

                    {unconfirmedStages.length > 0 && (
                        <IssueList>
                            {unconfirmedStages.map((stage) => {
                                const status =
                                    statusInfo[stage.status] ??
                                    statusInfo.NOT_STARTED;

                                return (
                                    <IssueItem key={stage.category}>
                                        <IssueItemHeader>
                                            <IssueBadge
                                                $status={status.className}
                                            >
                                                {status.label}
                                            </IssueBadge>

                                            <IssueItemTitle>
                                                {stage.title}
                                            </IssueItemTitle>

                                            <MoveButton
                                                onClick={() =>
                                                    navigate(`/projects/${id}`)
                                                }
                                            >
                                                보완하기 →
                                            </MoveButton>
                                        </IssueItemHeader>
                                    </IssueItem>
                                );
                            })}
                        </IssueList>
                    )}

                    {unconfirmedStages.length === 0 && (
                        <CompleteMessage>
                            <CompleteIcon>✓</CompleteIcon>
                            모든 항목이 확정되었습니다.
                        </CompleteMessage>
                    )}
                </PanelSection>

                <WorkspaceButton
                    onClick={() => navigate(`/projects/${id}`)}
                >
                    워크스페이스로 돌아가기
                </WorkspaceButton>
            </SidePanel>
        </Container>
    );
}

const Container = styled.div`
    display: flex;
    flex: 1 0 0;
    padding: 32px 40px;
    align-items: flex-start;
    gap: 32px;
    align-self: stretch;
    background: #F9FAFB;
    box-sizing: border-box;
    min-width: 0;
    min-height: 0;
`;

const DocumentPreview = styled.main`
    display: flex;
    padding: 40px 48px;
    flex: 1 0 0;
    min-width: 0;
    min-height: 0;
    flex-direction: column;
    align-items: flex-start;
    gap: 20px;
    align-self: stretch;
    overflow-y: auto;
    box-sizing: border-box;
    border-radius: 12px;
    border: 1px solid #EEF0F3;
    background: #FFFFFF;
    box-shadow:
        0 2px 8px 0 rgba(15, 23, 41, 0.05),
        0 1px 2px 0 rgba(15, 23, 41, 0.04);

    scrollbar-width: none;

    &::-webkit-scrollbar {
        display: none;
    }
`;

const DocumentHeader = styled.div`
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
`;


const Title = styled.h1`
    margin: 16px 0 0;
    color: #111827;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 28px;
    font-style: normal;
    font-weight: 700;
    line-height: 150%;
`;


const DocumentMeta = styled.div`
    display: flex;
    align-items: center;
    gap: 20px;
    margin-top: 14px;
`;

const MetaItem = styled.div`
    display: flex;
    align-items: center;
    gap: 7px;
`;

const MetaLabel = styled.span`
    color: #9CA3AF;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 13px;
    font-style: normal;
    font-weight: 400;
    line-height: 150%;
`;

const MetaValue = styled.span`
    color: ${({ $color }) => $color || "#9CA3AF"};
    font-family: "Noto Sans KR", sans-serif;
    font-size: 13px;
    font-style: normal;
    font-weight: 400;
    line-height: 150%;
`;

const MetaDivider = styled.div`
    width: 1px;
    height: 12px;
    background: #E5E7EB;
`;

const DocumentDivider = styled.div`
    width: 100%;
    height: 1px;
    background: #E5E7EB;
`;

const DocumentBody = styled.div`
    display: flex;
    width: 100%;
    flex-direction: column;
    gap: 32px;
`;

const Section = styled.section`
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
    align-self: stretch;
    scroll-margin-top: 24px;
`;

const SectionHeader = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
`;

const SectionTitle = styled.h2`
    display: flex;
    align-items: center;
    gap: 12px;
    margin: 0;
    color: #111827;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 18px;
    font-style: normal;
    font-weight: 700;
    line-height: 150%;
`;

const SectionNumber = styled.span`
    gap: 12px;
    margin: 0;
    color: #111827;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 18px;
    font-style: normal;
    font-weight: 700;
    line-height: 150%;
`;

const StatusBadge = styled.span`
    flex-shrink: 0;
    padding: 3px 9px;
    border-radius: 999px;
    background: ${({ $status }) =>
        $status === "review" ? "#FEF3C7" : "#F3F4F6"};
    color: ${({ $status }) =>
        $status === "review" ? "#92400E" : "#6B7280"};
    font-size: 11px;
    font-weight: 500;
`;

const SectionContent = styled.div`
    align-self: stretch;
    color: #374151;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 15px;
    font-style: normal;
    font-weight: 400;
    line-height: 150%;
    white-space: pre-wrap;
    word-break: break-word;
`;

const UnconfirmedBox = styled.div`
    display: flex;
    width: 100%;
    padding: 12px;
    box-sizing: border-box;
    flex-direction: column;
    align-items: flex-start;
    align-self: stretch;
    border-radius: 6px;
    border: 1px dashed #9CA3AF;
`;

const UnconfirmedDescription = styled.p`
    width: 100%;
    margin: 0;
    color: #6B7280;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 14px;
    font-weight: 400;
    line-height: 150%;
    white-space: pre-wrap;
    word-break: break-word;
`;

const DocumentFooter = styled.div`
    display: flex;
    width: 100%;
    justify-content: space-between;
    align-items: center;
    align-self: stretch;
    border-top: 1px solid #E5E7EB;
    color: #9CA3AF;
    font-size: 11px;
    padding-top:2px;
`;

const SidePanel = styled.aside`
    display: flex;
    width: 360px;
    flex-shrink: 0;
    min-height: 0;
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
    align-self: stretch;
    overflow-y: auto;
`;


const PanelSection = styled.section`
    display: flex;
    width: 100%;
    padding: 20px;
    box-sizing: border-box;
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
    align-self: stretch;
    border-radius: 12px;
    border: 1px solid #EEF0F3;
    background: #FFFFFF;
    box-shadow:
        0 2px 8px 0 rgba(15, 23, 41, 0.05),
        0 1px 2px 0 rgba(15, 23, 41, 0.04);
`;

const PanelTitle = styled.h3`
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0;
    color: #111827;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 16px;
    font-style: normal;
    font-weight: 700;
    line-height: 150%;
`;
const ExportButton = styled.button`
    display: flex;
    width: 100%;
    padding: 8px 16px;
    box-sizing: border-box;
    justify-content: center;
    align-items: center;
    align-self: stretch;
    gap: 9px;
    border-radius: 8px;

    border: ${({ $primary }) =>
        $primary ? "none" : "1px solid #D1D5DB"};

    background: ${({ $primary }) =>
        $primary ? "#4F46E5" : "#FFFFFF"};

    color: ${({ $primary }) =>
        $primary ? "#FFFFFF" : "#111827"};

    font-family: "Noto Sans KR", sans-serif;
    font-size: 14px;
    font-style: normal;
    font-weight: 500;
    line-height: 150%;
    cursor: pointer;

    &:disabled {
        background: #E5E7EB;
        color: #9CA3AF;
        border-color: #E5E7EB;
        cursor: not-allowed;
        opacity: 0.7;
    }

    &:hover {
        background: ${({ $primary }) =>
        $primary ? "#4338CA" : "#F9FAFB"};
    }
`;


const ComingSoon = styled.span`
    padding: 3px 6px;
    border-radius: 4px;
    background: #E5E7EB;
    color: #6B7280;
    font-size: 10px;
`;


const IssueCount = styled.span`
    display: flex;
    min-width: 20px;
    height: 20px;
    padding: 0 5px;
    box-sizing: border-box;
    align-items: center;
    justify-content: center;
    border-radius: 999px;
    background: #FEF3C7;
    color: #92400E;
    font-size: 11px;
`;

const IssueSummary = styled.div`
    display: flex;
    align-items: center;
    gap: 14px;
`;

const IssueSummaryItem = styled.span`
    display: flex;
    align-items: center;
    gap: 5px;
    color: #6B7280;
    font-size: 11px;
`;

const IssueDot = styled.span`
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: ${({ $color }) => $color};
`;

const IssueDescription = styled.p`
    margin: 0;
    align-self: stretch;
    color: #6B7280;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 13px;
    font-style: normal;
    font-weight: 400;
    line-height: 150%;
`;;

const IssueList = styled.div`
    display: flex;
    width: 100%;
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
`;

const IssueItem = styled.div`
    display: flex;
    width: 100%;
    padding: 12px;
    box-sizing: border-box;
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
    align-self: stretch;
    border-radius: 8px;
    border: 1px solid #EEF0F3;
    background: #FFFFFF;
`;

const IssueItemHeader = styled.div`
    display: flex;
    width: 100%;
    align-items: center;
    gap: 10px;
`;

const IssueBadge = styled.span`
    display: flex;
    padding: 2px 10px;
    flex-shrink: 0;
    align-items: flex-start;
    border-radius: 999px;

    border: ${({ $status }) =>
        $status === "unfilled"
            ? "1px dashed #9CA3AF"
            : "none"};

    background: ${({ $status }) =>
        $status === "review" ? "#FEF3C7" : "#FFFFFF"};

    color: ${({ $status }) =>
        $status === "review" ? "#92400E" : "#6B7280"};

    font-family: "Noto Sans KR", sans-serif;
    font-size: 11px;
    font-weight: 500;
    line-height: 150%;
`;

const IssueItemTitle = styled.span`
    flex: 1;
    min-width: 0;
    color: #111827;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 13px;
    font-weight: 500;
    line-height: 150%;
`;

const MoveButton = styled.button`
    display: flex;
    padding: 0;
    align-items: center;
    justify-content: space-between;
    border: none;
    background: transparent;
    color: #6B7280;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 12px;
    font-style: normal;
    font-weight: 500;
    line-height: 150%;
    cursor: pointer;

    &:hover {
        color: #4338CA;
        background: transparent;
    }
`;

const CompleteMessage = styled.div`
    display: flex;
    width: 100%;
    box-sizing: border-box;
    padding: 14px 12px;
    align-items: center;
    gap: 8px;
    border-radius: 8px;
    background: #F0FDF4;
    color: #166534;
    font-size: 12px;
`;

const CompleteIcon = styled.span`
    font-weight: 700;
`;

const WorkspaceButton = styled.button`
    display: flex;
    width: 360px;
    flex-direction: column;
    align-items: center;
    gap: 16px;
    align-self: stretch;

    padding: 8px 16px;
    box-sizing: border-box;

    border-radius: 8px;
    border: 1px solid #D1D5DB;
    background: #FFFFFF;

    color: #111827;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 14px;
    font-style: normal;
    font-weight: 500;
    line-height: 150%;

    cursor: pointer;

    &:hover {
        background: #F9FAFB;
    }
`;