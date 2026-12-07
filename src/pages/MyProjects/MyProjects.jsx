
import styled from "styled-components";

import plusbtn from "../../assets/images/plusbtn.svg";
import num1 from "../../assets/images/num1.svg";
import num2 from "../../assets/images/num2.svg";
import num3 from "../../assets/images/num3.svg";
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from "react";
import { getProjects } from "../../api/projects";
import { mapProjectToListItem } from "../../api/mappers";

export default function MyProjects() {
    const navigate = useNavigate();

    const [projects, setProjects] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState("");
    const [reloadKey, setReloadKey] = useState(0);

    // 프로젝트 목록 불러오기
    useEffect(() => {
        let ignore = false; // 화면을 떠난 뒤 도착한 응답 무시

        const load = async () => {
            try {
                setIsLoading(true);
                setLoadError("");

                const data = await getProjects();

                if (ignore) return;

                setProjects((data ?? []).map(mapProjectToListItem));
            } catch (error) {
                if (ignore) return;

                console.error("프로젝트 목록 조회 실패:", error);
                setLoadError("프로젝트 목록을 불러오지 못했습니다.");
            } finally {
                if (!ignore) setIsLoading(false);
            }
        };

        load();

        return () => {
            ignore = true;
        };
    }, [reloadKey]);

    const hasProjects = projects.length > 0;

    const handleNewProject = () => {
        navigate("/");
    };

    // 본문: 불러오는 중 → 실패 → 목록 → 비어 있음 순서로 표시
    // (불러오는 동안 '프로젝트 없음' 화면이 잠깐 보이지 않게)
    const renderBody = () => {
        if (isLoading) {
            return <StateText>프로젝트를 불러오는 중입니다...</StateText>;
        }

        if (loadError) {
            return (
                <StateText>
                    <p>{loadError}</p>

                    <RetryButton onClick={() => setReloadKey((key) => key + 1)}>
                        다시 불러오기
                    </RetryButton>
                </StateText>
            );
        }

        if (hasProjects) {
            return (
                <ListProject
                    projects={projects}
                    onNewProject={handleNewProject}
                />
            );
        }

        return <DefaultProject onNewProject={handleNewProject} />;
    };

    return (
        <MyProjectContainer>
            <MyProjectsHeader>
                <HeaderText>
                    <Title>내 기획 프로젝트</Title>
                    <Subtitle>
                        진행 중인 기획을 이어서 고도화하거나 새 아이디어로 시작합니다.
                    </Subtitle>
                </HeaderText>

                {hasProjects && (
                    <NewProjectButton onClick={handleNewProject}>
                        + 새 프로젝트
                    </NewProjectButton>
                )}
            </MyProjectsHeader>

            <MyProjectsBody>{renderBody()}</MyProjectsBody>
        </MyProjectContainer>
    );
}

// 프로젝트가 없을 때
function DefaultProject({ onNewProject }) {
    return (
        <DefaultProjectContainer onClick={onNewProject}>
            <DefaultContent>
                <DefaultIcon src={plusbtn} alt="프로젝트 추가" />

                <DefaultText>
                    <p>아직 기획 프로젝트가 없습니다</p>
                    <p>
                        떠오른 아이디어 한 줄이면 충분합니다.
                        AI가 질문을 통해 기획을 함께 구체화합니다.
                    </p>
                </DefaultText>

                <NewProjectButton onClick={onNewProject}>
                    + 새 프로젝트 시작
                </NewProjectButton>

                <StepList>
                    <img src={num1} alt="1단계" />
                    <span>&gt;</span>
                    <img src={num2} alt="2단계" />
                    <span>&gt;</span>
                    <img src={num3} alt="3단계" />
                </StepList>
            </DefaultContent>
        </DefaultProjectContainer>
    );
}

// 프로젝트 목록

function ListProject({ projects, onNewProject }) {
    const navigate = useNavigate();

    const handleRetryAnalysis = (projectId) => {
        // 추후 백엔드 재분석 API 연결
        navigate(`/projects/${projectId}`)
        console.log("재분석 요청:", projectId);
    };


    return (
        <ProjectListContainer>
            {projects.map((project) => {
                const isAnalysisFailed = project.status === "분석 실패";

                return (
                    <ProjectCard key={project.id}>
                        <ProjectInfo>
                            <ProjectTitle>{project.title}</ProjectTitle>

                            <ProjectDescription>
                                {project.description}
                            </ProjectDescription>

                            <ProjectMeta>
                                {isAnalysisFailed ? (
                                    <>
                                        <AnalysisFailedText>
                                            분석 실패
                                        </AnalysisFailedText>

                                        <InitialAnalysisText>
                                            초기 분석 응답 없음
                                        </InitialAnalysisText>
                                    </>
                                ) : (
                                    <>
                                        <ProgressInfo>
                                            <span>확정</span>
                                            <strong>{project.progress}</strong>
                                            <span>/ {project.total}</span>
                                        </ProgressInfo>

                                        {project.review > 0 && (
                                            <ReviewBadge>
                                                검토 필요 {project.review}
                                            </ReviewBadge>
                                        )}
                                    </>
                                )}
                            </ProjectMeta>
                        </ProjectInfo>

                        {!isAnalysisFailed && (
                            <ProgressBar>
                                <ProgressFill $progress={(project.progress / project.total) * 100} />
                            </ProgressBar>
                        )}

                        <ProjectActions>
                            <UpdatedAt>
                                최근 수정 · {getRelativeTime(project.updatedAt)}
                            </UpdatedAt>

                            {isAnalysisFailed ? (
                                <RetryButton
                                    onClick={() => handleRetryAnalysis(project.id)}
                                >
                                    다시 분석
                                </RetryButton>
                            ) : (
                                <ContinueButton
                                    onClick={() =>
                                        navigate(`/projects/${project.id}`)
                                    }
                                >
                                    이어하기
                                </ContinueButton>
                            )}
                        </ProjectActions>
                    </ProjectCard>
                );
            })}

            <AddProjectCard onClick={onNewProject}>
                <span>+</span>
                <p>새 아이디어로 시작하기</p>
            </AddProjectCard>
        </ProjectListContainer>
    );

}


// 최근 수정 시간 계산
function getRelativeTime(dateString) {
    const updatedDate = new Date(dateString.replace(" ", "T"));
    const now = new Date();

    const diff = now.getTime() - updatedDate.getTime();

    if (isNaN(updatedDate.getTime())) {
        return dateString;
    }

    if (diff < 0) {
        return "방금 전";
    }

    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (minutes < 1) return "방금 전";
    if (minutes < 60) return `${minutes}분 전`;
    if (hours < 24) return `${hours}시간 전`;
    if (days === 1) return "어제";

    return `${days}일 전`;
}

// -------------------- styled-components --------------------

// 전체 컨테이너
const MyProjectContainer = styled.div`
    display: flex;
    width: 100%;
    min-height: calc(100vh - 56px);
    padding: 52px clamp(40px, 9vw, 120px);
    flex-direction: column;
    align-items: center;
    gap: 26px;
    background: #F9FAFB;
    box-sizing: border-box;
`;

// 헤더
const MyProjectsHeader = styled.div`
    display: flex;
    width: 100%;
    max-width: 1250px;
    align-items: center;
    gap: 16px;
`;

// 헤더 텍스트
const HeaderText = styled.div`
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
    flex: 1;
`;

// 제목
const Title = styled.p`
    margin: 0;
    color: #111827;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 22px;
    font-weight: 700;
    line-height: 150%;
`;

// 부제목
const Subtitle = styled.p`
    margin: 0;
    color: #6B7280;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 15px;
    font-weight: 400;
    line-height: 150%;
`;

// 새 프로젝트 버튼
const NewProjectButton = styled.button`
    display: flex;
    padding: 10px 17px;
    justify-content: center;
    align-items: center;
    border: none;
    border-radius: 7px;
    background: #4F46E5;
    color: #FFFFFF;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    white-space: nowrap;

    &:hover {
        background: #4338CA;
    }
`;

// 본문
const MyProjectsBody = styled.div`
    display: flex;
    width: 100%;
    max-width: 1250px;
    flex: 1;
    min-height: 0;
    align-items: flex-start;
`;
// -------------------- 프로젝트가 없을 때 --------------------

// 프로젝트가 없을 때 전체 컨테이너
const DefaultProjectContainer = styled.div`
    display: flex;
    width: 100%;
    min-height: 0;
    padding: 16px 30px;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 14px;
    align-self: stretch;
    border-radius: 10px;
    border: 0.7px solid #EEF0F3;
    background: #FFF;
    box-shadow:
        0 1.3px 5px 0 rgba(15, 23, 41, 0.05),
        0 0.7px 1.3px 0 rgba(15, 23, 41, 0.04);
    box-sizing: border-box;

    cursor: pointer;
    white-space: nowrap;

    &:hover {
        background: #e9ebf1;
        border: 2px solid #EEF2FF;
    }
`;

// 내부 콘텐츠
const DefaultContent = styled.div`
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
`;

// 프로젝트 추가 아이콘
const DefaultIcon = styled.img`
    display: flex;
    width: 48px;
    height: 48px;
    justify-content: center;
    align-items: center;
    border-radius: 24px;
    background: #EEF2FF;
`;

// 텍스트 영역
const DefaultText = styled.div`
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 5px;

    p:first-child {
        margin: 0;
        color: #111827;
        font-family: "Noto Sans KR", sans-serif;
        font-size: 16px;
        font-style: normal;
        font-weight: 700;
        line-height: 150%;
    }

    p:last-child {
        margin: 0;
        color: #6B7280;
        text-align: center;
        font-family: "Noto Sans KR", sans-serif;
        font-size: 11px;
        font-style: normal;
        font-weight: 400;
        line-height: 150%;
    }
`;

// 단계 목록
const StepList = styled.div`
    display: flex;
    padding-top: 8px;
    align-items: flex-start;
    gap: 12px;

    img {
        display: flex;
        width: 18px;
        height: 18px;
        justify-content: center;
        align-items: center;
        border-radius: 9px;
        background: #F3F4F6;
    }

    span {
        color: #9CA3AF;
        font-family: "Noto Sans KR", sans-serif;
        font-size: 12px;
        font-style: normal;
        font-weight: 400;
        line-height: 150%;
    }
`;
// -------------------- 프로젝트가 있을 때 --------------------

// 프로젝트 목록 컨테이너
const ProjectListContainer = styled.div`
    display: grid;
    width: 100%;
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
    align-items: start;
    gap: 28px;
`;
// 프로젝트 카드
const ProjectCard = styled.div`
    display: flex;
    width: 100%;
    min-width: 0;
    padding: 22px;
    flex-direction: column;
    align-items: flex-start;
    gap: 14px;
    border-radius: 12px;
    border: 1px solid #EEF0F3;
    background: #FFF;
    box-shadow:
        0 2px 8px 0 rgba(15, 23, 41, 0.05),
        0 1px 2px 0 rgba(15, 23, 41, 0.04);
    box-sizing: border-box;
`;

// 프로젝트 정보
const ProjectInfo = styled.div`
    display: flex;
    width: 100%;
    flex-direction: column;
    align-items: flex-start;
    gap: 9px;
`;

// 프로젝트 제목
const ProjectTitle = styled.p`
    margin: 0;
    align-self: stretch;
    color: #111827;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 16px;
    font-weight: 700;
    line-height: 150%;
`;

// 프로젝트 설명
const ProjectDescription = styled.p`
    margin: 0;
    align-self: stretch;
    color: #6B7280;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 13px;
    font-weight: 400;
    line-height: 160%;
    word-break: keep-all;
`;

// 프로젝트 메타 정보
const ProjectMeta = styled.div`
    display: flex;
    align-items: center;
    gap: 9px;
    align-self: stretch;
`;

// 진행 상황
const ProgressInfo = styled.div`
    display: flex;
    align-items: center;
    gap: 4px;

    span,
    strong {
        color: #374151;
        font-family: "Noto Sans KR", sans-serif;
        font-size: 12px;
        font-weight: 500;
        line-height: 150%;
    }

    strong {
        font-weight: 700;
    }
`;

// 검토 필요 배지
const ReviewBadge = styled.span`
    margin-left: auto;
    color: #6B7280;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 12px;
    font-weight: 400;
    line-height: 150%;
`;

// 진행바 전체
const ProgressBar = styled.div`
    width: 100%;
    height: 6px;
    background: #E5E7EB;
    border-radius: 999px;
    overflow: hidden;
`;

// 진행바 채워지는 부분
const ProgressFill = styled.div`
    width: ${({ $progress }) => `${$progress}%`};
    height: 100%;
    background: #4F46E5;
    border-radius: 999px;
    transition: width 0.3s ease;
`;

// 신규: 불러오는 중 / 불러오기 실패 안내
const StateText = styled.div`
    display: flex;
    width: 100%;
    padding: 60px 0;
    flex-direction: column;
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
// 프로젝트 액션 영역
const ProjectActions = styled.div`
    display: flex;
    width: 100%;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
`;

// 최근 수정 시간
const UpdatedAt = styled.span`
    color: #9CA3AF;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 11px;
    font-weight: 400;
    line-height: 150%;
`;

// 이어하기 버튼
const ContinueButton = styled.button`
    display: flex;
    padding: 8px 16px;
    justify-content: center;
    align-items: center;
    border-radius: 7px;
    border: 1px solid #D1D5DB;
    background: #FFF;
    color: #111827;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 13px;
    font-weight: 500;
    line-height: 150%;
    white-space: nowrap;
    cursor: pointer;

    &:hover {
        background: #F9FAFB;
    }
`;

// 새 프로젝트 카드
const AddProjectCard = styled.button`
    display: flex;
    width: 100%;
    min-width: 0;
    min-height: 140px;
    justify-content: center;
    align-items: center;
    gap: 9px;
    padding: 22px;
    border: 1px dashed #A5B4FC;
    border-radius: 3px;
    background: #FAFAFF;
    color: #6B7280;
    font-family: "Noto Sans KR", sans-serif;
    font-size: 13px;
    cursor: pointer;
    box-sizing: border-box;

    span {
        font-size: 22px;
    }

    p {
        margin: 0;
    }

    &:hover {
        border-color: #4F46E5;
        color: #4F46E5;
    }
`;


const AnalysisFailedInfo = styled.div`
    display: flex;
    align-items: center;
    gap: 10px;

    span {
        color: #9CA3AF;
        font-size: 13px;
    }
`;


const RetryButton = styled.button`
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 8px 16px;
    border: 1px solid #4F46E5;
    border-radius: 8px;
    background: #FFFFFF;
    color: #4F46E5;
    font-family: inherit;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;

    &:hover {
        background: #EEF2FF;
    }
`;

const AnalysisFailedText = styled.span`
    color: #DC2626;
    font-family: "Noto Sans KR";
    font-size: 12px;
    font-style: normal;
    font-weight: 500;
    line-height: 150%;
`;

const InitialAnalysisText = styled.span`
    color: #9CA3AF;
    font-family: "Noto Sans KR";
    font-size: 12px;
    font-style: normal;
    font-weight: 400;
    line-height: 150%;
`;

// 분석 실패 시 진행률 바는 숨기되,
// 기존 진행률 바가 차지하던 공간은 유지
const ProgressBarPlaceholder = styled.div`
    width: 100%;
    height: 6px;
`;
