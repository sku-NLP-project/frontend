
import styled from "styled-components";

import plusbtn from "../../assets/images/plusbtn.svg";
import num1 from "../../assets/images/num1.svg";
import num2 from "../../assets/images/num2.svg";
import num3 from "../../assets/images/num3.svg";
import { useNavigate } from 'react-router-dom';
import { projects } from "../../data/projects";

export default function MyProjects() {
    const hasProjects = projects.length > 0;

    const handleNewProject = () => {
        window.location.href = "/";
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

            <MyProjectsBody>
                {hasProjects ? (
                    <ListProject
                        projects={projects}
                        onNewProject={handleNewProject}
                    />
                ) : (
                    <DefaultProject onNewProject={handleNewProject} />
                )}
            </MyProjectsBody>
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

    return (
        <ProjectListContainer>
            {projects.map((project) => (
                <ProjectCard key={project.id}>
                    <ProjectInfo>
                        <ProjectTitle>{project.title}</ProjectTitle>
                        <ProjectDescription>
                            {project.description}
                        </ProjectDescription>

                        <ProjectMeta>
                            <ProgressInfo>
                                <span>확정</span>
                                <strong>{project.progress}</strong>
                                <span>/ 10</span>
                            </ProgressInfo>

                            {project.review > 0 && (
                                <ReviewBadge>
                                    검토 필요 {project.review}
                                </ReviewBadge>
                            )}
                        </ProjectMeta>
                    </ProjectInfo>

                    <ProgressBar>
                        <ProgressFill
                            $progress={project.progress}
                        />
                    </ProgressBar>

                    <ProjectActions>
                        <UpdatedAt>
                            최근 수정 · {getRelativeTime(project.updatedAt)}
                        </UpdatedAt>

                        <ContinueButton
                            onClick={() => navigate(`/project/${project.id}`)}
                        >
                            이어하기
                        </ContinueButton>
                    </ProjectActions>
                </ProjectCard>
            ))}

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
    display: flex;
    width: 100%;
    height: 3px;
    align-self: stretch;
    border-radius: 1.5px;
    background: #E5E7EB;
    overflow: hidden;
`;

// 진행바 채워지는 부분
const ProgressFill = styled.div`
    width: ${({ $progress }) => `${($progress / 10) * 100}%`};
    height: 100%;
    border-radius: 1.5px;
    background: #4F46E5;
    transition: width 0.3s ease;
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